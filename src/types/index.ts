// ─── Domain types ─────────────────────────────────────────────────────────────

export interface Teacher {
  email: string;
  password: string;
  name: string;
}

export interface Student {
  username: string;
  password: string;
  name: string;
}

// ─── Exercise types ────────────────────────────────────────────────────────────

export type PhaseType = 'qcm' | 'algorithm' | 'coding' | 'project';

export interface QCMExercise {
  id: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface AlgorithmExercise {
  id: string;
  question: string;
  hint: string;
  correctAnswer: string;
  keywords: string[];
}

export interface CodingExercise {
  id: string;
  question: string;
  hint: string;
  example?: string;
}

export type Exercise = QCMExercise | AlgorithmExercise | CodingExercise;

export interface ProjectStep {
  step: number;
  title: string;
  description: string;
  code_example: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  difficulty: number;
  steps: ProjectStep[];
}

export interface Phase {
  id: number;
  name: string;
  type: PhaseType;
  icon: string;
  color: string;
  exercises?: Exercise[];
  projects?: Project[];
}

// ─── Progress & gamification ───────────────────────────────────────────────────

export interface ErrorRecord {
  type: string;    // 'qcm_wrong' | 'algo_keyword' | 'python_error'
  detail: string;  // question text, keyword name, or Python error type
  count: number;
  lastSeen: string; // ISO date
}

export interface PhaseProgress {
  completed: boolean;
  score: number;
  attempts?: number;
  firstAttemptAt?: string;
  completedAt?: string;
  errors?: ErrorRecord[];
  answers?: Record<string, unknown>;
  [key: string]: unknown; // project submissions keyed by projectId
}

export interface StudentProgress {
  xp: number;
  streak: number;
  lastLogin: string | null;
  trophies: string[];
  phases: Record<string, PhaseProgress>;
}

export interface Level {
  min: number;
  max: number;
  level: number;
  name: string;
  icon: string;
  color: string;
}

export interface Trophy {
  id: string;
  icon: string;
  name: string;
  desc: string;
}

export interface AIFeedback {
  correct: boolean;
  score: number;
  feedback: string;
  errors: string[];
}

// ─── Notifications ────────────────────────────────────────────────────────────

export interface Notification {
  id: number;
  msg: string;
  date: string;
  read: boolean;
}

// ─── Battle ───────────────────────────────────────────────────────────────────

export interface BattleChallenge {
  question: string;
  hint: string;
}

export interface BattleRoom {
  code: string;
  creator: string;
  creatorName: string;
  challenger: string | null;
  challengerName?: string;
  challenge: BattleChallenge;
  createdAt: number;
  status: 'waiting' | 'active' | 'done';
  startedAt?: number;
}

// ─── Wall of Fame ─────────────────────────────────────────────────────────────

export interface WallEntry {
  name: string;
  username: string;
  date: string;
}

// ─── Database ─────────────────────────────────────────────────────────────────

export interface AppDB {
  teachers: Teacher[];
  students: Student[];
  phases: Record<string, Phase>;
  wallOfFame: WallEntry[];
  notifications: Record<string, Notification[]>;
  battleRooms: Record<string, BattleRoom>;
  progress: Record<string, StudentProgress>;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export type CurrentUser =
  | { type: 'teacher'; data: Teacher }
  | { type: 'student'; data: Student };

// ─── UI ───────────────────────────────────────────────────────────────────────

export interface ToastData {
  msg: string;
  type: 'success' | 'error' | 'info';
}
