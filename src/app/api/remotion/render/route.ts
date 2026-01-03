import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { title, description } = await request.json();

    if (!title) {
      return NextResponse.json({ error: 'Title required' }, { status: 400 });
    }

    // TODO: Integrare Remotion per rendering video reale
    // Per ora ritorniamo un mock
    return NextResponse.json({
      success: true,
      videoUrl: `https://example.com/videos/${Date.now()}.mp4`,
      title,
      message: 'Video rendering in progress - Remotion integration pending'
    });
  } catch (error) {
    return NextResponse.json({ error: 'Rendering failed' }, { status: 500 });
  }
}
