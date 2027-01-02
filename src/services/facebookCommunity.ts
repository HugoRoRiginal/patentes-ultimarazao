import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { DEFAULT_FACEBOOK_FOLLOWERS, FACEBOOK_PAGE_URL } from '../data/community';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export const COMMUNITY_CONFIG_COLLECTION = 'communityConfig';
export const FACEBOOK_CONFIG_DOC_ID = 'facebook';
export const COMMUNITY_NOTICES_COLLECTION = 'communityNotices';

export const NOTICE_TITLE_MIN = 2;
export const NOTICE_TITLE_MAX = 100;
export const NOTICE_BODY_MIN = 2;
export const NOTICE_BODY_MAX = 600;
export const NOTICE_LINK_MAX = 240;
export const NOTICES_FETCH_LIMIT = 20;

export const FACEBOOK_URL_PATTERN = /^https:\/\/(www\.)?facebook\.com\/.+$/;
export const HTTPS_URL_PATTERN = /^https:\/\/.+$/;

const FOLLOWERS_CACHE_KEY = 'postospt:fb-followers-cache';
const NOTICES_CACHE_KEY = 'postospt:community-notices-cache';
const CONFIG_EVENT = 'postospt:fb-config-change';

export interface FacebookCommunityConfig {
  followersCount: number;
  pageUrl: string;
  updatedAtMs: number;
  fromServer: boolean;
}

export interface CommunityNotice {
  id: string;
  title: string;
  body: string;
  linkUrl: string;
  pinned: boolean;
  authorUid: string;
  createdAtMs: number;
  updatedAtMs: number;
}

let cachedConfig: FacebookCommunityConfig | null = null;
let configInflight: Promise<FacebookCommunityConfig> | null = null;

function readCachedFollowers(): number {
  if (typeof window === 'undefined') return DEFAULT_FACEBOOK_FOLLOWERS;
  try {
    const raw = window.localStorage.getItem(FOLLOWERS_CACHE_KEY);
    if (!raw) return DEFAULT_FACEBOOK_FOLLOWERS;
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 100_000_000) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_FACEBOOK_FOLLOWERS;
}

function writeCachedFollowers(count: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FOLLOWERS_CACHE_KEY, String(count));
  } catch {
    // ignore storage errors
  }
}

export function getInitialFacebookConfig(): FacebookCommunityConfig {
  if (cachedConfig) return cachedConfig;
  return {
    followersCount: readCachedFollowers(),
    pageUrl: FACEBOOK_PAGE_URL,
    updatedAtMs: 0,
    fromServer: false,
  };
}

export function formatFollowersCount(count: number, lang: string): string {
  const locale = lang === 'en' ? 'en-US' : lang === 'es' ? 'es-ES' : 'pt-PT';
  const formatted = new Intl.NumberFormat(locale).format(
    Math.max(0, Math.round(count))
  );
  if (lang === 'en') return `${formatted} followers`;
  return `${formatted} seguidores`;
}

export function sanitizeHttpsUrl(raw: string): string {
  const trimmed = raw.trim().slice(0, NOTICE_LINK_MAX);
  if (!trimmed) return '';
  if (!HTTPS_URL_PATTERN.test(trimmed)) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString().slice(0, NOTICE_LINK_MAX) : '';
  } catch {
    return '';
  }
}

export function sanitizeFacebookUrl(raw: string): string {
  const trimmed = raw.trim().slice(0, 200);
  if (!FACEBOOK_URL_PATTERN.test(trimmed)) return FACEBOOK_PAGE_URL;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'facebook.com' || parsed.hostname === 'www.facebook.com')
    ) {
      return parsed.toString().slice(0, 200);
    }
  } catch {
    // fall back to canonical page URL
  }
  return FACEBOOK_PAGE_URL;
}

function emitConfigChange(config: FacebookCommunityConfig): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<FacebookCommunityConfig>(CONFIG_EVENT, { detail: config })
  );
}

export function subscribeFacebookConfig(
  listener: (config: FacebookCommunityConfig) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const custom = event as CustomEvent<FacebookCommunityConfig>;
    if (custom.detail) {
      listener(custom.detail);
    }
  };
  window.addEventListener(CONFIG_EVENT, handler);
  return () => window.removeEventListener(CONFIG_EVENT, handler);
}

export async function fetchFacebookCommunityConfig(
  force = false
): Promise<FacebookCommunityConfig> {
  if (!force && cachedConfig && cachedConfig.fromServer) {
    return cachedConfig;
  }
  if (!force && configInflight) {
    return configInflight;
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return getInitialFacebookConfig();
  }

  configInflight = (async () => {
    const path = `${COMMUNITY_CONFIG_COLLECTION}/${FACEBOOK_CONFIG_DOC_ID}`;
    try {
      const snap = await getDoc(
        doc(db, COMMUNITY_CONFIG_COLLECTION, FACEBOOK_CONFIG_DOC_ID)
      );
      if (snap.exists()) {
        const d = snap.data();
        const followersRaw = Number(d.followersCount);
        const followersCount =
          Number.isInteger(followersRaw) &&
          followersRaw >= 0 &&
          followersRaw <= 100_000_000
            ? followersRaw
            : DEFAULT_FACEBOOK_FOLLOWERS;
        const pageUrl =
          typeof d.pageUrl === 'string'
            ? sanitizeFacebookUrl(d.pageUrl)
            : FACEBOOK_PAGE_URL;
        const ts = d.updatedAt as Timestamp | null | undefined;
        const next: FacebookCommunityConfig = {
          followersCount,
          pageUrl,
          updatedAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0,
          fromServer: true,
        };
        cachedConfig = next;
        writeCachedFollowers(followersCount);
        emitConfigChange(next);
        return next;
      }
      const fallback: FacebookCommunityConfig = {
        followersCount: DEFAULT_FACEBOOK_FOLLOWERS,
        pageUrl: FACEBOOK_PAGE_URL,
        updatedAtMs: 0,
        fromServer: true,
      };
      cachedConfig = fallback;
      writeCachedFollowers(DEFAULT_FACEBOOK_FOLLOWERS);
      return fallback;
    } catch (err) {
      console.warn('Could not load Facebook community config:', path, err);
      return getInitialFacebookConfig();
    } finally {
      configInflight = null;
    }
  })();

  return configInflight;
}

export async function saveFacebookCommunityConfig(input: {
  followersCount: number;
  pageUrl?: string;
}): Promise<FacebookCommunityConfig> {
  const user = auth.currentUser;
  if (!user) throw new Error('auth-required');

  const followersCount = Math.round(Number(input.followersCount));
  if (
    !Number.isInteger(followersCount) ||
    followersCount < 0 ||
    followersCount > 100_000_000
  ) {
    throw new Error('invalid-followers');
  }
  const pageUrl = sanitizeFacebookUrl(input.pageUrl ?? FACEBOOK_PAGE_URL);
  const path = `${COMMUNITY_CONFIG_COLLECTION}/${FACEBOOK_CONFIG_DOC_ID}`;
  const docRef = doc(db, COMMUNITY_CONFIG_COLLECTION, FACEBOOK_CONFIG_DOC_ID);

  try {
    await setDoc(docRef, {
      followersCount,
      pageUrl,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
    const next: FacebookCommunityConfig = {
      followersCount,
      pageUrl,
      updatedAtMs: Date.now(),
      fromServer: true,
    };
    cachedConfig = next;
    writeCachedFollowers(followersCount);
    emitConfigChange(next);
    return next;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

function readCachedNotices(): CommunityNotice[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(NOTICES_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CommunityNotice =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          typeof item.body === 'string'
      )
      .slice(0, NOTICES_FETCH_LIMIT);
  } catch {
    return [];
  }
}

function writeCachedNotices(notices: CommunityNotice[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      NOTICES_CACHE_KEY,
      JSON.stringify(notices.slice(0, NOTICES_FETCH_LIMIT))
    );
  } catch {
    // ignore storage errors
  }
}

export function getCachedCommunityNotices(): CommunityNotice[] {
  return readCachedNotices();
}

export async function fetchCommunityNotices(): Promise<{
  notices: CommunityNotice[];
  status: 'ready' | 'offline' | 'error';
}> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { notices: readCachedNotices(), status: 'offline' };
  }

  try {
    const q = query(
      collection(db, COMMUNITY_NOTICES_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(NOTICES_FETCH_LIMIT)
    );
    const snap = await getDocs(q);
    const list: CommunityNotice[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const createdTs = d.createdAt as Timestamp | null | undefined;
      const updatedTs = d.updatedAt as Timestamp | null | undefined;
      list.push({
        id: docSnap.id,
        title: typeof d.title === 'string' ? d.title : '',
        body: typeof d.body === 'string' ? d.body : '',
        linkUrl: typeof d.linkUrl === 'string' ? sanitizeHttpsUrl(d.linkUrl) : '',
        pinned: Boolean(d.pinned),
        authorUid: typeof d.authorUid === 'string' ? d.authorUid : '',
        createdAtMs:
          createdTs && typeof createdTs.toMillis === 'function'
            ? createdTs.toMillis()
            : 0,
        updatedAtMs:
          updatedTs && typeof updatedTs.toMillis === 'function'
            ? updatedTs.toMillis()
            : 0,
      });
    });
    list.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.createdAtMs - a.createdAtMs;
    });
    writeCachedNotices(list);
    return { notices: list, status: 'ready' };
  } catch (err) {
    console.warn('Could not load community notices:', err);
    return { notices: readCachedNotices(), status: 'error' };
  }
}

export async function createCommunityNotice(input: {
  title: string;
  body: string;
  linkUrl?: string;
  pinned?: boolean;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('auth-required');

  const title = input.title.trim().slice(0, NOTICE_TITLE_MAX);
  const body = input.body.trim().slice(0, NOTICE_BODY_MAX);
  if (title.length < NOTICE_TITLE_MIN) throw new Error('invalid-title');
  if (body.length < NOTICE_BODY_MIN) throw new Error('invalid-body');

  const rawLink = (input.linkUrl ?? '').trim();
  const linkUrl = rawLink ? sanitizeHttpsUrl(rawLink) : '';
  if (rawLink && !linkUrl) throw new Error('invalid-link');

  try {
    const docRef = await addDoc(collection(db, COMMUNITY_NOTICES_COLLECTION), {
      title,
      body,
      linkUrl,
      pinned: Boolean(input.pinned),
      authorUid: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, COMMUNITY_NOTICES_COLLECTION);
  }
}

export async function toggleCommunityNoticePin(
  noticeId: string,
  pinned: boolean
): Promise<void> {
  if (!noticeId || !/^[a-zA-Z0-9_-]{1,128}$/.test(noticeId)) {
    throw new Error('invalid-id');
  }
  const path = `${COMMUNITY_NOTICES_COLLECTION}/${noticeId}`;
  try {
    await updateDoc(doc(db, COMMUNITY_NOTICES_COLLECTION, noticeId), {
      pinned: Boolean(pinned),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteCommunityNotice(noticeId: string): Promise<void> {
  if (!noticeId || !/^[a-zA-Z0-9_-]{1,128}$/.test(noticeId)) {
    throw new Error('invalid-id');
  }
  const path = `${COMMUNITY_NOTICES_COLLECTION}/${noticeId}`;
  try {
    await deleteDoc(doc(db, COMMUNITY_NOTICES_COLLECTION, noticeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
