import { NextRequest, NextResponse } from 'next/server';
import { renderMedia, selectComposition } from '@remotion/renderer';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const { title, description, scenes } = await request.json();

    if (!title) {
      return NextResponse.json({ error: 'Title required' }, { status: 400 });
    }

    // Percorso al file Remotion composition
    const compositionPath = path.join(process.cwd(), 'src/remotion/compositions/StoryComposition.tsx');
    
    // Seleziona la composizione
    const composition = await selectComposition({
      serveUrl: 'http://localhost:3000',
      id: 'StoryComposition',
      inputProps: {
        title,
        description,
        scenes: scenes || []
      }
    });

    if (!composition) {
      throw new Error('Composition not found');
    }

    // Genera il video
    const videoPath = path.join(process.cwd(), 'public/videos', `${Date.now()}.mp4`);
    
    await renderMedia({
      composition,
      serveUrl: 'http://localhost:3000',
      codec: 'h264',
      crf: 18,
      outputLocation: videoPath,
    });

    return NextResponse.json({
      success: true,
      videoUrl: `/videos/${path.basename(videoPath)}`,
      title,
      duration: composition.durationInFrames / composition.fps
    });
  } catch (error) {
    console.error('Remotion rendering error:', error);
    return NextResponse.json({ 
      error: 'Video rendering failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
