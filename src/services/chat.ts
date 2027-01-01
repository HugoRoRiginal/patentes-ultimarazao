import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { isUserPollAdmin } from './polls';

export interface ChatMessage {
  id: string;
  authorUid: string;
  authorName: string;
  text: string;
  isAdmin: boolean;
  createdAtMs: number;
  pending: boolean;
}

const CHAT_COLLECTION = 'chatMessages';
const CHAT_NICK_KEY = 'postospt:chat-nickname';

export const CHAT_NAME_MIN = 2;
export const CHAT_NAME_MAX = 24;
export const CHAT_TEXT_MIN = 1;
export const CHAT_TEXT_MAX = 400;
export const CHAT_FETCH_LIMIT = 60;

const RESERVED_ADMIN_NAMES = new Set([
  'admin',
  'administrador',
  'administrator',
  'moderador',
  'moderator',
  'goe admin',
  'postospt admin',
]);

export function loadChatNickname(fallbackUser?: User | null): string {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(CHAT_NICK_KEY)?.trim();
      if (saved && saved.length >= CHAT_NAME_MIN) {
        return saved.slice(0, CHAT_NAME_MAX);
      }
    } catch {
      // ignore storage errors
    }
  }
  const display = fallbackUser?.displayName?.trim().split(/\s+/)[0] || '';
  if (display.length >= CHAT_NAME_MIN) {
    return display.slice(0, CHAT_NAME_MAX);
  }
  return 'Operador';
}

export function saveChatNickname(nickname: string): string {
  const clean = nickname.trim().slice(0, CHAT_NAME_MAX);
  if (typeof window !== 'undefined' && clean.length >= CHAT_NAME_MIN) {
    try {
      window.localStorage.setItem(CHAT_NICK_KEY, clean);
    } catch {
      // ignore storage errors
    }
  }
  return clean;
}

export function subscribeChatAuth(listener: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, listener);
}

export async function signInChatUser(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutChatUser(): Promise<void> {
  await signOut(auth);
}

export function subscribeChatMessages(
  onMessages: (messages: ChatMessage[]) => void,
  onError: (err: unknown) => void
): () => void {
  const q = query(
    collection(db, CHAT_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(CHAT_FETCH_LIMIT)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list: ChatMessage[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        const ts = d.createdAt as Timestamp | null | undefined;
        const createdAtMs =
          ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now();
        list.push({
          id: docSnap.id,
          authorUid: typeof d.authorUid === 'string' ? d.authorUid : '',
          authorName: typeof d.authorName === 'string' ? d.authorName : 'Operador',
          text: typeof d.text === 'string' ? d.text : '',
          isAdmin: d.isAdmin === true,
          createdAtMs,
          pending: docSnap.metadata.hasPendingWrites,
        });
      });
      // Query fetches newest first for bounded reads; reverse for chronological chat display
      list.reverse();
      onMessages(list);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, CHAT_COLLECTION);
      } catch {
        // already logged
      }
      onError(err);
    }
  );
}

export async function sendChatMessage(payload: {
  authorName: string;
  text: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Precisas de iniciar sessão com Google para enviar mensagens.');
  }
  if (!user.emailVerified) {
    throw new Error('A tua conta Google precisa de ter email verificado.');
  }

  const authorName = payload.authorName.trim().slice(0, CHAT_NAME_MAX);
  const text = payload.text.trim().slice(0, CHAT_TEXT_MAX);

  if (authorName.length < CHAT_NAME_MIN) {
    throw new Error('O indicativo precisa de pelo menos 2 caracteres.');
  }
  const isAdminUser = isUserPollAdmin(user);
  if (!isAdminUser && RESERVED_ADMIN_NAMES.has(authorName.toLowerCase())) {
    throw new Error('Esse indicativo está reservado para a administração.');
  }
  if (text.length < CHAT_TEXT_MIN) {
    throw new Error('Escreve uma mensagem antes de enviar.');
  }

  saveChatNickname(authorName);

  try {
    await addDoc(collection(db, CHAT_COLLECTION), {
      authorUid: user.uid,
      authorName,
      text,
      isAdmin: isAdminUser,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, CHAT_COLLECTION);
  }
}

export async function deleteChatMessage(messageId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Precisas de iniciar sessão para apagar mensagens.');
  }
  try {
    await deleteDoc(doc(db, CHAT_COLLECTION, messageId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${CHAT_COLLECTION}/${messageId}`);
  }
}
