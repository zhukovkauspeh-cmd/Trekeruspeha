
export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD'
}

export enum QuestType {
  REFLECTION = 'REFLECTION',
  CHALLENGE = 'CHALLENGE'
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  type: QuestType;
  xp: number;
  completed: boolean;
  category: string;
  interactionHint?: string;
}

export interface FailureLog {
  id: string;
  timestamp: number;
  description: string;
  lesson: string;
  category: string;
  xpEarned: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: number;
}

export interface UserProfile {
  email?: string;
  phone?: string;
  name: string;
  avatar: string;
  archetype: string;
  level: number;
  xp: number;
  questsCompleted: number;
  failuresAnalyzed: number;
  streak: number;
  isRegistered: boolean;
}

export type AppTab = 'quests' | 'lab' | 'inventory' | 'stats' | 'anticringe' | 'settings' | 'advice';
