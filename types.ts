
export interface UserInfo {
  name: string;
  gender: 'male' | 'female';
  birthDate: string;
  birthTime: string;
}

export interface QuizScores {
  analytical: number;
  creative: number;
  emotional: number;
  leadership: number;
  practical: number;
  [key: string]: number; // Allow dynamic access
}

export interface MetaphysicsData {
  xiaoLiuRen: string;
  bagua: string;
  ziWeiInsight: string;
  element: string;
}

export interface ActionStep {
  day: string;
  task: string;
  purpose: string;
}

export interface FengShuiAdjustment {
  area: string;
  recommendation: string;
  benefit: string;
  element: string; // The primary element for this area (Wood, Fire, etc.)
  colors: string[]; // Auspicious colors
  suggestedObjects: string[]; // Specific objects for placement
}

export interface IChingReading {
  hexagramName: string;
  lines: ('yin' | 'yang')[];
  lineCommentary: string[]; // Detailed significance of each of the 6 lines
  judgment: string;
  talentAdvice: string;
}

export interface StarDetail {
  name: string;
  essence: string;
  positiveTraits: string;
  challengingAspects: string;
}

export interface ZiWeiAnalysis {
  destinyPalace: string;
  majorStarDetails: StarDetail[]; // Expanded details for each star
  careerImpact: string;
  personalLifeImpact: string;
}

export interface TalentReport {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  passionDiscovery: string;
  careerPath: string;
  metaphysicalDetail: {
    ziWei: ZiWeiAnalysis;
    xiaoLiuRen: string;
    zhouYi: string;
  };
  modernAnalysis: string;
  scores: QuizScores;
  actionPlan: ActionStep[];
  fengShuiAdvice: FengShuiAdjustment[];
  iChing: IChingReading;
}
