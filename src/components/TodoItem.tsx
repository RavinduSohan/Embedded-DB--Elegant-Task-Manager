import { Todo, CATEGORY_EMOJIS, PRIORITY_COLORS, DIFFICULTY_EMOJIS } from '@/types/todo';
import { motion } from 'framer-motion';
import { Check, Clock, Trash2, Edit3, Tag, Timer, Zap, Calendar } from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit: (todo: Todo) => void;
}

export function TodoItem({ todo, onToggle, onDelete, onEdit }: TodoItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  const isOverdue = todo.due_date && new Date(todo.due_date) < new Date() && !todo.completed;
  const categoryEmoji = CATEGORY_EMOJIS[todo.category];
  const difficultyEmoji = DIFFICULTY_EMOJIS[todo.difficulty];

  // Priority-based card styling
  const getPriorityColors = () => {
    if (todo.completed) return 'bg-gray-50 border-gray-200';
    
    switch (todo.priority) {
      case 'high': return 'bg-red-50 border-red-200 shadow-red-100/50';
      case 'medium': return 'bg-yellow-50 border-yellow-200 shadow-yellow-100/50';
      case 'low': return 'bg-green-50 border-green-200 shadow-green-100/50';
      default: return 'bg-white border-gray-200';
    }
  };

  const formatDueDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
    if (diffDays === 0) return 'Due today';
    if (diffDays === 1) return 'Due tomorrow';
    return `Due in ${diffDays} days`;
  };

  const formatEstimatedTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={clsx(
        'group relative p-3 rounded-lg border shadow-sm transition-all duration-200 ease-out',
        'hover:shadow-md hover:border-gray-300',
        'bg-white border-gray-200',
        todo.completed && 'opacity-70 bg-gray-50',
        isOverdue && '!border-red-300 !bg-red-50/50',
        // Priority-based left border accent
        todo.priority === 'high' && 'border-l-4 !border-l-red-500',
        todo.priority === 'medium' && 'border-l-4 !border-l-amber-500',
        todo.priority === 'low' && 'border-l-4 !border-l-emerald-500'
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >

      <div className="flex items-start gap-2">
        {/* Compact Checkbox */}
        <button
          onClick={() => onToggle(todo.id)}
          className={clsx(
            'mt-0.5 w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-200',
            'hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
            todo.completed
              ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
              : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
          )}
        >
          {todo.completed && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
            >
              <Check className="w-2.5 h-2.5" />
            </motion.div>
          )}
        </button>

        {/* Compact Main content */}
        <div className="flex-1 min-w-0">
          {/* Compact Header with title and category */}
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="text-sm shrink-0">{categoryEmoji}</span>
              <h3
                className={clsx(
                  'font-medium text-gray-900 break-words leading-tight text-sm',
                  todo.completed && 'line-through text-gray-500'
                )}
              >
                {todo.title}
              </h3>
            </div>
            
            {/* Compact Priority and difficulty badges */}
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-xs" title={`Difficulty: ${todo.difficulty}`}>
                {difficultyEmoji}
              </span>
              <div className={clsx(
                'px-1.5 py-0.5 rounded text-xs font-medium uppercase tracking-wider',
                todo.priority === 'high' && 'bg-red-100 text-red-700',
                todo.priority === 'medium' && 'bg-amber-100 text-amber-700',
                todo.priority === 'low' && 'bg-emerald-100 text-emerald-700'
              )}>
                {todo.priority[0].toUpperCase()}
              </div>
            </div>
          </div>

          {/* Compact Description */}
          {todo.description && (
            <p className={clsx(
              'text-gray-700 text-xs mb-2 leading-relaxed line-clamp-2',
              todo.completed && 'text-gray-500'
            )}>
              {todo.description}
            </p>
          )}

          {/* Compact Tags */}
          {todo.tags && todo.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {todo.tags.slice(0, 3).map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-blue-100 text-blue-800 text-xs rounded"
                >
                  {tag}
                </span>
              ))}
              {todo.tags.length > 3 && (
                <span className="text-xs text-gray-500">+{todo.tags.length - 3}</span>
              )}
            </div>
          )}

          {/* Compact Metadata row */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
            {/* Estimated time */}
            {todo.estimated_minutes && (
              <div className="flex items-center gap-1">
                <Timer className="w-3 h-3" />
                <span>{formatEstimatedTime(todo.estimated_minutes)}</span>
              </div>
            )}

            {/* Due date */}
            {todo.due_date && (
              <div className={clsx(
                'flex items-center gap-1',
                isOverdue && 'text-red-600 font-medium'
              )}>
                <Calendar className="w-3 h-3" />
                <span>{formatDueDate(todo.due_date)}</span>
              </div>
            )}

            {/* Category label */}
            <div className="flex items-center gap-1">
              <span className="capitalize text-gray-500">{todo.category}</span>
            </div>
          </div>
        </div>

        {/* Compact Action buttons */}
        <div className={clsx(
          'flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200',
          isHovered && 'opacity-100'
        )}>
          <button
            onClick={() => onEdit(todo)}
            className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors duration-200"
            title="Edit todo"
          >
            <Edit3 className="w-3 h-3" />
          </button>
          <button
            onClick={() => onDelete(todo.id)}
            className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors duration-200"
            title="Delete todo"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Overdue warning */}
      {isOverdue && (
        <div className="absolute -top-1 -right-1">
          <div className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium shadow-lg animate-pulse">
            ⚠️ Overdue
          </div>
        </div>
      )}
    </motion.div>
  );
}