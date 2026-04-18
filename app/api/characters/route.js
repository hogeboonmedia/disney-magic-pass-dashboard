import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const parkId = searchParams.get('parkId');

  if (!parkId) {
    return NextResponse.json({ error: 'parkId is required' }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://api.themeparks.wiki/v1/entity/${parkId}/children`,
      {
        headers: { 'Accept': 'application/json' },
        next: { revalidate: 300 },
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: `Upstream API returned ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Filter to character meet & greet type entities
    const characters = (data.children || []).filter(
      (child) => child.entityType === 'CHARACTER' || child.entityType === 'SHOW'
    );

    return NextResponse.json({ characters });
  } catch (err) {
    console.error('Characters fetch error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch character data' },
      { status: 500 }
    );
  }
}
