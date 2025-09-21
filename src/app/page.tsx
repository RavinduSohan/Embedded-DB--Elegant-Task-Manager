'use client';

import { useState, useEffect } from 'react';
import { Todo, CreateTodoInput, UpdateTodoInput, TodoFilters } from '@/types/todo';
import { TodoList } from '@/components/TodoList';
import { TodoForm } from '@/components/TodoForm';
import { TodoFilterBar } from '@/components/TodoFilterBar';
import { StatsCard } from '@/components/StatsCard';
import { ZenOrbs } from '@/components/ZenOrbs';
import { ZenGarden } from '@/components/ZenGarden';
import { PointGame } from '@/components/PointGame';
import { Plus } from 'lucide-react';

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });
  const [filters, setFilters] = useState<TodoFilters>({});
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [zenMode, setZenMode] = useState<'orbs' | 'garden' | 'game'>('orbs');

  // Fetch todos
  const fetchTodos = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.completed !== undefined) params.set('completed', filters.completed.toString());
      if (filters.priority) params.set('priority', filters.priority);
      if (filters.search) params.set('search', filters.search);

      const response = await fetch(`/api/todos?${params}`);
      if (response.ok) {
        const data = await response.json();
        setTodos(data);
      }
    } catch (error) {
      console.error('Failed to fetch todos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  useEffect(() => {
    fetchTodos();
    fetchStats();
  }, [filters]);

  // Create todo
  const handleCreateTodo = async (input: CreateTodoInput) => {
    try {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });

      if (response.ok) {
        fetchTodos();
        fetchStats();
        setIsFormOpen(false);
      }
    } catch (error) {
      console.error('Failed to create todo:', error);
    }
  };

  // Update todo
  const handleUpdateTodo = async (input: UpdateTodoInput) => {
    if (!editingTodo) return;

    try {
      const response = await fetch(`/api/todos/${editingTodo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });

      if (response.ok) {
        fetchTodos();
        fetchStats();
        setEditingTodo(undefined);
        setIsFormOpen(false);
      }
    } catch (error) {
      console.error('Failed to update todo:', error);
    }
  };

  // Toggle todo completion
  const handleToggleTodo = async (id: number) => {
    try {
      const response = await fetch(`/api/todos/${id}/toggle`, {
        method: 'POST',
      });

      if (response.ok) {
        fetchTodos();
        fetchStats();
      }
    } catch (error) {
      console.error('Failed to toggle todo:', error);
    }
  };

  // Delete todo
  const handleDeleteTodo = async (id: number) => {
    if (!confirm('Are you sure you want to delete this todo?')) return;

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchTodos();
        fetchStats();
      }
    } catch (error) {
      console.error('Failed to delete todo:', error);
    }
  };

  // Edit todo
  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
    setIsFormOpen(true);
  };

  // Cancel form
  const handleCancelForm = () => {
    setIsFormOpen(false);
    setEditingTodo(undefined);
  };

  // Handle form submission (unified for create/update)
  const handleFormSubmit = async (input: CreateTodoInput | UpdateTodoInput) => {
    if (editingTodo) {
      await handleUpdateTodo(input as UpdateTodoInput);
    } else {
      await handleCreateTodo(input as CreateTodoInput);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Premium background with animated elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-900"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(212,175,55,0.1)_0%,transparent_50%)] animate-pulse"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(212,175,55,0.05)_0%,transparent_50%)] animate-pulse" style={{animationDelay: '1s'}}></div>

      <div className="relative z-10 container mx-auto px-4 py-6 max-w-6xl">
        {/* Compact Header */}
        <div className="text-center mb-6">
          <div className="relative inline-block">
            <h1 className="font-luxury text-4xl font-bold mb-2 text-gradient-gold">
              Luxe Tasks
            </h1>
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full animate-pulse"></div>
          </div>
          <p className="text-sm text-gray-300 font-light tracking-wide max-w-lg mx-auto">
            Experience task management redefined with 
            <span className="text-gradient-gold font-medium"> premium elegance</span>
          </p>
          <div className="mt-3 w-16 h-px bg-gradient-to-r from-transparent via-yellow-400 to-transparent mx-auto"></div>
        </div>

        {/* Zen Components - Calming Animation */}
        <div className="mb-6 space-y-2">
          {/* Toggle for zen modes */}
          <div className="flex justify-center">
            <div className="inline-flex bg-gray-900/50 rounded-lg p-1 border border-gray-700/30">
              <button
                onClick={() => setZenMode('orbs')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                  zenMode === 'orbs' 
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-400/30' 
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                Floating Orbs
              </button>
              <button
                onClick={() => setZenMode('garden')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                  zenMode === 'garden' 
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30' 
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                Zen Garden
              </button>
              <button
                onClick={() => setZenMode('game')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                  zenMode === 'game' 
                    ? 'bg-green-500/20 text-green-300 border border-green-400/30' 
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                Point Game
              </button>
            </div>
          </div>
          
          {/* Zen component */}
          {zenMode === 'orbs' && <ZenOrbs />}
          {zenMode === 'garden' && <ZenGarden />}
          {zenMode === 'game' && <PointGame />}
        </div>

        {/* Horizontal Layout: Stats and Filter Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          {/* Compact Stats Card */}
          <div className="card-luxury rounded-xl p-4">
            <StatsCard
              total={stats.total}
              completed={stats.completed}
              pending={stats.pending}
            />
          </div>

          {/* Compact Filter Bar */}
          <div className="card-luxury rounded-xl p-3">
            <TodoFilterBar
              filters={filters}
              onFiltersChange={setFilters}
              totalCount={stats.total}
              completedCount={stats.completed}
            />
          </div>
        </div>

        {/* Compact Add Todo Button */}
        <div className="mb-4">
          <button
            onClick={() => setIsFormOpen(true)}
            className="w-full btn-luxury text-black font-semibold py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm relative overflow-hidden group"
            suppressHydrationWarning={true}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
            <span className="relative z-10">Create New Task</span>
            <div className="absolute right-3 w-1 h-1 bg-black rounded-full opacity-50 group-hover:opacity-100 transition-opacity"></div>
          </button>
        </div>

        {/* Compact Todo List */}
        <div className="card-luxury rounded-xl p-4">
          <TodoList
            todos={todos}
            onToggle={handleToggleTodo}
            onDelete={handleDeleteTodo}
            onEdit={handleEditTodo}
            isLoading={isLoading}
          />
        </div>

        {/* Premium Todo Form Modal */}
        <TodoForm
          isOpen={isFormOpen}
          onSubmit={handleFormSubmit}
          onCancel={handleCancelForm}
          editingTodo={editingTodo}
        />
      </div>
      
      {/* Premium footer accent */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-yellow-400 to-transparent opacity-30"></div>
    </div>
  );
}