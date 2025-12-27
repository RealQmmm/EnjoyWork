import { create } from 'zustand';

export type GameState = 'lobby' | 'playing' | 'round-end' | 'game-end';

export interface Player {
  id: string;
  username: string;
  score: number;
  isDrawer: boolean;
  avatar?: string;
}

export interface GameMessage {
  id: string;
  userId: string;
  username: string;
  content: string;
  type: 'chat' | 'system' | 'guess';
  isCorrect?: boolean;
}

export interface DrawData {
  type: "draw" | "clear";
  x?: number;
  y?: number;
  prevX?: number;
  prevY?: number;
  color?: string;
  lineWidth?: number;
}

interface GameStore {
  gameState: GameState;
  roomId: string | null;
  players: Player[];
  currentDrawerId: string | null;
  currentWord: string | null;
  timeLeft: number;
  messages: GameMessage[];
  round: number;
  totalRounds: number;
  drawData: DrawData | null;

  // Actions
  setGameState: (state: GameState) => void;
  setRoomId: (id: string | null) => void;
  setPlayers: (players: Player[]) => void;
  addPlayer: (player: Player) => void;
  removePlayer: (playerId: string) => void;
  setCurrentDrawer: (drawerId: string | null) => void;
  setWord: (word: string | null) => void;
  setTimeLeft: (time: number) => void;
  decrementTime: () => void;
  addMessage: (message: GameMessage) => void;
  setRound: (round: number) => void;
  setDrawData: (data: DrawData | null) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  gameState: 'lobby',
  roomId: null,
  players: [],
  currentDrawerId: null,
  currentWord: null,
  timeLeft: 60,
  messages: [],
  round: 1,
  totalRounds: 3,
  drawData: null,

  setGameState: (state) => set({ gameState: state }),
  setRoomId: (id) => set({ roomId: id }),
  setPlayers: (players) => set({ players }),
  addPlayer: (player) => set((state) => ({ players: [...state.players, player] })),
  removePlayer: (playerId) => set((state) => ({
    players: state.players.filter(p => p.id !== playerId)
  })),
  setCurrentDrawer: (drawerId) => set({ currentDrawerId: drawerId }),
  setWord: (word) => set({ currentWord: word }),
  setTimeLeft: (time) => set({ timeLeft: time }),
  decrementTime: () => set((state) => ({ timeLeft: Math.max(0, state.timeLeft - 1) })),
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message]
  })),
  setRound: (round) => set({ round }),
  setDrawData: (data) => set({ drawData: data }),
  resetGame: () => set({
    gameState: 'lobby',
    players: [],
    currentDrawerId: null,
    currentWord: null,
    timeLeft: 60,
    messages: [],
    round: 1
  })
}));
