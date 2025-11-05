import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { ApiResponse } from '@/lib/types';

export async function GET() {
  try {
    const supabase = createServerClient();

    // Test connection by querying Campaign table
    const { data, error } = await supabase
      .from('Campaign')
      .select('*')
      .limit(5);

    if (error) {
      // Check if it's a "table not found" error
      if (error.code === 'PGRST116' || error.message.includes('schema cache')) {
        return NextResponse.json<ApiResponse<{ 
          connected: boolean; 
          message: string;
          instruction: string;
        }>>({
          success: true,
          data: {
            connected: true,
            message: 'Supabase connection works, but tables need to be created',
            instruction: 'Run the SQL script from supabase-migration.sql in Supabase Dashboard → SQL Editor',
          },
        });
      }
      
      return NextResponse.json<ApiResponse<never>>({
        success: false,
        error: `Supabase connection error: ${error.message} (Code: ${error.code})`,
      }, { status: 500 });
    }

    return NextResponse.json<ApiResponse<{ 
      connected: boolean; 
      campaigns: typeof data;
      message: string;
    }>>({
      success: true,
      data: {
        connected: true,
        campaigns: data || [],
        message: 'Successfully connected to Supabase!',
      },
    });
  } catch (error) {
    console.error('Supabase connection test error:', error)
    return NextResponse.json<ApiResponse<never>>({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to connect to Supabase',
    }, { status: 500 });
  }
}

