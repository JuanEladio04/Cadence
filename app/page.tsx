'use client';

import dynamic from 'next/dynamic';

const App = dynamic(() => import('../src/App'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-[#F8FAF9] flex items-center justify-center text-sm text-[#4A5D58]">
      Cargando…
    </div>
  ),
});

export default function HomePage() {
  return <App />;
}
