
import { Employee, EmployeeType, GameState } from './types';

export const INITIAL_STATE: GameState = {
  phase: 'SPLASH',
  day: 1,
  maxDays: 60, 
  difficultyLabel: '速通',
  resources: {
    scrap: 500,
    kpi: 0,
    caffeine: 5,
    reputation: 50,
  },
  employees: [],
  logs: [{
    id: 'init',
    day: 1,
    message: '欢迎 CEO。废土正在等待你的管理。活下去！',
    type: 'info'
  }],
  endingType: 'NONE',
  currentEvent: null,
  milestonesUnlocked: [],
};

export const KPI_TARGET_PER_DAY = 20; 
export const RECRUIT_COST = 100;
export const COFFEE_COST = 50; 
export const COFFEE_SELL_PRICE = 30;
export const COMFORT_COST = 300; 
export const SALARY_VARIANCE = 0.2;

export const NAMES = []; // Deprecated, using PROFILE_DATABASE

// Updated with avatarIds
export const PROFILE_DATABASE = [
  {
    avatarId: 'char_01',
    name: "码字老姜",
    role: "技术/数据分析",
    mbti: "ISTP",
    hobby: "维修电子宠物",
    rule: "代码就是逻辑，逻辑就是生存",
    motto: "请不要在我的主机上放咖啡豆。"
  },
  {
    avatarId: 'char_02',
    name: "热搜小红",
    role: "媒体/公关宣传",
    mbti: "ENFP",
    hobby: "废土网红直播",
    rule: "只要我还在笑，世界就没完蛋",
    motto: "老板，今天有人给你差评了吗？"
  },
  {
    avatarId: 'char_03',
    name: "表哥王",
    role: "行政/流程管理",
    mbti: "ESTJ",
    hobby: "给威胁信盖章",
    rule: "末日只是没空调的季度",
    motto: "你提交辞职信了吗？格式不对。"
  },
  {
    avatarId: 'char_04',
    name: "防弹秋裤",
    role: "后勤/安保",
    mbti: "ISFJ",
    hobby: "囤积罐头标签",
    rule: "我不离开公司半步",
    motto: "穿上我的防弹秋裤，我就能守住全世界。"
  },
  {
    avatarId: 'char_05',
    name: "心灵鸡汤",
    role: "杂项/润滑剂",
    mbti: "INFP",
    hobby: "给僵尸画像",
    rule: "我们都是尘埃",
    motto: "KPI能治愈世界吗？没关系，明天又是新的一天。"
  },
  {
    avatarId: 'char_06',
    name: "提成张",
    role: "资源/交易",
    mbti: "ENTP",
    hobby: "高风险物物交换",
    rule: "忠诚不值钱",
    motto: "老板，我搞到了一批黑市咖啡豆，提成50%？"
  },
  {
    avatarId: 'char_07',
    name: "蹦迪莉",
    role: "企划/愿景",
    mbti: "ESFP",
    hobby: "末日迪斯科",
    rule: "人生苦短，不如跳舞",
    motto: "工作效率？不如跳一支舞来得有效！"
  },
  {
    avatarId: 'char_08',
    name: "实验汪",
    role: "研发/创新",
    mbti: "INTJ",
    hobby: "咖啡因提取实验",
    rule: "情感是效率的敌人",
    motto: "我的废液请不要当成咖啡喝掉。"
  }
];

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'emp_001',
    name: '码字老姜',
    type: EmployeeType.GENIUS, // Mapped from role
    avatarId: 'char_01',
    ability: 8,
    morale: 80,
    salary: 25,
    idleness: 5,
    isFounder: true,
    profile: {
        mbti: "ISTP",
        hobby: "维修电子宠物",
        rule: "代码就是逻辑，逻辑就是生存",
        motto: "请不要在我的主机上放咖啡豆。"
    }
  },
  {
    id: 'emp_002',
    name: '热搜小红',
    type: EmployeeType.WORKER, // Mapped from role
    avatarId: 'char_02',
    ability: 5,
    morale: 90,
    salary: 15,
    idleness: 10,
    isFounder: false,
    profile: {
        mbti: "ENFP",
        hobby: "废土网红直播",
        rule: "只要我还在笑，世界就没完蛋",
        motto: "老板，今天有人给你差评了吗？"
    }
  }
];

export const KPI_MILESTONES = [
    { kpi: 100, title: "行业黑马", content: "一家名为'废土摸鱼'的小作坊近日KPI异常飙升，引起了鬣狗帮的注意。" },
    { kpi: 300, title: "区域垄断", content: "你们的业务已经覆盖了三个街区。有人传言你们在用咖啡豆控制员工思想。" },
    { kpi: 500, title: "上市传闻", content: "废土证券交易所（其实就是个废弃赌场）传出消息，你们即将IPO。" },
    { kpi: 1000, title: "商业帝国", content: "你们的KPI总量已经超过了旧时代的一家中型企业。你是神吗？" },
];

// --- Codex Definitions ---
export interface CodexEntryDefinition {
  id: string;
  name: string;
  description: string;
  matchType?: EmployeeType; 
  matchAvatarId?: string; // New: direct match
  placeholderImg: string; 
}

export const CODEX_ENTRIES: CodexEntryDefinition[] = [
  {
    id: 'char_01',
    name: '码字老姜',
    description: '技术/数据分析。代码就是逻辑，逻辑就是生存。',
    matchAvatarId: 'char_01',
    placeholderImg: '/images/char_01.png'
  },
  {
    id: 'char_02',
    name: '热搜小红',
    description: '媒体/公关宣传。只要我还在笑，世界就没完蛋。',
    matchAvatarId: 'char_02',
    placeholderImg: '/images/char_02.png'
  },
  {
    id: 'char_03',
    name: '表哥王',
    description: '行政/流程管理。末日只是没空调的季度。',
    matchAvatarId: 'char_03',
    placeholderImg: '/images/char_03.png'
  },
  {
    id: 'char_04',
    name: '防弹秋裤',
    description: '后勤/安保。我不离开公司半步。',
    matchAvatarId: 'char_04',
    placeholderImg: '/images/char_04.png'
  },
  {
    id: 'char_05',
    name: '心灵鸡汤',
    description: '杂项/润滑剂。我们都是尘埃。',
    matchAvatarId: 'char_05',
    placeholderImg: '/images/char_05.png'
  },
  {
    id: 'char_06',
    name: '提成张',
    description: '资源/交易。忠诚不值钱。',
    matchAvatarId: 'char_06',
    placeholderImg: '/images/char_06.png'
  },
  {
    id: 'char_07',
    name: '蹦迪莉',
    description: '企划/愿景。人生苦短，不如跳舞。',
    matchAvatarId: 'char_07',
    placeholderImg: '/images/char_07.png'
  },
  {
    id: 'char_08',
    name: '实验汪',
    description: '研发/创新。情感是效率的敌人。',
    matchAvatarId: 'char_08',
    placeholderImg: '/images/char_08.png'
  },
];
