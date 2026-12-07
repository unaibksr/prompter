export type CategoryColor =
  | 'sky'
  | 'violet'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'indigo'
  | 'teal'
  | 'orange';

export interface Category {
  id: string;
  name: string;
  color: CategoryColor;
  isDefault?: boolean;
}

export interface PromptItem {
  id: string;
  title: string;
  content: string;
  categoryId: string;
  tags: string[];
  isPinned: boolean;
  copyCount: number;
  createdAt: number;
  updatedAt: number;
}

export type SortOption = 'pinned' | 'most_used' | 'recent';

export type ThemeMode = 'dark' | 'light';

export interface BackupPayload {
  version: number;
  exportedAt: number;
  app: 'PromptVault';
  categories: Category[];
  prompts: PromptItem[];
}
