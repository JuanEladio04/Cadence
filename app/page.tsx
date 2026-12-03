'use client';

import dynamic from 'next/dynamic';

const App = dynamic(() => import('../src/App'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-[#fbfaf7] flex items-center justify-center text-sm text-[#5e5a52]">
      Cargando…
    </div>
  ),
});

export default function HomePage() {
  return <App />;
}
