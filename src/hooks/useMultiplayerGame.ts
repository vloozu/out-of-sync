import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ClientMessage,
  PlayerSlot,
  PublicRoomState,
  RoundNumber,
  ServerMessage,
} from '../shared/gameTypes.ts';

interface StoredSession {
  roomCode: string;
  playerSlot: PlayerSlot;
  playerToken: string;
}

const SESSION_STORAGE_KEY = 'out_of_sync_session_v1';

function readStoredSession(): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (
      typeof parsed.roomCode === 'string' &&
      (parsed.playerSlot === 'p1' || parsed.playerSlot === 'p2') &&
      typeof parsed.playerToken === 'string'
    ) {
      return parsed as StoredSession;
    }
    return null;
  } catch {
    return null;
  }
}

function saveStoredSession(session: StoredSession | null) {
  try {
    if (!session) {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors
  }
}

export function useMultiplayerGame() {
  const [wsConnected, setWsConnected] = useState(false);
  const [roomState, setRoomState] = useState<PublicRoomState | null>(null);
  const [playerSlot, setPlayerSlot] = useState<PlayerSlot | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const sessionRef = useRef<StoredSession | null>(readStoredSession());
  const reconnectTimerRef = useRef<number | null>(null);
  const pingIntervalRef = useRef<number | null>(null);
  const unmountedRef = useRef(false);

  const sendMessage = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setErrorMessage('Connecting to game server... Please try again in a moment.');
      return false;
    }
    ws.send(JSON.stringify(msg));
    return true;
  }, []);

  const connect = useCallback(() => {
    if (unmountedRef.current) return;
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.OPEN ||
        wsRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      if (unmountedRef.current) return;
      setWsConnected(true);
      setErrorMessage(null);

      // Auto-reconnect into active session on reload or transient drop
      const saved = sessionRef.current;
      if (saved) {
        ws.send(
          JSON.stringify({
            type: 'room:reconnect',
            roomCode: saved.roomCode,
            playerToken: saved.playerToken,
          } satisfies ClientMessage)
        );
      }

      if (pingIntervalRef.current) window.clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = window.setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'ping' } satisfies ClientMessage));
        }
      }, 20000);
    };

    ws.onmessage = (event) => {
      if (unmountedRef.current) return;
      let msg: ServerMessage;
      try {
        msg = JSON.parse(event.data as string) as ServerMessage;
      } catch {
        return;
      }

      if (msg.type === 'pong') return;

      if (msg.type === 'room:joined') {
        const nextSession: StoredSession = {
          roomCode: msg.roomCode,
          playerSlot: msg.playerSlot,
          playerToken: msg.playerToken,
        };
        sessionRef.current = nextSession;
        saveStoredSession(nextSession);
        setPlayerSlot(msg.playerSlot);
        setRoomState(msg.state);
        setErrorMessage(null);
        setIsBusy(false);
      } else if (msg.type === 'room:state') {
        setRoomState(msg.state);
        setIsBusy(false);
      } else if (msg.type === 'room:error') {
        setIsBusy(false);
        if (msg.code === 'SESSION_EXPIRED' || msg.code === 'UNAUTHORIZED') {
          sessionRef.current = null;
          saveStoredSession(null);
          setRoomState(null);
          setPlayerSlot(null);
        }
        setErrorMessage(msg.message);
      }
    };

    ws.onclose = () => {
      if (unmountedRef.current) return;
      setWsConnected(false);
      if (pingIntervalRef.current) {
        window.clearInterval(pingIntervalRef.current);
        pingIntervalRef.current = null;
      }
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = window.setTimeout(() => {
        connect();
      }, 1200);
    };

    ws.onerror = () => {
      // Handled gracefully by onclose
    };
  }, []);

  useEffect(() => {
    unmountedRef.current = false;
    connect();
    return () => {
      unmountedRef.current = true;
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (pingIntervalRef.current) window.clearInterval(pingIntervalRef.current);
      wsRef.current?.close();
    };
  }, [connect]);

  const createRoom = useCallback(
    (playerName: string) => {
      setErrorMessage(null);
      setIsBusy(true);
      const ok = sendMessage({ type: 'room:create', playerName });
      if (!ok) setIsBusy(false);
    },
    [sendMessage]
  );

  const joinRoom = useCallback(
    (roomCode: string, playerName: string) => {
      setErrorMessage(null);
      setIsBusy(true);
      const ok = sendMessage({ type: 'room:join', roomCode, playerName });
      if (!ok) setIsBusy(false);
    },
    [sendMessage]
  );

  const startGame = useCallback(
    (skipComic = false) => {
      const s = sessionRef.current;
      if (!s) return;
      setErrorMessage(null);
      sendMessage({
        type: 'room:start',
        roomCode: s.roomCode,
        playerToken: s.playerToken,
        skipComic,
      });
    },
    [sendMessage]
  );

  const setComicPanel = useCallback(
    (panelIndex: number) => {
      const s = sessionRef.current;
      if (!s) return;
      sendMessage({
        type: 'comic:set_panel',
        roomCode: s.roomCode,
        playerToken: s.playerToken,
        panelIndex,
      });
    },
    [sendMessage]
  );

  const finishComic = useCallback(() => {
    const s = sessionRef.current;
    if (!s) return;
    sendMessage({
      type: 'comic:finish',
      roomCode: s.roomCode,
      playerToken: s.playerToken,
    });
  }, [sendMessage]);

  const submitAnswer = useCallback(
    (round: RoundNumber, answer: string | string[]) => {
      const s = sessionRef.current;
      if (!s) return;
      setErrorMessage(null);
      sendMessage({
        type: 'answer:submit',
        roomCode: s.roomCode,
        playerToken: s.playerToken,
        round,
        answer,
      });
    },
    [sendMessage]
  );

  const nextRound = useCallback(() => {
    const s = sessionRef.current;
    if (!s) return;
    sendMessage({
      type: 'round:next',
      roomCode: s.roomCode,
      playerToken: s.playerToken,
    });
  }, [sendMessage]);

  const playAgain = useCallback(() => {
    const s = sessionRef.current;
    if (!s) return;
    sendMessage({
      type: 'game:play_again',
      roomCode: s.roomCode,
      playerToken: s.playerToken,
    });
  }, [sendMessage]);

  const leaveRoom = useCallback(() => {
    sessionRef.current = null;
    saveStoredSession(null);
    setRoomState(null);
    setPlayerSlot(null);
    setErrorMessage(null);
    // Clean URL query param if present
    if (window.location.search.includes('room=')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  const clearError = useCallback(() => setErrorMessage(null), []);

  return {
    wsConnected,
    roomState,
    playerSlot,
    errorMessage,
    isBusy,
    createRoom,
    joinRoom,
    startGame,
    setComicPanel,
    finishComic,
    submitAnswer,
    nextRound,
    playAgain,
    leaveRoom,
    clearError,
  };
}
