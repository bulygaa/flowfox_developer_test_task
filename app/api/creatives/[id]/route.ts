import { NextRequest, NextResponse } from 'next/server';
import { getCreative, deleteCreative } from '@/lib/supabase-db';
import { ApiResponse } from '@/lib/types';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const creative = await getCreative(id);

    if (!creative) {
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: 'Creative not found',
      }, { status: 404 });
    }

    await deleteCreative(id);

    return NextResponse.json<ApiResponse<{ success: boolean }>>({
      success: true,
      data: { success: true },
    });
  } catch (error) {
    console.error('Error deleting creative:', error)
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete creative',
    }, { status: 500 });
  }
}

