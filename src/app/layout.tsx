import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Equine Manager',
  description: 'Professional livestock management for equine businesses',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
