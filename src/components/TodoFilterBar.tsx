import { motion } from 'framer-motion';
import { Search, Filter, X } from 'lucide-react';
import { TodoFilters, TodoCategory, TodoDifficulty, CATEGORY_EMOJIS, DIFFICULTY_EMOJIS } from '@/types/todo';
import clsx from 'clsx';
import { useState, useEffect } from 'react';

interface TodoFiltersProps {
  filters: TodoFilters;
  onFiltersChange: (filters: TodoFilters) => void;
  totalCount: number;
  completedCount: number;
}

export function TodoFilterBar({ filters, onFiltersChange, totalCount, completedCount }: TodoFiltersProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const clearFilters = () => {
    onFiltersChange({});
  };

  const hasActiveFilters = filters.completed !== undefined || filters.priority || filters.category || filters.difficulty || filters.search;

  const categoryOptions: { value: TodoCategory; label: string; emoji: string }[] = [
    { value: 'work', label: 'Work', emoji: CATEGORY_EMOJIS.work },
    { value: 'personal', label: 'Personal', emoji: CATEGORY_EMOJIS.personal },
    { value: 'health', label: 'Health', emoji: CATEGORY_EMOJIS.health },
    { value: 'learning', label: 'Learning', emoji: CATEGORY_EMOJIS.learning },
    { value: 'shopping', label: 'Shopping', emoji: CATEGORY_EMOJIS.shopping },
    { value: 'finance', label: 'Finance', emoji: CATEGORY_EMOJIS.finance },
    { value: 'travel', label: 'Travel', emoji: CATEGORY_EMOJIS.travel },
    { value: 'home', label: 'Home', emoji: CATEGORY_EMOJIS.home },
    { value: 'other', label: 'Other', emoji: CATEGORY_EMOJIS.other },
  ];

  const difficultyOptions: { value: TodoDifficulty; label: string; emoji: string }[] = [
    { value: 'easy', label: 'Easy', emoji: DIFFICULTY_EMOJIS.easy },
    { value: 'medium', label: 'Medium', emoji: DIFFICULTY_EMOJIS.medium },
    { value: 'hard', label: 'Hard', emoji: DIFFICULTY_EMOJIS.hard },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg border shadow-sm p-3 space-y-3"
    >
      {/* Compact Search */}
      <div className="relative">
        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Search todos..."
          value={filters.search || ''}
          onChange={(e) => onFiltersChange({ ...filters, search: e.target.value || undefined })}
          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          suppressHydrationWarning={true}
          key={isClient ? 'client' : 'server'}
        />
      </div>

      {/* Compact Filter Options */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-xs font-medium text-gray-700">Filters:</span>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="ml-auto flex items-center gap-1 px-2 py-1 text-xs text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
              suppressHydrationWarning={true}
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>

        {/* Compact Status */}
        <div>
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1 block">Status</span>
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => onFiltersChange({ ...filters, completed: undefined })}
              className={clsx(
                'px-3 py-1 text-xs font-medium rounded border transition-colors',
                filters.completed === undefined
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              )}
              suppressHydrationWarning={true}
            >
              All ({totalCount})
            </button>
            <button
              onClick={() => onFiltersChange({ ...filters, completed: false })}
              className={clsx(
                'px-3 py-1 text-xs font-medium rounded border transition-colors',
                filters.completed === false
                  ? 'bg-orange-50 text-orange-700 border-orange-200'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              )}
              suppressHydrationWarning={true}
            >
              Active ({totalCount - completedCount})
            </button>
            <button
              onClick={() => onFiltersChange({ ...filters, completed: true })}
              className={clsx(
                'px-3 py-1 text-xs font-medium rounded border transition-colors',
                filters.completed === true
                  ? 'bg-green-50 text-green-700 border-green-200'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              )}
              suppressHydrationWarning={true}
            >
              Completed ({completedCount})
            </button>
          </div>
        </div>

        {/* Compact Priority Filter */}
        <div>
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1 block">Priority</span>
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => onFiltersChange({ ...filters, priority: undefined })}
              className={clsx(
                'px-3 py-1 text-xs font-medium rounded border transition-colors',
                !filters.priority
                  ? 'bg-gray-100 text-gray-700 border-gray-300'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              )}
              suppressHydrationWarning={true}
            >
              All
            </button>
            <button
              onClick={() => onFiltersChange({ ...filters, priority: 'high' })}
              className={clsx(
                'px-3 py-1 text-xs font-medium rounded border transition-colors',
                filters.priority === 'high'
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              )}
              suppressHydrationWarning={true}
            >
              🔴 High
            </button>
            <button
              onClick={() => onFiltersChange({ ...filters, priority: 'medium' })}
              className={clsx(
                'px-4 py-2 text-sm font-medium rounded-lg border transition-colors',
                filters.priority === 'medium'
                  ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              )}
              suppressHydrationWarning={true}
            >
              🟡 Medium
            </button>
            <button
              onClick={() => onFiltersChange({ ...filters, priority: 'low' })}
              className={clsx(
                'px-4 py-2 text-sm font-medium rounded-lg border transition-colors',
                filters.priority === 'low'
                  ? 'bg-green-50 text-green-700 border-green-200'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              )}
              suppressHydrationWarning={true}
            >
              🟢 Low
            </button>
          </div>
        </div>

        {/* Category Filter */}
        <div>
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">Category</span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onFiltersChange({ ...filters, category: undefined })}
              className={clsx(
                'px-4 py-2 text-sm font-medium rounded-lg border transition-colors',
                !filters.category
                  ? 'bg-gray-100 text-gray-700 border-gray-300'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              )}
              suppressHydrationWarning={true}
            >
              All Categories
            </button>
            {categoryOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => onFiltersChange({ ...filters, category: option.value })}
                className={clsx(
                  'px-4 py-2 text-sm font-medium rounded-lg border transition-colors flex items-center gap-2',
                  filters.category === option.value
                    ? 'bg-purple-50 text-purple-700 border-purple-200'
                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                )}
                suppressHydrationWarning={true}
              >
                <span>{option.emoji}</span>
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty Filter */}
        <div>
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">Difficulty</span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onFiltersChange({ ...filters, difficulty: undefined })}
              className={clsx(
                'px-4 py-2 text-sm font-medium rounded-lg border transition-colors',
                !filters.difficulty
                  ? 'bg-gray-100 text-gray-700 border-gray-300'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              )}
              suppressHydrationWarning={true}
            >
              All Levels
            </button>
            {difficultyOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => onFiltersChange({ ...filters, difficulty: option.value })}
                className={clsx(
                  'px-4 py-2 text-sm font-medium rounded-lg border transition-colors flex items-center gap-2',
                  filters.difficulty === option.value
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                )}
                suppressHydrationWarning={true}
              >
                <span>{option.emoji}</span>
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}