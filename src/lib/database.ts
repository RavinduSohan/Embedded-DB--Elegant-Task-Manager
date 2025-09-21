import Database from 'better-sqlite3';
import path from 'path';

// Database path - will be created in the project root
const DB_PATH = path.join(process.cwd(), 'todos.db');

// Initialize database
let db: Database.Database;

try {
  db = new Database(DB_PATH);
  
  // Enable foreign keys
  db.pragma('foreign_keys = ON');

  // Create todos table with new fields
  db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      completed BOOLEAN DEFAULT FALSE,
      priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
      category TEXT DEFAULT 'other' CHECK (category IN ('work', 'personal', 'health', 'learning', 'shopping', 'finance', 'travel', 'home', 'other')),
      tags TEXT DEFAULT '[]',
      estimated_minutes INTEGER,
      difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
      due_date TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Add new columns to existing tables (for migration)
  try {
    db.exec('ALTER TABLE todos ADD COLUMN category TEXT DEFAULT "other"');
  } catch (e) { /* Column already exists */ }
  
  try {
    db.exec('ALTER TABLE todos ADD COLUMN tags TEXT DEFAULT "[]"');
  } catch (e) { /* Column already exists */ }
  
  try {
    db.exec('ALTER TABLE todos ADD COLUMN estimated_minutes INTEGER');
  } catch (e) { /* Column already exists */ }
  
  try {
    db.exec('ALTER TABLE todos ADD COLUMN difficulty TEXT DEFAULT "medium"');
  } catch (e) { /* Column already exists */ }

  // Create indexes for better performance
  db.exec('CREATE INDEX IF NOT EXISTS idx_todos_completed ON todos(completed)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_todos_priority ON todos(priority)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_todos_category ON todos(category)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_todos_difficulty ON todos(difficulty)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_todos_due_date ON todos(due_date)');

  console.log('Database initialized successfully');
} catch (error) {
  console.error('Database initialization failed:', error);
  throw error;
}

// Export database instance
export default db;