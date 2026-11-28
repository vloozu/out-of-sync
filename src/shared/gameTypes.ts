export type GamePhase =
  | 'LOBBY'
  | 'COMIC_INTRO'
  | 'PLAYING'
  | 'RESULT'
  | 'VICTORY'
  | 'GAME_OVER';

export type RoundNumber = 1 | 2 | 3;

export type PlayerSlot = 'p1' | 'p2';

export interface ChoiceCard {
  id: string;
  label: string;
  emoji: string;
  accent: string;
  description?: string;
}

export interface Round1Challenge {
  id: string;
  round: 1;
  prompt: string;
  cards: [ChoiceCard, ChoiceCard, ChoiceCard];
}

export interface Round2Challenge {
  id: string;
  round: 2;
  promptPrefix: string;
  promptSuffix: string;
  placeholder: string;
  hint?: string;
}

export interface Round3Challenge {
  id: string;
  round: 3;
  prompt: string;
  cards: [ChoiceCard, ChoiceCard, ChoiceCard];
}

export type GameChallenge = Round1Challenge | Round2Challenge | Round3Challenge;

export interface PublicPlayerInfo {
  slot: PlayerSlot;
  name: string;
  connected: boolean;
  hasSubmitted: boolean;
  isHost: boolean;
}

export interface RoundRevealResult {
  round: RoundNumber;
  matched: boolean;
  p1AnswerDisplay: string | string[];
  p2AnswerDisplay: string | string[];
  wormStageAfter: number; // 0, 1, 2, 3
  resolvedAt: number;
}

export interface PublicRoomState {
  roomCode: string;
  phase: GamePhase;
  currentRound: RoundNumber;
  wormStage: number; // 0 = high & safe, 1 = drop 1, 2 = danger close, 3 = splash (lose)
  comicPanelIndex: number; // 0..6 for the 7 starter comic panels
  players: {
    p1: PublicPlayerInfo | null;
    p2: PublicPlayerInfo | null;
  };
  currentChallenge: GameChallenge | null;
  lastResult: RoundRevealResult | null;
  history: RoundRevealResult[];
  createdAt: number;
  updatedAt: number;
}

export type ClientMessage =
  | { type: 'room:create'; playerName: string }
  | { type: 'room:join'; roomCode: string; playerName: string }
  | { type: 'room:reconnect'; roomCode: string; playerToken: string }
  | { type: 'room:start'; roomCode: string; playerToken: string; skipComic?: boolean }
  | { type: 'comic:set_panel'; roomCode: string; playerToken: string; panelIndex: number }
  | { type: 'comic:finish'; roomCode: string; playerToken: string }
  | { type: 'answer:submit'; roomCode: string; playerToken: string; round: RoundNumber; answer: string | string[] }
  | { type: 'round:next'; roomCode: string; playerToken: string }
  | { type: 'game:play_again'; roomCode: string; playerToken: string }
  | { type: 'ping' };

export type ServerMessage =
  | { type: 'room:joined'; roomCode: string; playerSlot: PlayerSlot; playerToken: string; state: PublicRoomState }
  | { type: 'room:state'; state: PublicRoomState }
  | { type: 'room:error'; message: string; code?: string }
  | { type: 'pong'; serverTime: number };
