import {
  collection,
  getCountFromServer,
  getDocs,
  limit,
  query,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { isUserPollAdmin } from './polls';
import type { GpsRoom, GpsRoomStatus } from './gpsSquad';

export interface AdminGpsRoomSummary extends GpsRoom {
  memberCount: number | null;
}

const MAX_ADMIN_ROOMS = 30;

function toMs(val: unknown): number {
  if (val && typeof (val as Timestamp).toMillis === 'function') {
    return (val as Timestamp).toMillis();
  }
  return 0;
}

export async function fetchAllGpsRoomsForAdmin(): Promise<AdminGpsRoomSummary[]> {
  if (!isUserPollAdmin(auth.currentUser)) {
    return [];
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('offline');
  }

  try {
    const roomsSnap = await getDocs(
      query(collection(db, 'gpsRooms'), limit(MAX_ADMIN_ROOMS))
    );

    const rooms: AdminGpsRoomSummary[] = roomsSnap.docs.map((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const status: GpsRoomStatus = data.status === 'closed' ? 'closed' : 'open';
      return {
        id: docSnap.id,
        name: typeof data.name === 'string' && data.name.trim() ? data.name : docSnap.id,
        ownerId: typeof data.ownerId === 'string' ? data.ownerId : '',
        status,
        createdAtMs: toMs(data.createdAt),
        updatedAtMs: toMs(data.updatedAt),
        memberCount: null,
      };
    });

    // Sort newest activity first
    rooms.sort((a, b) => (b.updatedAtMs || b.createdAtMs) - (a.updatedAtMs || a.createdAtMs));

    // Fetch compact member counts in parallel using server aggregation
    const counts = await Promise.all(
      rooms.map(async (room) => {
        try {
          const agg = await getCountFromServer(
            query(collection(db, 'gpsRooms', room.id, 'members'), limit(50))
          );
          return agg.data().count;
        } catch {
          return null;
        }
      })
    );

    return rooms.map((room, idx) => ({
      ...room,
      memberCount: counts[idx],
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'gpsRooms');
  }
}
