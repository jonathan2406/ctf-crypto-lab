import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { Navigation } from '@/components/navigation'
import { cn } from '@/lib/utils'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
})

export const metadata: Metadata = {
  title: 'CTF Crypto Lab - Laboratorio de Criptografía',
  description: 'Plataforma educativa para prácticas de criptografía en CTF universitario',
  keywords: ['criptografía', 'CTF', 'educación', 'seguridad', 'universidad'],
  authors: [{ name: 'CTF Crypto Lab' }],
  creator: 'CTF Crypto Lab',
  publisher: 'CTF Crypto Lab',
  robots: 'index, follow',
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={cn(
          'min-h-screen bg-background font-sans antialiased',
          inter.variable,
          jetbrainsMono.variable
        )}
      >
        <Providers>
          <div className="relative flex min-h-screen flex-col">
            <Navigation />
            <main className="flex-1">{children}</main>
            <footer className="border-t py-6">
              <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
                <p>
                  CTF Crypto Lab - Plataforma educativa para prácticas de criptografía
                </p>
                <p className="mt-1">
                  ⚠️ Solo para fines educativos. No utilizar técnicas en entornos de producción.
                </p>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  )
}
