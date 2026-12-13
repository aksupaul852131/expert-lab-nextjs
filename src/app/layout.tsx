import type { Metadata } from 'next';
import Script from 'next/script';
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { getPublicCatalogItemsAsync } from '@/lib/catalog';
import { getUserSession } from '@/lib/auth';
import { CartProvider } from '@/components/CartContext';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'Expert Lab — Verified PCB Firmware, EEPROM & MCU Software',
  description: 'Independent technical repair & diagnostic file archive for inverter AC PCBs, appliance boards, and embedded controllers.',
  icons: { icon: '/assets/logo.png' },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const catalog = await getPublicCatalogItemsAsync();
  const user = await getUserSession();

  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} ${jetbrains.variable}`}>
      <body>
        <CartProvider>
          <SiteHeader catalog={catalog} userName={user?.name ?? null} />
          {children}
          <SiteFooter userName={user?.name ?? null} />
        </CartProvider>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
