import { NextResponse } from 'next/server';
import { getInsforgeClient, GeneratedPost } from '@/lib/insforge';

export async function GET() {
  try {
    const insforge = getInsforgeClient();
    
    const { data, error } = await insforge.database
      .from('generated_posts')
      .select()
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch history' },
        { status: 500 }
      );
    }

    return NextResponse.json({ posts: data as GeneratedPost[] });
  } catch (error) {
    console.error('History API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
