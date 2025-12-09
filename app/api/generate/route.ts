import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();
  const { website } = body;

  if (!website) {
    return NextResponse.json(
      { error: 'Website URL is required' },
      { status: 400 }
    );
  }

  try {
    const response = await fetch('https://api.firecrawl.dev/v2/scrape', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer fc-cb2128a4c5a447cfaf449f9e698dd7ba`,
      },
      body: JSON.stringify({
        url: website,
        onlyMainContent: false,
        maxAge: 172800000,
        parsers: ['pdf'],
        formats: ['screenshot', 'branding', 'summary'],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error || 'Firecrawl request failed' },
        { status: response.status }
      );
    }

    // Firecrawl v2 wraps response in data property
    return NextResponse.json(data.data || data);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch from Firecrawl' },
      { status: 500 }
    );
  }
}
