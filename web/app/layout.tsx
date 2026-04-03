import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Kryptopoly Card Generator',
  description: 'Admin UI for Kryptopoly card generation'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
