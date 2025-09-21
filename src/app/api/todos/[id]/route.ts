import { NextRequest, NextResponse } from 'next/server';
import { todoService } from '@/lib/todoService';
import { UpdateTodoInput } from '@/types/todo';

// GET /api/todos/[id] - Get a specific todo by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid todo ID' },
        { status: 400 }
      );
    }

    const todo = todoService.getTodoById(id);
    
    if (!todo) {
      return NextResponse.json(
        { error: 'Todo not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(todo);
  } catch (error) {
    console.error('GET /api/todos/[id] error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch todo' },
      { status: 500 }
    );
  }
}

// PUT /api/todos/[id] - Update a specific todo
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid todo ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    
    // Validate priority if provided
    if (body.priority && !['low', 'medium', 'high'].includes(body.priority)) {
      return NextResponse.json(
        { error: 'Priority must be low, medium, or high' },
        { status: 400 }
      );
    }

    // Validate category if provided
    if (body.category && !['work', 'personal', 'health', 'learning', 'shopping', 'finance', 'travel', 'home', 'other'].includes(body.category)) {
      return NextResponse.json(
        { error: 'Category must be a valid category' },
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
    if (body.estimated_minutes !== undefined && (typeof body.estimated_minutes !== 'number' || body.estimated_minutes < 0)) {
      return NextResponse.json(
        { error: 'Estimated minutes must be a positive number' },
        { status: 400 }
      );
    }

    const input: UpdateTodoInput = {};
    
    if (body.title !== undefined) input.title = body.title.trim();
    if (body.description !== undefined) input.description = body.description?.trim();
    if (body.completed !== undefined) input.completed = Boolean(body.completed);
    if (body.priority !== undefined) input.priority = body.priority;
    if (body.category !== undefined) input.category = body.category;
    if (body.tags !== undefined) input.tags = Array.isArray(body.tags) ? body.tags : [];
    if (body.estimated_minutes !== undefined) input.estimated_minutes = body.estimated_minutes;
    if (body.difficulty !== undefined) input.difficulty = body.difficulty;
    if (body.due_date !== undefined) input.due_date = body.due_date;

    const updatedTodo = todoService.updateTodo(id, input);
    
    if (!updatedTodo) {
      return NextResponse.json(
        { error: 'Todo not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedTodo);
  } catch (error) {
    console.error('PUT /api/todos/[id] error:', error);
    return NextResponse.json(
      { error: 'Failed to update todo' },
      { status: 500 }
    );
  }
}

// DELETE /api/todos/[id] - Delete a specific todo
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid todo ID' },
        { status: 400 }
      );
    }

    const deleted = todoService.deleteTodo(id);
    
    if (!deleted) {
      return NextResponse.json(
        { error: 'Todo not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Todo deleted successfully' });
  } catch (error) {
    console.error('DELETE /api/todos/[id] error:', error);
    return NextResponse.json(
      { error: 'Failed to delete todo' },
      { status: 500 }
    );
  }
}