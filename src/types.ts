export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  pages: string[];
  currentPage: number;
}

export interface Quote {
  quote: string;
  author: string;
  category: string;
}

export interface FocusSession {
  active: boolean;
  durationMinutes: number;
  timeLeftSeconds: number;
  mode: 'Standard' | 'Reading' | 'Grayscale' | 'Hardcore';
  selectedTask?: VerificationTask;
}

export interface VerificationTask {
  id: string;
  name: string;
  category: 'Physical' | 'Mindful' | 'Cognitive';
  action: string;
  icon: string;
  baseRequirement: string;
}

export interface UserStats {
  xp: number;
  level: number;
  totalFocusCount: number;
  verifiedUnlockCount: number;
  bypassCount: number;
  activeStreakCount: number;
  maxStreakCount: number;
  focusMinutesTotal: number;
  treesPlanted: number;
  co2SavedKg: number;
}

export interface UserChallenge {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  xpReward: number;
  completed: boolean;
}

export interface GeneratedWallpaper {
  id: string;
  prompt: string;
  imageUrl: string;
  createdAt: string;
}

export interface QuoteReflection {
  id: string;
  quoteText: string;
  author: string;
  reflectionText: string;
  createdAt: string;
}
