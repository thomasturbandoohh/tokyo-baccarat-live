import type { Side, SignalStatus } from "@/lib/robot/engine";

export type AccountStatus = "pending" | "approved" | "rejected" | "blocked";

export interface AuthUser {
  id: string;
  email: string;
}

export interface Profile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  status: AccountStatus;
  accessUntil: string | null;
  onboardingDone: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  isAdmin: boolean;
  createdAt: string;
}

export interface AppSettings {
  maintenance: boolean;
  notice: { active: boolean; emoji: string; text: string; updatedAt: string };
}

/** Robôs que têm fonte de sinais. Os outros ficam indisponíveis, mesmo se forem ligados no banco. */
/**
 * Nome mostrado de cada robô. O identificador no banco continua o mesmo
 * (`megasicbac`), só a apresentação mudou para Aviador.
 */
export const ROBOT_LABELS: Readonly<Record<string, { name: string; provider: string }>> = {
  megasicbac: { name: "Aviador", provider: "Spribe" },
};

export const ROBOTS_WITH_TABLE: readonly string[] = ["bacbo"];

export interface Robot {
  slug: string;
  name: string;
  provider: string;
  enabled: boolean;
}

export interface TableState {
  connected: boolean;
  playerPct: number;
  bankerPct: number;
  tiePct: number;
  updatedAt: string;
}

export interface Signal {
  id: string;
  robot: string;
  side: Side;
  gale: 0 | 1;
  status: SignalStatus;
  createdAt: string;
  betUntil: string;
  settledAt: string | null;
}

export interface OnboardingAnswers {
  experience: string;
  house: string;
  bankroll: string;
  style: string;
}

export interface AdminStats {
  activeUsers: number;
  pendingUsers: number;
  signalsToday: number;
  winsToday: number;
  lossesToday: number;
  winsTotal: number;
  lossesTotal: number;
}

export interface ApiStatus {
  enabled: boolean;
  last4: string | null;
  connected: boolean;
  lastError: string | null;
  /** Já existe um endereço público do site para o agendador chamar. */
  hasSite: boolean;
  /** Mesa ligada, mas o agendador não está alcançando o site. */
  stalled: boolean;
}

export type Topic = "profile" | "settings" | "robots" | "table" | "signals";

export interface Backend {
  getUser(): Promise<AuthUser | null>;
  onAuthChange(cb: (user: AuthUser | null) => void): () => void;
  signUp(input: {
    name: string;
    email: string;
    password: string;
  }): Promise<{ needsEmailConfirm: boolean }>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;

  getProfile(userId: string): Promise<Profile | null>;
  updatePrefs(
    userId: string,
    patch: { soundEnabled?: boolean; vibrationEnabled?: boolean },
  ): Promise<void>;
  completeOnboarding(userId: string, answers: OnboardingAnswers): Promise<void>;
  uploadAvatar(userId: string, image: Blob): Promise<void>;

  getSettings(): Promise<AppSettings>;
  listRobots(): Promise<Robot[]>;
  getTableState(robot: string): Promise<TableState | null>;
  getLatestSignal(robot: string): Promise<Signal | null>;
  /** Sinais do robô, do mais novo ao mais antigo; com `since`, só os criados a partir dessa data (ISO). */
  listSignals(robot: string, limit: number, since?: string): Promise<Signal[]>;
  /** Diferença (ms) entre o relógio do servidor e o deste aparelho. */
  clockOffset(): Promise<number>;
  subscribe(topic: Topic, cb: () => void): () => void;

  admin: {
    listUsers(): Promise<Profile[]>;
    setStatus(userId: string, status: AccountStatus): Promise<void>;
    setAccessUntil(userId: string, until: string | null): Promise<void>;
    deleteUser(userId: string): Promise<void>;
    setRobotEnabled(slug: string, enabled: boolean): Promise<void>;
    saveNotice(notice: { active: boolean; emoji: string; text: string }): Promise<void>;
    setMaintenance(on: boolean): Promise<void>;
    stats(): Promise<AdminStats>;
    apiStatus(): Promise<ApiStatus>;
    apiConnect(key: string): Promise<void>;
    apiReconnect(): Promise<void>;
    apiDisable(): Promise<void>;
  };
}
