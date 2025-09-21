import { NextResponse } from 'next/server';
import { todoService } from '@/lib/todoService';

// GET /api/stats - Get todo statistics
export async function GET() {
  try {
    const stats = todoService.getStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error('GET /api/stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}