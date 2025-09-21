import { NextRequest, NextResponse } from 'next/server';
import { todoService } from '@/lib/todoService';
import { CreateTodoInput, TodoFilters, TodoCategory, TodoDifficulty } from '@/types/todo';

// GET /api/todos - Get all todos with optional filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const filters: TodoFilters = {};
    
    // Parse query parameters
    const completed = searchParams.get('completed');
    if (completed !== null) {
      filters.completed = completed === 'true';
    }
    
    const priority = searchParams.get('priority');
    if (priority && ['low', 'medium', 'high'].includes(priority)) {
      filters.priority = priority as 'low' | 'medium' | 'high';
    }

    const category = searchParams.get('category');
    if (category && ['work', 'personal', 'health', 'learning', 'shopping', 'finance', 'travel', 'home', 'other'].includes(category)) {
      filters.category = category as TodoCategory;
    }

    const difficulty = searchParams.get('difficulty');
    if (difficulty && ['easy', 'medium', 'hard'].includes(difficulty)) {
      filters.difficulty = difficulty as TodoDifficulty;
    }
    
    const search = searchParams.get('search');
    if (search) {
      filters.search = search;
    }

    const todos = todoService.getAllTodos(filters);
    return NextResponse.json(todos);
  } catch (error) {
    console.error('GET /api/todos error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch todos' },
      { status: 500 }
    );
  }
}

// POST /api/todos - Create a new todo
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.title || typeof body.title !== 'string') {
      return NextResponse.json(
        { error: 'Title is required and must be a string' },
        { status: 400 }
      );
    }

    if (!body.category || !['work', 'personal', 'health', 'learning', 'shopping', 'finance', 'travel', 'home', 'other'].includes(body.category)) {
      return NextResponse.json(
        { error: 'Category is required and must be a valid category' },
        { status: 400 }
      );
    }

    // Validate priority if provided
    if (body.priority && !['low', 'medium', 'high'].includes(body.priority)) {
      return NextResponse.json(
        { error: 'Priority must be low, medium, or high' },
        { status: 400 }
      );
    }

    // Validate difficulty if provided
    if (body.difficulty && !['easy', 'medium', 'hard'].includes(body.difficulty)) {
      return NextResponse.json(
        { error: 'Difficulty must be easy, medium, or hard' },
        { status: 400 }
      );
    }

    // Validate estimated_minutes if provided
    if (body.estimated_minutes && (typeof body.estimated_minutes !== 'number' || body.estimated_minutes < 0)) {
      return NextResponse.json(
        { error: 'Estimated minutes must be a positive number' },
        { status: 400 }
      );
    }

    const input: CreateTodoInput = {
      title: body.title.trim(),
      description: body.description?.trim(),
      priority: body.priority || 'medium',
      category: body.category,
      tags: Array.isArray(body.tags) ? body.tags : [],
      estimated_minutes: body.estimated_minutes,
      difficulty: body.difficulty || 'medium',
      due_date: body.due_date,
    };

    const newTodo = todoService.createTodo(input);
    return NextResponse.json(newTodo, { status: 201 });
  } catch (error) {
    console.error('POST /api/todos error:', error);
    return NextResponse.json(
      { error: 'Failed to create todo' },
      { status: 500 }
    );
  }
}