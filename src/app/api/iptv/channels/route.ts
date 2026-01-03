import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const country = searchParams.get('country') || 'IT';
    const category = searchParams.get('category');

    // Carica canali IPTV reali da iptv-org API
    let url = `https://iptv-org.github.io/api/channels.json?countries=${country}`;
    
    if (category) {
      url += `&categories=${category}`;
    }

    const response = await fetch(url, { 
      next: { revalidate: 3600 } // Cache per 1 ora
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch channels');
    }

    const channels = await response.json();
    
    // Filtra canali con URL valido
    const validChannels = channels
      .filter((ch: any) => ch.url && ch.name)
      .map((ch: any) => ({
        id: ch.id,
        name: ch.name,
        url: ch.url,
        logo: ch.logo,
        category: ch.categories?.[0]
      }))
      .slice(0, 100);

    return NextResponse.json(validChannels);
  } catch (error) {
    console.error('IPTV API error:', error);
    return NextResponse.json({ error: 'Failed to fetch channels' }, { status: 500 });
  }
}
