import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'Cadence',
  description:
    'Planificador de publicaciones en redes sociales por ciclos de 4 semanas, tareas e indicadores.',
  openGraph: {
    title: 'Cadence',
    description:
      'Planificador de publicaciones en redes sociales por ciclos de 4 semanas, tareas e indicadores.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cadence',
    description:
      'Planificador de publicaciones en redes sociales por ciclos de 4 semanas, tareas e indicadores.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={plusJakarta.variable}>
      <body
        className="font-sans bg-[#fbfaf7] text-[#121212] antialiased selection:bg-[#d4b46a]/30 selection:text-[#121212]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
