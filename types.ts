
export enum EmployeeType {
  FOUNDER = '创始人',
  WORKER = '打工人',
  SLACKER = '摸鱼王',
  GENIUS = '技术大牛'
}

export type GamePhase = 'SPLASH' | 'DIFFICULTY_SELECT' | 'PLAYING' | 'GAME_OVER' | 'HISTORY' | 'CODEX';

export interface EmployeeProfile {
  mbti?: string;
  hobby?: string;
  rule?: string;
  motto?: string;
}

export interface Employee {
  id: string;
  name: string;
  type: EmployeeType;
  avatarId: string; // Updated: links to char_01.png, etc.
  ability: number; // 1-10
  morale: number; // 0-100
  salary: number; 
  idleness: number; // 0-100%
  isFounder: boolean; 
  profile?: EmployeeProfile;
}

export interface GameState {
  phase: GamePhase;
  day: number;
  maxDays: number;
  difficultyLabel: string;
  resources: {
    scrap: number; 
    kpi: number; 
    caffeine: number; 
    reputation: number; 
  };
  employees: Employee[];
  logs: LogEntry[];
  endingType: 'NONE' | 'GOOD_GUY' | 'BLACK_HEART' | 'BANKRUPT' | 'FIRED';
  currentEvent: GameEvent | null;
  milestonesUnlocked?: number[]; 
  activeNews?: NewsItem; 
  hasBigCousin?: boolean; // 大表姐是否在公司
}

export interface NewsItem {
    id: string;
    title: string;
    content: string;
    kpiRequirement: number;
}

export interface LogEntry {
  id: string;
  day: number;
  message: string;
  type: 'info' | 'warning' | 'success' | 'danger';
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  options: EventOption[];
}

export interface EventOption {
  label: string;
  description?: string;
  action: (state: GameState) => Partial<GameState>;
  cost?: {
    scrap?: number;
    caffeine?: number;
    reputation?: number;
  };
}

export interface GameRecord {
  id: string;
  timestamp: number;
  dateStr: string;
  difficulty: string;
  daysSurvived: number;
  finalKpi: number;
  ending: 'NONE' | 'GOOD_GUY' | 'BLACK_HEART' | 'BANKRUPT' | 'FIRED';
}
