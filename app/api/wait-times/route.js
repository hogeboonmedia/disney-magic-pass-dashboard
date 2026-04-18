import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const parkId = searchParams.get('parkId');

  if (!parkId) {
    return NextResponse.json({ error: 'parkId is required' }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://api.themeparks.wiki/v1/entity/${parkId}/live`,
      {
        headers: { 'Accept': 'application/json' },
        next: { revalidate: 60 }, // Cache for 60 seconds
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: `Upstream API returned ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (err) {
    console.error('Wait times fetch error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch wait times' },
      { status: 500 }
    );
  }
}
