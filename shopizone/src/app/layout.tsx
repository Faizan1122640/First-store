import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ShopiZone - Your Online Shopping Destination',
  description: 'Discover amazing products at great prices. Shop electronics, fashion, home goods, and more with fast shipping and easy returns.',
  keywords: 'online shopping, electronics, fashion, home goods, deals, discounts',
  authors: [{ name: 'ShopiZone' }],
  openGraph: {
    title: 'ShopiZone - Your Online Shopping Destination',
    description: 'Discover amazing products at great prices. Shop electronics, fashion, home goods, and more.',
    type: 'website',
    locale: 'en_US',
    siteName: 'ShopiZone'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ShopiZone - Your Online Shopping Destination',
    description: 'Discover amazing products at great prices. Shop electronics, fashion, home goods, and more.'
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Header />
        <main className="min-h-screen">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
