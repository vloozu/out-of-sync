import crypto from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import {
  ROUND_1_CHALLENGES,
  ROUND_2_CHALLENGES,
  ROUND_3_CHALLENGES,
} from './src/data/challenges.ts';
import type {
  ClientMessage,
  GameChallenge,
  GamePhase,
  PlayerSlot,
  PublicPlayerInfo,
  PublicRoomState,
  Round1Challenge,
  Round2Challenge,
  Round3Challenge,
  RoundNumber,
  RoundRevealResult,
  ServerMessage,
} from './src/shared/gameTypes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ROOM_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
const TOTAL_COMIC_PANELS = 7;

interface ServerPlayer {
  slot: PlayerSlot;
  name: string;
  token: string;
  connected: boolean;
  socket: WebSocket | null;
  lastSeenAt: number;
}

interface ServerRoom {
  roomCode: string;
  phase: GamePhase;
  currentRound: RoundNumber;
  wormStage: number;
  comicPanelIndex: number;
  players: {
    p1: ServerPlayer | null;
    p2: ServerPlayer | null;
  };
  roundChallenges: {
    1: Round1Challenge;
    2: Round2Challenge;
    3: Round3Challenge;
  };
  usedChallengeIds: Set<string>;
  privateAnswers: {
    1: { p1?: string; p2?: string };
    2: { p1?: string; p2?: string };
    3: { p1?: string[]; p2?: string[] };
  };
  resolvingRound: boolean;
  lastResult: RoundRevealResult | null;
  history: RoundRevealResult[];
  createdAt: number;
  updatedAt: number;
}

const rooms = new Map<string, ServerRoom>();
const socketMeta = new WeakMap<WebSocket, { roomCode: string; slot: PlayerSlot }>();

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateRoomCode(): string {
  for (let attempt = 0; attempt < 40; attempt++) {
    let code = '';
    const bytes = crypto.randomBytes(5);
    for (let i = 0; i < 5; i++) {
      code += CODE_CHARS[bytes[i] % CODE_CHARS.length];
    }
    if (!rooms.has(code)) return code;
  }
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

function generateToken(): string {
  return crypto.randomBytes(24).toString('hex');
}

function sanitizeName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 20);
  return cleaned.length > 0 ? cleaned : fallback;
}

function sanitizeRoomCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
}

function pickRandomUnused<T extends { id: string }>(pool: T[], used: Set<string>): T {
  const unused = pool.filter((item) => !used.has(item.id));
  const source = unused.length > 0 ? unused : pool;
  const idx = crypto.randomInt(0, source.length);
  const picked = source[idx];
  used.add(picked.id);
  return picked;
}

function drawGameChallenges(used: Set<string>) {
  // If we've exhausted almost all challenges across many rematches, clear history
  if (used.size > ROUND_1_CHALLENGES.length * 2.5) {
    used.clear();
  }
  return {
    1: pickRandomUnused(ROUND_1_CHALLENGES, used),
    2: pickRandomUnused(ROUND_2_CHALLENGES, used),
    3: pickRandomUnused(ROUND_3_CHALLENGES, used),
  };
}

function normalizeRound2Text(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCurrentChallenge(room: ServerRoom): GameChallenge | null {
  if (room.phase === 'LOBBY' || room.phase === 'COMIC_INTRO') return null;
  return room.roundChallenges[room.currentRound];
}

function toPublicPlayer(
  room: ServerRoom,
  player: ServerPlayer | null
): PublicPlayerInfo | null {
  if (!player) return null;
  const answersForRound = room.privateAnswers[room.currentRound];
  const hasSubmitted =
    room.phase === 'PLAYING' && answersForRound[player.slot] !== undefined;
  return {
    slot: player.slot,
    name: player.name,
    connected: player.connected,
    hasSubmitted,
    isHost: player.slot === 'p1',
  };
}

function toPublicState(room: ServerRoom): PublicRoomState {
  return {
    roomCode: room.roomCode,
    phase: room.phase,
    currentRound: room.currentRound,
    wormStage: room.wormStage,
    comicPanelIndex: room.comicPanelIndex,
    players: {
      p1: toPublicPlayer(room, room.players.p1),
      p2: toPublicPlayer(room, room.players.p2),
    },
    currentChallenge: getCurrentChallenge(room),
    lastResult: room.lastResult,
    history: room.history,
    createdAt: room.createdAt,
    updatedAt: room.updatedAt,
  };
}

function sendJson(ws: WebSocket | null, msg: ServerMessage) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify(msg));
}

function broadcastRoomState(room: ServerRoom) {
  const msg: ServerMessage = {
    type: 'room:state',
    state: toPublicState(room),
  };
  sendJson(room.players.p1?.socket ?? null, msg);
  sendJson(room.players.p2?.socket ?? null, msg);
}

function findAuthorizedPlayer(
  room: ServerRoom,
  playerToken: unknown
): ServerPlayer | null {
  if (typeof playerToken !== 'string' || playerToken.length < 16) return null;
  if (room.players.p1 && room.players.p1.token === playerToken) return room.players.p1;
  if (room.players.p2 && room.players.p2.token === playerToken) return room.players.p2;
  return null;
}

function resolveCurrentRound(room: ServerRoom) {
  if (room.resolvingRound || room.phase !== 'PLAYING') return;
  const round = room.currentRound;
  const ansMap = room.privateAnswers[round];
  if (ansMap.p1 === undefined || ansMap.p2 === undefined) return;

  room.resolvingRound = true;
  try {
    let matched = false;
    let p1Display: string | string[] = '';
    let p2Display: string | string[] = '';

    if (round === 1) {
      const challenge = room.roundChallenges[1];
      const a1 = ansMap.p1 as string;
      const a2 = ansMap.p2 as string;
      matched = a1 === a2;
      const c1 = challenge.cards.find((c) => c.id === a1);
      const c2 = challenge.cards.find((c) => c.id === a2);
      p1Display = c1 ? `${c1.emoji} ${c1.label}` : a1;
      p2Display = c2 ? `${c2.emoji} ${c2.label}` : a2;
    } else if (round === 2) {
      const a1 = (ansMap.p1 as string).trim();
      const a2 = (ansMap.p2 as string).trim();
      matched = normalizeRound2Text(a1) === normalizeRound2Text(a2);
      p1Display = a1;
      p2Display = a2;
    } else {
      const challenge = room.roundChallenges[3];
      const o1 = ansMap.p1 as string[];
      const o2 = ansMap.p2 as string[];
      matched =
        o1.length === 3 &&
        o2.length === 3 &&
        o1[0] === o2[0] &&
        o1[1] === o2[1] &&
        o1[2] === o2[2];
      p1Display = o1.map((id) => {
        const card = challenge.cards.find((c) => c.id === id);
        return card ? `${card.emoji} ${card.label}` : id;
      });
      p2Display = o2.map((id) => {
        const card = challenge.cards.find((c) => c.id === id);
        return card ? `${card.emoji} ${card.label}` : id;
      });
    }

    if (!matched) {
      room.wormStage = Math.min(3, room.wormStage + 1);
    }

    const result: RoundRevealResult = {
      round,
      matched,
      p1AnswerDisplay: p1Display,
      p2AnswerDisplay: p2Display,
      wormStageAfter: room.wormStage,
      resolvedAt: Date.now(),
    };

    room.lastResult = result;
    room.history = [...room.history, result];
    room.updatedAt = Date.now();

    if (room.wormStage >= 3) {
      room.phase = 'GAME_OVER';
    } else if (room.currentRound === 3) {
      room.phase = 'VICTORY';
    } else {
      room.phase = 'RESULT';
    }

    broadcastRoomState(room);
  } finally {
    room.resolvingRound = false;
  }
}

function handleClientMessage(ws: WebSocket, rawText: string) {
  let msg: ClientMessage;
  try {
    msg = JSON.parse(rawText) as ClientMessage;
  } catch {
    sendJson(ws, { type: 'room:error', message: 'Invalid message format.' });
    return;
  }

  if (!msg || typeof msg.type !== 'string') {
    sendJson(ws, { type: 'room:error', message: 'Missing message type.' });
    return;
  }

  if (msg.type === 'ping') {
    sendJson(ws, { type: 'pong', serverTime: Date.now() });
    return;
  }

  if (msg.type === 'room:create') {
    const roomCode = generateRoomCode();
    const token = generateToken();
    const now = Date.now();
    const used = new Set<string>();
    const player: ServerPlayer = {
      slot: 'p1',
      name: sanitizeName(msg.playerName, 'Player 1'),
      token,
      connected: true,
      socket: ws,
      lastSeenAt: now,
    };

    const room: ServerRoom = {
      roomCode,
      phase: 'LOBBY',
      currentRound: 1,
      wormStage: 0,
      comicPanelIndex: 0,
      players: { p1: player, p2: null },
      roundChallenges: drawGameChallenges(used),
      usedChallengeIds: used,
      privateAnswers: { 1: {}, 2: {}, 3: {} },
      resolvingRound: false,
      lastResult: null,
      history: [],
      createdAt: now,
      updatedAt: now,
    };

    rooms.set(roomCode, room);
    socketMeta.set(ws, { roomCode, slot: 'p1' });

    sendJson(ws, {
      type: 'room:joined',
      roomCode,
      playerSlot: 'p1',
      playerToken: token,
      state: toPublicState(room),
    });
    return;
  }

  if (msg.type === 'room:join') {
    const code = sanitizeRoomCode(msg.roomCode);
    if (!code || code.length < 4) {
      sendJson(ws, {
        type: 'room:error',
        code: 'INVALID_CODE',
        message: 'Please enter a valid 5-character room code.',
      });
      return;
    }

    const room = rooms.get(code);
    if (!room) {
      sendJson(ws, {
        type: 'room:error',
        code: 'ROOM_NOT_FOUND',
        message: 'Room not found. Double-check the code with your partner.',
      });
      return;
    }

    if (room.players.p1 && room.players.p2) {
      sendJson(ws, {
        type: 'room:error',
        code: 'ROOM_FULL',
        message: 'This room is already full (2/2 players).',
      });
      return;
    }

    const now = Date.now();
    const token = generateToken();
    const slot: PlayerSlot = room.players.p1 ? 'p2' : 'p1';
    const player: ServerPlayer = {
      slot,
      name: sanitizeName(msg.playerName, slot === 'p1' ? 'Player 1' : 'Player 2'),
      token,
      connected: true,
      socket: ws,
      lastSeenAt: now,
    };

    room.players[slot] = player;
    room.updatedAt = now;
    socketMeta.set(ws, { roomCode: code, slot });

    sendJson(ws, {
      type: 'room:joined',
      roomCode: code,
      playerSlot: slot,
      playerToken: token,
      state: toPublicState(room),
    });
    broadcastRoomState(room);
    return;
  }

  if (msg.type === 'room:reconnect') {
    const code = sanitizeRoomCode(msg.roomCode);
    const room = rooms.get(code);
    if (!room) {
      sendJson(ws, {
        type: 'room:error',
        code: 'SESSION_EXPIRED',
        message: 'Your previous room has expired. Start or join a new room!',
      });
      return;
    }

    const player = findAuthorizedPlayer(room, msg.playerToken);
    if (!player) {
      sendJson(ws, {
        type: 'room:error',
        code: 'UNAUTHORIZED',
        message: 'Could not verify your seat in this room.',
      });
      return;
    }

    player.socket = ws;
    player.connected = true;
    player.lastSeenAt = Date.now();
    room.updatedAt = Date.now();
    socketMeta.set(ws, { roomCode: code, slot: player.slot });

    sendJson(ws, {
      type: 'room:joined',
      roomCode: code,
      playerSlot: player.slot,
      playerToken: player.token,
      state: toPublicState(room),
    });
    broadcastRoomState(room);
    return;
  }

  // All remaining messages require an existing room and verified playerToken
  const code = sanitizeRoomCode((msg as { roomCode?: unknown }).roomCode);
  const room = rooms.get(code);
  if (!room) {
    sendJson(ws, {
      type: 'room:error',
      code: 'ROOM_NOT_FOUND',
      message: 'Room not found or expired.',
    });
    return;
  }

  const player = findAuthorizedPlayer(
    room,
    (msg as { playerToken?: unknown }).playerToken
  );
  if (!player) {
    sendJson(ws, {
      type: 'room:error',
      code: 'UNAUTHORIZED',
      message: 'Unauthorized player action.',
    });
    return;
  }

  player.lastSeenAt = Date.now();

  if (msg.type === 'room:start') {
    if (player.slot !== 'p1') {
      sendJson(ws, {
        type: 'room:error',
        message: 'Only the host (Player 1) can start the game.',
      });
      return;
    }
    if (room.phase !== 'LOBBY') return;
    if (!room.players.p1 || !room.players.p2) {
      sendJson(ws, {
        type: 'room:error',
        message: 'Wait for Player 2 to join before starting!',
      });
      return;
    }

    room.phase = msg.skipComic ? 'PLAYING' : 'COMIC_INTRO';
    room.comicPanelIndex = 0;
    room.currentRound = 1;
    room.wormStage = 0;
    room.updatedAt = Date.now();
    broadcastRoomState(room);
    return;
  }

  if (msg.type === 'comic:set_panel') {
    if (room.phase !== 'COMIC_INTRO') return;
    const nextIdx = Number(msg.panelIndex);
    if (!Number.isInteger(nextIdx) || nextIdx < 0 || nextIdx >= TOTAL_COMIC_PANELS) {
      return;
    }
    room.comicPanelIndex = nextIdx;
    room.updatedAt = Date.now();
    broadcastRoomState(room);
    return;
  }

  if (msg.type === 'comic:finish') {
    if (room.phase !== 'COMIC_INTRO') return;
    room.phase = 'PLAYING';
    room.updatedAt = Date.now();
    broadcastRoomState(room);
    return;
  }

  if (msg.type === 'answer:submit') {
    if (room.phase !== 'PLAYING') {
      sendJson(ws, {
        type: 'room:error',
        message: 'This round is no longer accepting answers.',
      });
      return;
    }
    if (msg.round !== room.currentRound) {
      sendJson(ws, {
        type: 'room:error',
        message: 'Round mismatch — refreshing game state.',
      });
      sendJson(ws, { type: 'room:state', state: toPublicState(room) });
      return;
    }

    const ansMap = room.privateAnswers[room.currentRound];
    if (ansMap[player.slot] !== undefined) {
      sendJson(ws, {
        type: 'room:error',
        message: 'Your answer for this round is already locked in!',
      });
      return;
    }

    if (room.currentRound === 1) {
      const challenge = room.roundChallenges[1];
      if (
        typeof msg.answer !== 'string' ||
        !challenge.cards.some((c) => c.id === msg.answer)
      ) {
        sendJson(ws, { type: 'room:error', message: 'Invalid card selection.' });
        return;
      }
      room.privateAnswers[1][player.slot] = msg.answer;
    } else if (room.currentRound === 2) {
      if (typeof msg.answer !== 'string') {
        sendJson(ws, { type: 'room:error', message: 'Please type a text answer.' });
        return;
      }
      const trimmed = msg.answer.trim().slice(0, 80);
      if (trimmed.length === 0) {
        sendJson(ws, {
          type: 'room:error',
          message: 'Please type something before locking in!',
        });
        return;
      }
      room.privateAnswers[2][player.slot] = trimmed;
    } else if (room.currentRound === 3) {
      const challenge = room.roundChallenges[3];
      const validIds = new Set(challenge.cards.map((c) => c.id));
      if (
        !Array.isArray(msg.answer) ||
        msg.answer.length !== 3 ||
        new Set(msg.answer).size !== 3 ||
        !msg.answer.every((id) => typeof id === 'string' && validIds.has(id))
      ) {
        sendJson(ws, { type: 'room:error', message: 'Invalid card ordering.' });
        return;
      }
      room.privateAnswers[3][player.slot] = [...msg.answer];
    }

    room.updatedAt = Date.now();
    // Broadcast immediately so partner sees "locked in" WITHOUT seeing the answer!
    broadcastRoomState(room);

    // If both submitted, resolve atomically
    if (
      room.privateAnswers[room.currentRound].p1 !== undefined &&
      room.privateAnswers[room.currentRound].p2 !== undefined
    ) {
      resolveCurrentRound(room);
    }
    return;
  }

  if (msg.type === 'round:next') {
    if (room.phase !== 'RESULT') return;
    if (room.currentRound >= 3) return;
    room.currentRound = (room.currentRound + 1) as RoundNumber;
    room.phase = 'PLAYING';
    room.lastResult = null;
    room.updatedAt = Date.now();
    broadcastRoomState(room);
    return;
  }

  if (msg.type === 'game:play_again') {
    if (room.phase !== 'VICTORY' && room.phase !== 'GAME_OVER') return;
    room.phase = 'PLAYING';
    room.currentRound = 1;
    room.wormStage = 0;
    room.comicPanelIndex = 0;
    room.roundChallenges = drawGameChallenges(room.usedChallengeIds);
    room.privateAnswers = { 1: {}, 2: {}, 3: {} };
    room.lastResult = null;
    room.history = [];
    room.updatedAt = Date.now();
    broadcastRoomState(room);
    return;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size, serverTime: Date.now() });
  });

  app.get('/api/rooms/:code', (req, res) => {
    const code = sanitizeRoomCode(req.params.code);
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({ exists: false, message: 'Room not found' });
      return;
    }
    res.json({
      exists: true,
      full: Boolean(room.players.p1 && room.players.p2),
      phase: room.phase,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    ws.on('message', (data) => {
      handleClientMessage(ws, data.toString());
    });

    ws.on('close', () => {
      const meta = socketMeta.get(ws);
      if (!meta) return;
      const room = rooms.get(meta.roomCode);
      if (!room) return;
      const player = room.players[meta.slot];
      if (player && player.socket === ws) {
        player.connected = false;
        player.socket = null;
        player.lastSeenAt = Date.now();
        room.updatedAt = Date.now();
        broadcastRoomState(room);
      }
    });
  });

  setInterval(() => {
    const cutoff = Date.now() - ROOM_TTL_MS;
    for (const [code, room] of rooms.entries()) {
      if (room.updatedAt < cutoff) {
        rooms.delete(code);
      }
    }
  }, CLEANUP_INTERVAL_MS);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`OUT OF SYNC multiplayer server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
