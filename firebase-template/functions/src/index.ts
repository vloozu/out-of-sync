import * as admin from 'firebase-admin';
import { onValueWritten } from 'firebase-functions/v2/database';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

admin.initializeApp();
const db = admin.database();

function normalizeRound2Text(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export const createRoom = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Anonymous authentication required.');
  }
  const playerName =
    typeof request.data?.playerName === 'string' && request.data.playerName.trim()
      ? request.data.playerName.trim().slice(0, 20)
      : 'Player 1';

  const roomCode = generateCode();
  const roomRef = db.ref(`rooms/${roomCode}/publicState`);

  await roomRef.set({
    roomCode,
    phase: 'LOBBY',
    currentRound: 1,
    wormStage: 0,
    players: {
      p1: {
        uid: request.auth.uid,
        name: playerName,
        connected: true,
        hasSubmitted: false,
        isHost: true,
      },
      p2: null,
    },
    createdAt: admin.database.ServerValue.TIMESTAMP,
    updatedAt: admin.database.ServerValue.TIMESTAMP,
  });

  return { roomCode, slot: 'p1' };
});

export const joinRoom = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Anonymous authentication required.');
  }
  const roomCode = String(request.data?.roomCode || '').trim().toUpperCase();
  const playerName =
    typeof request.data?.playerName === 'string' && request.data.playerName.trim()
      ? request.data.playerName.trim().slice(0, 20)
      : 'Player 2';

  const roomRef = db.ref(`rooms/${roomCode}/publicState`);
  const result = await roomRef.transaction((current) => {
    if (!current) return current; // Will abort / check below
    if (current.players?.p1?.uid === request.auth!.uid) return current;
    if (current.players?.p2) {
      return undefined; // Abort: room full
    }
    current.players.p2 = {
      uid: request.auth!.uid,
      name: playerName,
      connected: true,
      hasSubmitted: false,
      isHost: false,
    };
    current.updatedAt = admin.database.ServerValue.TIMESTAMP;
    return current;
  });

  if (!result.committed || !result.snapshot.exists()) {
    throw new HttpsError('failed-precondition', 'Room not found or already full.');
  }

  return { roomCode, slot: 'p2' };
});

/**
 * Authoritative answer resolver triggered when a private answer is written.
 * Only publishes the reveal to publicState once BOTH p1 and p2 have submitted.
 */
export const resolveRoundAnswers = onValueWritten(
  '/rooms/{roomCode}/privateAnswers/{round}/{slot}',
  async (event) => {
    const { roomCode, round, slot } = event.params;
    const roundNum = Number(round);
    if (![1, 2, 3].includes(roundNum)) return;

    const publicRef = db.ref(`rooms/${roomCode}/publicState`);
    await publicRef.child(`players/${slot}/hasSubmitted`).set(true);

    const answersSnap = await db.ref(`rooms/${roomCode}/privateAnswers/${round}`).get();
    const answers = answersSnap.val() as
      | { p1?: { value: string | string[] }; p2?: { value: string | string[] } }
      | null;

    if (!answers?.p1 || !answers?.p2) {
      return; // Wait until both players have submitted
    }

    await publicRef.transaction((state) => {
      if (!state || state.phase !== 'PLAYING' || state.currentRound !== roundNum) {
        return state;
      }

      const v1 = answers.p1!.value;
      const v2 = answers.p2!.value;
      let matched = false;

      if (roundNum === 1) {
        matched = v1 === v2;
      } else if (roundNum === 2) {
        matched = normalizeRound2Text(String(v1)) === normalizeRound2Text(String(v2));
      } else if (roundNum === 3 && Array.isArray(v1) && Array.isArray(v2)) {
        matched =
          v1.length === 3 &&
          v2.length === 3 &&
          v1[0] === v2[0] &&
          v1[1] === v2[1] &&
          v1[2] === v2[2];
      }

      if (!matched) {
        state.wormStage = Math.min(3, Number(state.wormStage || 0) + 1);
      }

      state.lastResult = {
        round: roundNum,
        matched,
        p1AnswerDisplay: v1,
        p2AnswerDisplay: v2,
        wormStageAfter: state.wormStage,
        resolvedAt: Date.now(),
      };

      if (state.wormStage >= 3) {
        state.phase = 'GAME_OVER';
      } else if (roundNum === 3) {
        state.phase = 'VICTORY';
      } else {
        state.phase = 'RESULT';
      }

      state.updatedAt = Date.now();
      return state;
    });
  }
);
