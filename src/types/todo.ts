export type TodoCategory = 'work' | 'personal' | 'health' | 'learning' | 'shopping' | 'finance' | 'travel' | 'home' | 'other';
export type TodoDifficulty = 'easy' | 'medium' | 'hard';

export interface Todo {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category: TodoCategory;
  tags: string[];
  estimated_minutes?: number;
  difficulty: TodoDifficulty;
  due_date?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTodoInput {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  category: TodoCategory;
  tags?: string[];
  estimated_minutes?: number;
  difficulty?: TodoDifficulty;
  due_date?: string;
}

export interface UpdateTodoInput {
  title?: string;
  description?: string;
  completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
  category?: TodoCategory;
  tags?: string[];
  estimated_minutes?: number;
  difficulty?: TodoDifficulty;
  due_date?: string;
}

export interface TodoFilters {
  completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
  category?: TodoCategory;
  difficulty?: TodoDifficulty;
  search?: string;
}

// Category emoji mappings
export const CATEGORY_EMOJIS: Record<TodoCategory, string> = {
  work: '💼',
  personal: '🏠',
  health: '🏥',
  learning: '📚',
  shopping: '🛒',
  finance: '💰',
  travel: '✈️',
  home: '🏡',
  other: '📝'
};

// Priority color mappings
export const PRIORITY_COLORS = {
  low: 'bg-green-50 border-green-200 text-green-800',
  medium: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  high: 'bg-red-50 border-red-200 text-red-800'
};

// Difficulty emoji mappings
export const DIFFICULTY_EMOJIS: Record<TodoDifficulty, string> = {
  easy: '😊',
  medium: '🤔',
  hard: '😰'
};