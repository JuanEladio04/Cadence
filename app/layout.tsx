import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'Mi almanaque de publicaciones',
  description:
    'App web para planificar publicaciones en redes sociales por ciclos de 4 semanas, gestionar tareas y seguir indicadores.',
  openGraph: {
    title: 'Mi almanaque de publicaciones',
    description:
      'App web para planificar publicaciones en redes sociales por ciclos de 4 semanas, gestionar tareas y seguir indicadores.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mi almanaque de publicaciones',
    description:
      'App web para planificar publicaciones en redes sociales por ciclos de 4 semanas, gestionar tareas y seguir indicadores.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={plusJakarta.variable}>
      <body className="font-sans bg-[#F8FAF9] text-[#14201E] antialiased selection:bg-[#005448]/15 selection:text-[#005448]" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
