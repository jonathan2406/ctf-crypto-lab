'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { ModeToggle } from '@/components/mode-toggle'
import { 
  Shield, 
  Home, 
  Trophy, 
  BookOpen, 
  Settings,
  LogOut,
  User
} from 'lucide-react'

export function Navigation() {
  const { data: session } = useSession()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-6">
            <Link href="/" className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-primary" />
              <span className="font-bold text-xl">CTF Crypto Lab</span>
            </Link>
            
            {session && (
              <nav className="hidden md:flex items-center space-x-4">
                <Link
                  href="/"
                  className="flex items-center space-x-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Home className="h-4 w-4" />
                  <span>Inicio</span>
                </Link>
                <Link
                  href="/challenges"
                  className="flex items-center space-x-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Trophy className="h-4 w-4" />
                  <span>Retos</span>
                </Link>
                <Link
                  href="/scoreboard"
                  className="flex items-center space-x-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Trophy className="h-4 w-4" />
                  <span>Ranking</span>
                </Link>
                <Link
                  href="/learn"
                  className="flex items-center space-x-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Aprender</span>
                </Link>
                {session.user.role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    className="flex items-center space-x-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Admin</span>
                  </Link>
                )}
              </nav>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <ModeToggle />
            
            {session ? (
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-2 text-sm">
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">{session.user.name}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => signOut()}
                  className="flex items-center space-x-1"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Salir</span>
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Button asChild variant="outline" size="sm">
                  <Link href="/login">Iniciar Sesión</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/register">Registrarse</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
