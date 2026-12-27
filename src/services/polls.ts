import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { BUILT_IN_POLLS, POLL_ADMIN_EMAIL } from '../data/polls';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export type PollStatus = 'open' | 'closed';

export interface PollOptionView {
  id: string;
  label: string;
  baseVotes: number;
  appVotes: number;
  totalVotes: number;
  order: number;
  isBuiltIn: boolean;
  existsInDb: boolean;
}

export interface PollView {
  id: string;
  question: string;
  status: PollStatus;
  sourceNote: string;
  order: number;
  isBuiltIn: boolean;
  existsInDb: boolean;
  totalVotes: number;
  options: PollOptionView[];
}

export type PollsLoadStatus = 'loading' | 'ready' | 'offline' | 'error';

export interface PollsSnapshot {
  polls: PollView[];
  status: PollsLoadStatus;
  isRefreshing: boolean;
  userVotes: Record<string, string>;
  lastSyncedAt: Date | null;
}

const POLLS_COLLECTION = 'polls';
const OPTIONS_SUBCOLLECTION = 'options';
const VOTES_SUBCOLLECTION = 'votes';

const STORAGE_USER_VOTES_KEY = 'postospt:poll-votes';
const STORAGE_VOTE_IDS_KEY = 'postospt:poll-vote-ids';
const STORAGE_POLLS_CACHE_KEY = 'postospt:polls-cache';

const VALID_VOTE_ID_REGEX = /^[a-zA-Z0-9_-]{16,64}$/;

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function readUserVotes(): Record<string, string> {
  const raw = safeReadJson<Record<string, unknown>>(STORAGE_USER_VOTES_KEY, {});
  const out: Record<string, string> = {};
  if (raw && typeof raw === 'object') {
    for (const [pollId, optId] of Object.entries(raw)) {
      if (typeof optId === 'string' && optId.length > 0) {
        out[pollId] = optId;
      }
    }
  }
  return out;
}

function saveUserVote(pollId: string, optionId: string): Record<string, string> {
  const next = { ...readUserVotes(), [pollId]: optionId };
  safeWriteJson(STORAGE_USER_VOTES_KEY, next);
  return next;
}

function generateHexId(byteLen = 16): string {
  const bytes = new Uint8Array(byteLen);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function getOrCreateVoteIdForPoll(pollId: string): string {
  const map = safeReadJson<Record<string, string>>(STORAGE_VOTE_IDS_KEY, {});
  const existing = map[pollId];
  if (typeof existing === 'string' && VALID_VOTE_ID_REGEX.test(existing)) {
    return existing;
  }
  const fresh = generateHexId(16);
  safeWriteJson(STORAGE_VOTE_IDS_KEY, { ...map, [pollId]: fresh });
  return fresh;
}

function slugifyId(input: string, fallbackPrefix: string): string {
  const cleaned = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  const suffix = generateHexId(3);
  const base = cleaned.length >= 2 ? cleaned : fallbackPrefix;
  return `${base}-${suffix}`.slice(0, 64);
}

function buildDefaultPolls(): PollView[] {
  return BUILT_IN_POLLS.map((bp) => {
    const options: PollOptionView[] = bp.options
      .map((opt) => ({
        id: opt.id,
        label: opt.label,
        baseVotes: opt.baseVotes,
        appVotes: 0,
        totalVotes: opt.baseVotes,
        order: opt.order,
        isBuiltIn: true,
        existsInDb: false,
      }))
      .sort((a, b) => a.order - b.order);

    return {
      id: bp.id,
      question: bp.question,
      status: bp.status,
      sourceNote: bp.sourceNote,
      order: bp.order,
      isBuiltIn: true,
      existsInDb: false,
      totalVotes: options.reduce((sum, o) => sum + o.totalVotes, 0),
      options,
    };
  });
}

function readCachedPolls(): PollView[] | null {
  const cached = safeReadJson<unknown>(STORAGE_POLLS_CACHE_KEY, null);
  if (!Array.isArray(cached) || cached.length === 0) return null;
  return cached as PollView[];
}

function writeCachedPolls(polls: PollView[]): void {
  safeWriteJson(STORAGE_POLLS_CACHE_KEY, polls);
}

export function isUserPollAdmin(user: User | null): boolean {
  if (!user || !user.email || !user.emailVerified) return false;
  return user.email.toLowerCase() === POLL_ADMIN_EMAIL;
}

export function subscribePollAuth(listener: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, listener);
}

export async function signInPollAdmin(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutPollAdmin(): Promise<void> {
  await signOut(auth);
}

export async function fetchPolls(): Promise<{
  polls: PollView[];
  status: PollsLoadStatus;
  userVotes: Record<string, string>;
  lastSyncedAt: Date | null;
}> {
  const userVotes = readUserVotes();

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      polls: readCachedPolls() ?? buildDefaultPolls(),
      status: 'offline',
      userVotes,
      lastSyncedAt: null,
    };
  }

  try {
    // Query includes status filter to satisfy Firestore Query Enforcer rule without composite index
    const pollsQuery = query(
      collection(db, POLLS_COLLECTION),
      where('status', 'in', ['open', 'closed']),
      limit(20)
    );
    const pollsSnap = await getDocs(pollsQuery);

    const dbPollMap = new Map<
      string,
      {
        question: string;
        status: PollStatus;
        sourceNote: string;
        order: number;
      }
    >();

    for (const d of pollsSnap.docs) {
      const data = d.data();
      if (
        typeof data.question === 'string' &&
        (data.status === 'open' || data.status === 'closed')
      ) {
        dbPollMap.set(d.id, {
          question: data.question,
          status: data.status,
          sourceNote: typeof data.sourceNote === 'string' ? data.sourceNote : '',
          order: typeof data.order === 'number' && Number.isFinite(data.order) ? data.order : 10,
        });
      }
    }

    const allPollIds = new Set<string>([
      ...BUILT_IN_POLLS.map((bp) => bp.id),
      ...Array.from(dbPollMap.keys()),
    ]);

    const mergedPolls: PollView[] = await Promise.all(
      Array.from(allPollIds).map(async (pollId) => {
        const builtIn = BUILT_IN_POLLS.find((bp) => bp.id === pollId) ?? null;
        const dbPoll = dbPollMap.get(pollId) ?? null;

        const optionsQuery = query(
          collection(db, POLLS_COLLECTION, pollId, OPTIONS_SUBCOLLECTION),
          where('votes', '>=', 0),
          limit(20)
        );
        const optionsSnap = await getDocs(optionsQuery);

        const dbOptMap = new Map<
          string,
          { label: string; baseVotes: number; votes: number; order: number }
        >();
        for (const optDoc of optionsSnap.docs) {
          const data = optDoc.data();
          if (typeof data.label === 'string' && typeof data.votes === 'number') {
            dbOptMap.set(optDoc.id, {
              label: data.label,
              baseVotes:
                typeof data.baseVotes === 'number' && Number.isInteger(data.baseVotes)
                  ? data.baseVotes
                  : 0,
              votes: Number.isInteger(data.votes) && data.votes >= 0 ? data.votes : 0,
              order:
                typeof data.order === 'number' && Number.isFinite(data.order)
                  ? data.order
                  : 10,
            });
          }
        }

        const optIds = new Set<string>([
          ...(builtIn?.options.map((o) => o.id) ?? []),
          ...Array.from(dbOptMap.keys()),
        ]);

        const options: PollOptionView[] = Array.from(optIds)
          .map((optId) => {
            const builtInOpt = builtIn?.options.find((o) => o.id === optId) ?? null;
            const dbOpt = dbOptMap.get(optId) ?? null;

            const appVotes = dbOpt?.votes ?? 0;
            // Preserve canonical Messenger baseline if first anonymous vote initialized baseVotes: 0
            const baseVotes =
              builtInOpt && (!dbOpt || dbOpt.baseVotes === 0)
                ? builtInOpt.baseVotes
                : dbOpt?.baseVotes ?? builtInOpt?.baseVotes ?? 0;

            return {
              id: optId,
              // Use canonical built-in label so anonymous initial writes cannot alter copy
              label: builtInOpt?.label ?? dbOpt?.label ?? optId,
              baseVotes,
              appVotes,
              totalVotes: baseVotes + appVotes,
              order: builtInOpt?.order ?? dbOpt?.order ?? 10,
              isBuiltIn: Boolean(builtInOpt),
              existsInDb: Boolean(dbOpt),
            };
          })
          .sort((a, b) => a.order - b.order);

        return {
          id: pollId,
          question: dbPoll?.question ?? builtIn?.question ?? '',
          status: dbPoll?.status ?? builtIn?.status ?? 'open',
          sourceNote: dbPoll?.sourceNote ?? builtIn?.sourceNote ?? '',
          order: dbPoll?.order ?? builtIn?.order ?? 10,
          isBuiltIn: Boolean(builtIn),
          existsInDb: Boolean(dbPoll),
          totalVotes: options.reduce((sum, o) => sum + o.totalVotes, 0),
          options,
        };
      })
    );

    mergedPolls.sort((a, b) => {
      if (a.status !== b.status) return a.status === 'open' ? -1 : 1;
      return a.order - b.order;
    });

    writeCachedPolls(mergedPolls);
    return {
      polls: mergedPolls,
      status: 'ready',
      userVotes,
      lastSyncedAt: new Date(),
    };
  } catch (error) {
    const offline =
      (typeof navigator !== 'undefined' && !navigator.onLine) ||
      (error instanceof Error &&
        (error.message.includes('offline') || error.message.includes('network')));

    if (offline) {
      return {
        polls: readCachedPolls() ?? buildDefaultPolls(),
        status: 'offline',
        userVotes,
        lastSyncedAt: null,
      };
    }

    try {
      handleFirestoreError(error, OperationType.LIST, POLLS_COLLECTION);
    } catch {
      // Structured error logged
    }

    return {
      polls: readCachedPolls() ?? buildDefaultPolls(),
      status: 'error',
      userVotes,
      lastSyncedAt: null,
    };
  }
}

export async function castPollVote(
  poll: PollView,
  option: PollOptionView
): Promise<{
  ok: boolean;
  reason?: 'already-voted' | 'closed' | 'offline' | 'error';
  userVotes: Record<string, string>;
}> {
  const existingVotes = readUserVotes();
  if (existingVotes[poll.id]) {
    return { ok: false, reason: 'already-voted', userVotes: existingVotes };
  }
  if (poll.status !== 'open') {
    return { ok: false, reason: 'closed', userVotes: existingVotes };
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, reason: 'offline', userVotes: existingVotes };
  }

  const voteId = getOrCreateVoteIdForPoll(poll.id);
  const optionRef = doc(db, POLLS_COLLECTION, poll.id, OPTIONS_SUBCOLLECTION, option.id);
  const voteRef = doc(db, POLLS_COLLECTION, poll.id, VOTES_SUBCOLLECTION, voteId);

  try {
    await runTransaction(db, async (tx) => {
      // CRITICAL: Never call tx.get(voteRef) because /votes/{voteId} denies reads.
      const optSnap = await tx.get(optionRef);

      if (!optSnap.exists()) {
        if (!option.isBuiltIn) {
          throw new Error('Opção da sondagem não encontrada.');
        }
        tx.set(voteRef, {
          optionId: option.id,
          createdAt: serverTimestamp(),
        });
        tx.set(optionRef, {
          label: option.label.slice(0, 100),
          baseVotes: 0,
          votes: 1,
          order: option.order,
          lastVoteId: voteId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return;
      }

      const rawVotes = optSnap.data()?.votes;
      if (typeof rawVotes !== 'number' || !Number.isInteger(rawVotes) || rawVotes < 0) {
        throw new Error('Contador de votos inválido.');
      }

      tx.set(voteRef, {
        optionId: option.id,
        createdAt: serverTimestamp(),
      });
      tx.update(optionRef, {
        votes: rawVotes + 1,
        lastVoteId: voteId,
        updatedAt: serverTimestamp(),
      });
    });

    const updatedVotes = saveUserVote(poll.id, option.id);
    return { ok: true, userVotes: updatedVotes };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (
      (typeof navigator !== 'undefined' && !navigator.onLine) ||
      message.includes('offline') ||
      message.includes('unavailable')
    ) {
      return { ok: false, reason: 'offline', userVotes: existingVotes };
    }

    try {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        `${POLLS_COLLECTION}/${poll.id}/${OPTIONS_SUBCOLLECTION}/${option.id}`
      );
    } catch {
      // Structured error logged
    }

    return { ok: false, reason: 'error', userVotes: existingVotes };
  }
}

export async function createCommunityPoll(payload: {
  question: string;
  sourceNote: string;
  options: string[];
}): Promise<string> {
  const user = auth.currentUser;
  if (!isUserPollAdmin(user) || !user) {
    throw new Error('Apenas o administrador pode criar sondagens.');
  }

  const question = payload.question.trim().slice(0, 160);
  const sourceNote = payload.sourceNote.trim().slice(0, 140);
  const cleanedOptions = payload.options
    .map((o) => o.trim().slice(0, 100))
    .filter((o) => o.length > 0)
    .slice(0, 10);

  if (question.length < 5) {
    throw new Error('A pergunta precisa de pelo menos 5 caracteres.');
  }
  if (cleanedOptions.length < 2) {
    throw new Error('Adiciona pelo menos 2 opções.');
  }

  const pollId = slugifyId(question, 'sondagem');
  const pollRef = doc(db, POLLS_COLLECTION, pollId);

  try {
    const batch = writeBatch(db);
    batch.set(pollRef, {
      question,
      status: 'open',
      sourceNote,
      order: 1,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    cleanedOptions.forEach((label, idx) => {
      const optId = slugifyId(label, `op-${idx + 1}`);
      const optRef = doc(db, POLLS_COLLECTION, pollId, OPTIONS_SUBCOLLECTION, optId);
      batch.set(optRef, {
        label,
        baseVotes: 0,
        votes: 0,
        order: idx,
        lastVoteId: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
    return pollId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${POLLS_COLLECTION}/${pollId}`);
  }
}

export async function setPollStatus(poll: PollView, status: PollStatus): Promise<void> {
  const user = auth.currentUser;
  if (!isUserPollAdmin(user) || !user) {
    throw new Error('Apenas o administrador pode alterar o estado da sondagem.');
  }

  const pollRef = doc(db, POLLS_COLLECTION, poll.id);
  try {
    const snap = await getDoc(pollRef);
    if (!snap.exists()) {
      await setDoc(pollRef, {
        question: poll.question.slice(0, 160),
        status,
        sourceNote: poll.sourceNote.slice(0, 140),
        order: poll.order,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(pollRef, {
        status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${POLLS_COLLECTION}/${poll.id}`);
  }
}

export async function addOptionToPoll(poll: PollView, labelInput: string): Promise<void> {
  const user = auth.currentUser;
  if (!isUserPollAdmin(user) || !user) {
    throw new Error('Apenas o administrador pode adicionar opções.');
  }

  const label = labelInput.trim().slice(0, 100);
  if (!label) {
    throw new Error('Escreve o texto da opção.');
  }
  if (poll.options.length >= 10) {
    throw new Error('Limite máximo de 10 opções por sondagem.');
  }

  const optionId = slugifyId(label, `op-${poll.options.length + 1}`);
  const optRef = doc(db, POLLS_COLLECTION, poll.id, OPTIONS_SUBCOLLECTION, optionId);

  try {
    await setDoc(optRef, {
      label,
      baseVotes: 0,
      votes: 0,
      order: poll.options.length,
      lastVoteId: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.CREATE,
      `${POLLS_COLLECTION}/${poll.id}/${OPTIONS_SUBCOLLECTION}/${optionId}`
    );
  }
}

export async function deleteCommunityPoll(poll: PollView): Promise<void> {
  const user = auth.currentUser;
  if (!isUserPollAdmin(user) || !user) {
    throw new Error('Apenas o administrador pode apagar sondagens.');
  }
  if (poll.isBuiltIn) {
    throw new Error('A sondagem principal pode ser encerrada em vez de apagada.');
  }

  try {
    const batch = writeBatch(db);
    for (const opt of poll.options) {
      if (opt.existsInDb) {
        batch.delete(doc(db, POLLS_COLLECTION, poll.id, OPTIONS_SUBCOLLECTION, opt.id));
      }
    }
    batch.delete(doc(db, POLLS_COLLECTION, poll.id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${POLLS_COLLECTION}/${poll.id}`);
  }
}
