import { NextResponse } from 'next/server';

const PARK_IDS = [
  '75ea578a-adc8-4116-a54d-dccb60765ef9', // Magic Kingdom
  '47f90d2c-e191-4239-a466-5892ef59a88b', // EPCOT
  '288747d1-8b4f-4a64-867e-ea7c9b27bad8', // Hollywood Studios
  '1c84a229-8862-4648-9c71-378ddd2c7693', // Animal Kingdom
];

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const parkId = searchParams.get('parkId');

  try {
    if (parkId) {
      // Fetch single park info + schedule
      const [entityRes, scheduleRes] = await Promise.all([
        fetch(`https://api.themeparks.wiki/v1/entity/${parkId}`, { next: { revalidate: 300 } }),
        fetch(`https://api.themeparks.wiki/v1/entity/${parkId}/schedule`, { next: { revalidate: 300 } }),
      ]);

      const entity = await entityRes.json();
      const schedule = await scheduleRes.json();

      return NextResponse.json({ park: entity, schedule: schedule.schedule || [] });
    }

    // Fetch all parks
    const results = await Promise.all(
      PARK_IDS.map(async (id) => {
        const res = await fetch(`https://api.themeparks.wiki/v1/entity/${id}`, { next: { revalidate: 300 } });
        return res.json();
      })
    );

    return NextResponse.json({ parks: results });
  } catch (err) {
    console.error('Parks fetch error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch park data' },
      { status: 500 }
    );
  }
}
