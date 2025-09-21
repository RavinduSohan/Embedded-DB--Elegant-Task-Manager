import { NextRequest, NextResponse } from 'next/server';
import { todoService } from '@/lib/todoService';

// POST /api/todos/[id]/toggle - Toggle todo completion status
export async function POST(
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

    const updatedTodo = todoService.toggleTodoComplete(id);
    
    if (!updatedTodo) {
      return NextResponse.json(
        { error: 'Todo not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedTodo);
  } catch (error) {
    console.error('POST /api/todos/[id]/toggle error:', error);
    return NextResponse.json(
      { error: 'Failed to toggle todo completion' },
      { status: 500 }
    );
  }
}