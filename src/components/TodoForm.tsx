import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Calendar, Tag, Timer, Zap, Hash } from 'lucide-react';
import { CreateTodoInput, UpdateTodoInput, Todo, TodoCategory, TodoDifficulty, CATEGORY_EMOJIS, DIFFICULTY_EMOJIS } from '@/types/todo';
import clsx from 'clsx';

interface TodoFormProps {
  onSubmit: (todo: CreateTodoInput | UpdateTodoInput) => Promise<void>;
  onCancel: () => void;
  editingTodo?: Todo;
  isOpen: boolean;
}

export function TodoForm({ onSubmit, onCancel, editingTodo, isOpen }: TodoFormProps) {
  const [title, setTitle] = useState(editingTodo?.title || '');
  const [description, setDescription] = useState(editingTodo?.description || '');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(editingTodo?.priority || 'medium');
  const [category, setCategory] = useState<TodoCategory>(editingTodo?.category || 'other');
  const [difficulty, setDifficulty] = useState<TodoDifficulty>(editingTodo?.difficulty || 'medium');
  const [estimatedMinutes, setEstimatedMinutes] = useState(editingTodo?.estimated_minutes?.toString() || '');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(editingTodo?.tags || []);
  const [dueDate, setDueDate] = useState(editingTodo?.due_date || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const todoData = {
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      category,
      difficulty,
      tags: tags.length > 0 ? tags : undefined,
      estimated_minutes: estimatedMinutes ? parseInt(estimatedMinutes) : undefined,
      due_date: dueDate || undefined,
    };

    await onSubmit(todoData);
    
    // Reset form if not editing
    if (!editingTodo) {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setCategory('other');
      setDifficulty('medium');
      setEstimatedMinutes('');
      setTags([]);
      setTagInput('');
      setDueDate('');
    }
  };

  const addTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleTagKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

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

  const priorityOptions = [
    { value: 'low', label: 'Low', color: 'text-green-600 bg-green-50 border-green-200' },
    { value: 'medium', label: 'Medium', color: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
    { value: 'high', label: 'High', color: 'text-red-600 bg-red-50 border-red-200' },
  ];

  const difficultyOptions: { value: TodoDifficulty; label: string; emoji: string }[] = [
    { value: 'easy', label: 'Easy', emoji: DIFFICULTY_EMOJIS.easy },
    { value: 'medium', label: 'Medium', emoji: DIFFICULTY_EMOJIS.medium },
    { value: 'hard', label: 'Hard', emoji: DIFFICULTY_EMOJIS.hard },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-3 z-50"
          onClick={onCancel}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4">
              {/* Compact Header */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-blue-600" />
                  {editingTodo ? 'Edit Task' : 'Create Task'}
                </h2>
                <button
                  onClick={onCancel}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Compact Title */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="What needs to be done?"
                    className="w-full px-3 py-2 text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder-gray-500"
                    required
                    autoFocus
                  />
                </div>

                {/* Compact Description */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add more details..."
                    rows={3}
                    className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none placeholder-gray-500"
                  />
                </div>

                {/* Category and Priority Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Category */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Category *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as TodoCategory)}
                      className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      required
                    >
                      {categoryOptions.map((option) => (
                        <option key={option.value} value={option.value} className="text-gray-900">
                          {option.emoji} {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Priority */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Priority
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {priorityOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setPriority(option.value as any)}
                          className={clsx(
                            'px-3 py-2.5 text-sm font-medium rounded-xl border-2 transition-all',
                            priority === option.value
                              ? option.color + ' border-current'
                              : 'text-gray-700 bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                          )}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Difficulty and Estimated Time Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Difficulty */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Difficulty
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {difficultyOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setDifficulty(option.value)}
                          className={clsx(
                            'px-3 py-2.5 text-sm font-medium rounded-xl border-2 transition-all',
                            'flex items-center justify-center gap-2',
                            difficulty === option.value
                              ? 'bg-blue-50 text-blue-700 border-blue-300'
                              : 'text-gray-700 bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                          )}
                        >
                          <span className="text-base">{option.emoji}</span>
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Estimated Time */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      <Timer className="w-4 h-4 inline mr-1" />
                      Estimated Time (minutes)
                    </label>
                    <input
                      type="number"
                      value={estimatedMinutes}
                      onChange={(e) => setEstimatedMinutes(e.target.value)}
                      placeholder="30"
                      min="5"
                      step="5"
                      className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder-gray-500"
                    />
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    <Tag className="w-4 h-4 inline mr-1" />
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-100 text-blue-800 text-sm rounded-full border border-blue-200"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="hover:bg-blue-200 rounded-full p-0.5 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={handleTagKeyPress}
                      placeholder="Add a tag..."
                      className="flex-1 px-4 py-2.5 text-gray-900 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder-gray-500"
                    />
                    <button
                      type="button"
                      onClick={addTag}
                      disabled={!tagInput.trim()}
                      className="px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Due Date */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Due Date
                  </label>
                  <input
                    type="datetime-local"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 bg-white rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!title.trim()}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                  >
                    {editingTodo ? 'Update Task' : 'Create Task'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}