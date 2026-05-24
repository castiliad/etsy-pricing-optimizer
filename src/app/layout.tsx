import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Etsy Handmade Pricing Optimizer',
  description: 'Estimate Etsy handmade listing profit, fees, margins, and effective hourly wage before you list.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
