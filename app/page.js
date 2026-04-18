'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import ChatPanel from './components/ChatPanel';

const PARKS = [
  { id: '75ea578a-adc8-4116-a54d-dccb60765ef9', name: 'Magic Kingdom', icon: '🏰', slug: 'mk' },
  { id: '47f90d2c-e191-4239-a466-5892ef59a88b', name: 'EPCOT', icon: '🌐', slug: 'epcot' },
  { id: '288747d1-8b4f-4a64-867e-ea7c9b27bad8', name: 'Hollywood Studios', icon: '🎬', slug: 'hs' },
  { id: '1c84a229-8862-4648-9c71-378ddd2c7693', name: 'Animal Kingdom', icon: '🌿', slug: 'ak' },
];

const TABS = ['Wait Times', 'Map', 'Tips', 'Itinerary', 'Characters'];

function WaitTimesTab({ parkId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/wait-times?parkId=${parkId}`);
      const json = await res.json();
      setData(json);
    } catch (e) {
      console.error('Failed to fetch wait times:', e);
    }
    setLoading(false);
  }, [parkId]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchData]);

  if (loading && !data) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="h-20 rounded-xl bg-white/5 animate-pulse" />
        ))}
      </div>
    );
  }

  if (!data?.liveData?.length) {
    return <p className="text-center text-white/50 py-12">No wait time data available.</p>;
  }

  const attractions = data.liveData
    .filter((e) => e.entityType === 'ATTRACTION')
    .sort((a, b) => {
      const aWait = a.queue?.STANDBY?.waitTime ?? Infinity;
      const bWait = b.queue?.STANDBY?.waitTime ?? Infinity;
      return aWait - bWait;
    });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
      {attractions.map((ride) => {
        const wait = ride.queue?.STANDBY?.waitTime;
        const status = ride.status;
        const isOpen = status === 'OPERATING';
        const badgeColor = !isOpen ? 'bg-gray-600' : wait == null ? 'bg-gray-600' : wait < 20 ? 'bg-green-500' : wait <= 45 ? 'bg-yellow-500' : 'bg-red-500';
        const waitLabel = !isOpen ? (status === 'REFURBISHMENT' ? 'Rehab' : 'Closed') : wait != null ? `${wait} min` : '--';

        return (
          <div key={ride.id} className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-3 hover:bg-white/10 transition-colors">
            <div className={`${badgeColor} text-white font-bold text-xs min-w-[52px] text-center py-1.5 rounded-lg`}>
              {waitLabel}
            </div>
            <span className="text-sm text-white/90 truncate">{ride.name}</span>
          </div>
        );
      })}
    </div>
  );
}

function PlaceholderTab({ name }) {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <p className="text-white/30 text-lg">{name}</p>
        <p className="text-white/20 text-sm mt-1">Coming soon in migration</p>
      </div>
    </div>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState(0);
  const [activePark, setActivePark] = useState(PARKS[0]);

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #1a0533 0%, #2d1052 50%, #150a35 100%)' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/10" style={{ background: 'rgba(21,10,53,0.85)', backdropFilter: 'blur(12px)' }}>
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">✨</span>
            <h1 className="text-xl font-bold" style={{ color: '#F4C430' }}>MagicPass</h1>
          </div>
          <span className="text-xs text-white/40">Disney Trip Planner</span>
        </div>
      </header>

      {/* Park Selector Pills */}
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {PARKS.map((park) => (
            <button
              key={park.id}
              onClick={() => setActivePark(park)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activePark.id === park.id
                  ? 'text-white shadow-lg'
                  : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white/80'
              }`}
              style={activePark.id === park.id ? { background: 'linear-gradient(135deg, rgba(244,196,48,0.3), rgba(244,196,48,0.15))', border: '1px solid rgba(244,196,48,0.4)' } : {}}
            >
              <span>{park.icon}</span>
              <span>{park.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex gap-1 border-b border-white/10">
          {TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`px-4 py-2.5 text-sm font-medium transition-all relative ${
                activeTab === i
                  ? 'text-yellow-400'
                  : 'text-white/50 hover:text-white/70'
              }`}
            >
              {tab}
              {activeTab === i && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full" style={{ background: '#F4C430' }} />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <main className="max-w-6xl mx-auto">
        {activeTab === 0 && <WaitTimesTab parkId={activePark.id} />}
        {activeTab === 1 && <PlaceholderTab name="Map" />}
        {activeTab === 2 && <ChatPanel />}
        {activeTab === 3 && <PlaceholderTab name="Itinerary" />}
        {activeTab === 4 && <PlaceholderTab name="Characters" />}
      </main>
    </div>
  );
}
