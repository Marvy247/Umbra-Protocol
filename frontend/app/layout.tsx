import localFont from 'next/font/local'
import { GeistMono } from 'geist/font/mono'
import { Web3Provider } from '@/lib/web3/provider'
import { ToasterProvider } from '@/components/toaster-provider'
import './globals.css'

const dmSans = localFont({
  src: [
    { path: './fonts/DMSans-300.ttf', weight: '300', style: 'normal' },
    { path: './fonts/DMSans-400.ttf', weight: '400', style: 'normal' },
    { path: './fonts/DMSans-500.ttf', weight: '500', style: 'normal' },
    { path: './fonts/DMSans-600.ttf', weight: '600', style: 'normal' },
    { path: './fonts/DMSans-700.ttf', weight: '700', style: 'normal' },
    { path: './fonts/DMSans-800.ttf', weight: '800', style: 'normal' },
  ],
  variable: '--font-dm-sans',
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Umbra Protocol — The First Private Cross-Chain Bridge" />
        <title>Umbra Protocol</title>
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Umbra Protocol" />
        <meta property="og:description" content="Private cross-chain bridging powered by Flare Confidential Compute" />
        <meta property="og:image" content="/og-image.svg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Umbra Protocol" />
        <meta name="twitter:description" content="Private cross-chain bridging powered by Flare Confidential Compute" />
        <meta name="twitter:image" content="/og-image.svg" />
      </head>
      <body className={`font-sans ${dmSans.variable} ${GeistMono.variable}`}>
        <Web3Provider>
          {children}
          <ToasterProvider />
        </Web3Provider>
      </body>
    </html>
  )
}
