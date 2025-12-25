
export interface User {
  name: string;
  avatar: string;
  level: number;
}

export interface MatchParticipant {
  id: string | number;
  name: string;
  avatar: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
}

export interface Vote {
  userId: string;
  votedForTeam: 1 | 2;
}

export interface Match {
  id: number;
  title: string;
  date: string; // ISO Date string YYYY-MM-DD
  time: string;
  type: "Indoor" | "Outdoor";
  gender: "male" | "female" | "mixed";
  court: string;
  elo: string;
  price: string;
  urgent: boolean;
  players: number;
  participants: MatchParticipant[];
  chat: ChatMessage[];
  special?: string;
  status: 'scheduled' | 'pending_review' | 'finished';
  winnerTeam?: 1 | 2 | null;
  votes: Vote[];
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    placeAnswerSources?: {
      reviewSnippets?: {
        text: string;
      }[];
    };
  };
}

export interface SearchResult {
  text: string;
  groundingChunks: GroundingChunk[];
}

// --- NEW PROFESSIONAL POZO / TOURNAMENT TYPES ---

export interface PadelPlayer {
    id: string;
    name: string;
    avatar: string;
}

export interface PadelTeam {
    id: string;
    name: string; // "Los Galácticos" or "Juan/Pedro"
    player1: PadelPlayer;
    player2: PadelPlayer;
    stats: {
        played: number;
        won: number;
        lost: number;
        points: number; // 3 for win, 1 for draw/loss depending on rules
        setsWon: number;
        setsLost: number;
        gamesWon: number;
        gamesLost: number;
    }
}

export interface SetScore {
    team1: number;
    team2: number;
    tiebreak?: boolean; // if 7-6
}

export interface TournamentMatch {
    id: string;
    round: string; // "Group A", "Quarter Final", etc.
    team1Id: string;
    team2Id: string;
    court: string;
    time: string;
    status: 'scheduled' | 'live' | 'finished';
    score: [SetScore, SetScore, SetScore]; // Max 3 sets
    winnerId?: string;
}

export type TournamentFormat = 'americano' | 'mexicano' | 'league' | 'knockout';

export interface PozoConfig {
    totalDurationMin: number; // e.g., 120 mins
    matchDurationMin: number; // e.g., 15 mins
    startTime: string; // "10:00"
    courtsAvailable: number;
}

export interface Pozo {
    id: string;
    creatorId: string; // ID of the user who created it
    title: string;
    club: string;
    date: string;
    category: string; // "3ra Masculina", "Mixto B"
    format: TournamentFormat;
    status: 'registration' | 'active' | 'completed';
    privacy: 'public' | 'private';
    description?: string;
    config: PozoConfig;
    teams: PadelTeam[];
    matches: TournamentMatch[];
    banner?: string;
}