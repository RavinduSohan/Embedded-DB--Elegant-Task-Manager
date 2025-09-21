import db from './database';
import { Todo, CreateTodoInput, UpdateTodoInput, TodoFilters } from '@/types/todo';

class TodoService {
  private isInitialized = false;
  private getAllStmt: any;
  private getByIdStmt: any;
  private createStmt: any;
  private updateStmt: any;
  private deleteStmt: any;
  private toggleStmt: any;

  // Ensure database is initialized (only once)
  private ensureDbInitialized() {
    if (this.isInitialized) return;
    
    try {
      // Test if table exists by running a simple query
      db.prepare('SELECT COUNT(*) FROM todos').get();
      
      // Initialize prepared statements after ensuring table exists
      this.initializePreparedStatements();
      this.isInitialized = true;
    } catch (error) {
      console.error('Database initialization error:', error);
      throw new Error('Failed to initialize database');
    }
  }

  private initializePreparedStatements() {
    // Prepared statements for better performance
    this.getAllStmt = db.prepare('SELECT * FROM todos ORDER BY created_at DESC');
    this.getByIdStmt = db.prepare('SELECT * FROM todos WHERE id = ?');
    this.createStmt = db.prepare(`
      INSERT INTO todos (title, description, priority, category, tags, estimated_minutes, difficulty, due_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    this.updateStmt = db.prepare(`
      UPDATE todos 
      SET title = COALESCE(?, title),
          description = COALESCE(?, description),
          completed = COALESCE(?, completed),
          priority = COALESCE(?, priority),
          category = COALESCE(?, category),
          tags = COALESCE(?, tags),
          estimated_minutes = COALESCE(?, estimated_minutes),
          difficulty = COALESCE(?, difficulty),
          due_date = COALESCE(?, due_date),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    this.deleteStmt = db.prepare('DELETE FROM todos WHERE id = ?');
    this.toggleStmt = db.prepare(`
      UPDATE todos 
      SET completed = NOT completed, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
  }

  getAllTodos(filters?: TodoFilters): Todo[] {
    this.ensureDbInitialized();
    
    let query = 'SELECT * FROM todos WHERE 1=1';
    const params: any[] = [];

    if (filters?.completed !== undefined) {
      query += ' AND completed = ?';
      params.push(filters.completed ? 1 : 0); // Convert boolean to integer for SQLite
    }

    if (filters?.priority) {
      query += ' AND priority = ?';
      params.push(filters.priority);
    }

    if (filters?.category) {
      query += ' AND category = ?';
      params.push(filters.category);
    }

    if (filters?.difficulty) {
      query += ' AND difficulty = ?';
      params.push(filters.difficulty);
    }

    if (filters?.search) {
      query += ' AND (title LIKE ? OR description LIKE ? OR tags LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC';

    const stmt = db.prepare(query);
    const rows = stmt.all(...params) as any[];
    
    // Parse tags JSON and ensure proper types
    return rows.map(row => ({
      ...row,
      tags: row.tags ? JSON.parse(row.tags) : [],
      completed: Boolean(row.completed)
    })) as Todo[];
  }

  getTodoById(id: number): Todo | undefined {
    this.ensureDbInitialized();
    const row = this.getByIdStmt.get(id) as any;
    if (!row) return undefined;
    
    return {
      ...row,
      tags: row.tags ? JSON.parse(row.tags) : [],
      completed: Boolean(row.completed)
    } as Todo;
  }

  createTodo(input: CreateTodoInput): Todo {
    this.ensureDbInitialized();
    
    const result = this.createStmt.run(
      input.title,
      input.description || null,
      input.priority || 'medium',
      input.category,
      JSON.stringify(input.tags || []),
      input.estimated_minutes || null,
      input.difficulty || 'medium',
      input.due_date || null
    );

    const newTodo = this.getTodoById(result.lastInsertRowid as number);
    if (!newTodo) {
      throw new Error('Failed to create todo');
    }

    return newTodo;
  }

  updateTodo(id: number, input: UpdateTodoInput): Todo | null {
    this.ensureDbInitialized();
    const result = this.updateStmt.run(
      input.title || null,
      input.description || null,
      input.completed !== undefined ? (input.completed ? 1 : 0) : null, // Convert boolean to integer
      input.priority || null,
      input.category || null,
      input.tags ? JSON.stringify(input.tags) : null,
      input.estimated_minutes || null,
      input.difficulty || null,
      input.due_date || null,
      id
    );

    if (result.changes === 0) {
      return null;
    }

    return this.getTodoById(id) || null;
  }

  deleteTodo(id: number): boolean {
    this.ensureDbInitialized();
    const result = this.deleteStmt.run(id);
    return result.changes > 0;
  }

  toggleTodoComplete(id: number): Todo | null {
    this.ensureDbInitialized();
    const result = this.toggleStmt.run(id);
    if (result.changes === 0) {
      return null;
    }

    return this.getTodoById(id) || null;
  }

  getStats() {
    this.ensureDbInitialized();
    
    const totalStmt = db.prepare('SELECT COUNT(*) as total FROM todos');
    const completedStmt = db.prepare('SELECT COUNT(*) as completed FROM todos WHERE completed = true');
    const pendingStmt = db.prepare('SELECT COUNT(*) as pending FROM todos WHERE completed = false');
    
    const total = (totalStmt.get() as any).total;
    const completed = (completedStmt.get() as any).completed;
    const pending = (pendingStmt.get() as any).pending;

    return { total, completed, pending };
  }
}

export const todoService = new TodoService();