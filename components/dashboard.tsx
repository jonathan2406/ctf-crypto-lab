'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { 
  Trophy, 
  Target, 
  Clock, 
  TrendingUp,
  Code,
  BookOpen,
  Key,
  Lock,
  Shield,
  Zap,
  Brain,
  Users
} from 'lucide-react'
import { getCategoryColor, getDifficultyColor, formatDate } from '@/lib/utils'

interface DashboardStats {
  totalChallenges: number
  solvedChallenges: number
  totalScore: number
  rank: number
  recentSolves: Array<{
    id: string
    title: string
    category: string
    difficulty: string
    points: number
    solvedAt: string
  }>
  categoryProgress: Array<{
    category: string
    solved: number
    total: number
    percentage: number
  }>
}

const categoryIcons = {
  ENCODING: Code,
  CLASSICAL: BookOpen,
  XOR: Zap,
  HASH: Lock,
  RSA: Key,
  AES: Shield,
  EDU: Brain,
}

export function Dashboard() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (session) {
      fetchDashboardData()
    }
  }, [session])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard')
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-6 bg-muted rounded w-1/2"></div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-muted-foreground">Error al cargar los datos del dashboard</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Welcome Section */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl md:text-4xl font-bold">
          ¡Bienvenido, {session?.user?.name}!
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Continúa tu viaje en el mundo de la criptografía. 
          Resuelve retos, gana puntos y mejora tus habilidades.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Retos Resueltos</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.solvedChallenges} / {stats.totalChallenges}
            </div>
            <p className="text-xs text-muted-foreground">
              {((stats.solvedChallenges / stats.totalChallenges) * 100).toFixed(1)}% completado
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Puntuación Total</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalScore}</div>
            <p className="text-xs text-muted-foreground">
              puntos acumulados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ranking</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">#{stats.rank}</div>
            <p className="text-xs text-muted-foreground">
              posición global
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progreso</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.solvedChallenges > 0 ? 'Activo' : 'Nuevo'}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.recentSolves.length > 0 
                ? `Último reto: ${formatDate(new Date(stats.recentSolves[0].solvedAt)).split(',')[0]}`
                : 'Comienza tu primer reto'
              }
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Category Progress */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Progreso por Categorías
              </CardTitle>
              <CardDescription>
                Tu avance en cada área de la criptografía
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {stats.categoryProgress.map((category) => {
                const Icon = categoryIcons[category.category as keyof typeof categoryIcons] || Code
                return (
                  <div key={category.category} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        <span className="font-medium">{category.category}</span>
                        <Badge 
                          variant="outline" 
                          className={getCategoryColor(category.category)}
                        >
                          {category.solved}/{category.total}
                        </Badge>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {category.percentage.toFixed(0)}%
                      </span>
                    </div>
                    <Progress value={category.percentage} className="h-2" />
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Actividad Reciente
              </CardTitle>
              <CardDescription>
                Tus últimos retos resueltos
              </CardDescription>
            </CardHeader>
            <CardContent>
              {stats.recentSolves.length > 0 ? (
                <div className="space-y-3">
                  {stats.recentSolves.slice(0, 5).map((solve) => (
                    <div key={solve.id} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm">{solve.title}</span>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${getDifficultyColor(solve.difficulty)}`}
                        >
                          {solve.points}pts
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className={getCategoryColor(solve.category)}>
                          {solve.category}
                        </span>
                        <span>{formatDate(new Date(solve.solvedAt)).split(',')[0]}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <Trophy className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Aún no has resuelto ningún reto
                  </p>
                  <Button asChild className="mt-2" size="sm">
                    <Link href="/challenges">Ver Retos</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Resolver Retos
            </CardTitle>
            <CardDescription>
              Explora y resuelve retos de criptografía
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/challenges">Ver Todos los Retos</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Ranking Global
            </CardTitle>
            <CardDescription>
              Ve cómo te comparas con otros estudiantes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/scoreboard">Ver Ranking</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Material Teórico
            </CardTitle>
            <CardDescription>
              Repasa conceptos y técnicas fundamentales
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/learn">Estudiar Teoría</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
