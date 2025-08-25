'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { 
  CheckCircle,
  Clock,
  Trophy,
  Filter,
  Search,
  Code,
  BookOpen,
  Key,
  Lock,
  Shield,
  Zap,
  Brain
} from 'lucide-react'
import { getCategoryColor, getDifficultyColor, formatPoints } from '@/lib/utils'

interface Challenge {
  id: string
  title: string
  slug: string
  category: string
  difficulty: string
  points: number
  solved: boolean
  solvedAt: string | null
  solveCount: number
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

export function ChallengesList() {
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('')
  const [difficultyFilter, setDifficultyFilter] = useState<string>('')
  const [solvedFilter, setSolvedFilter] = useState<string>('')
  const [stats, setStats] = useState({
    total: 0,
    solved: 0,
    totalPoints: 0,
    earnedPoints: 0
  })

  useEffect(() => {
    fetchChallenges()
  }, [categoryFilter, difficultyFilter, solvedFilter])

  const fetchChallenges = async () => {
    try {
      const params = new URLSearchParams()
      if (categoryFilter) params.append('category', categoryFilter)
      if (difficultyFilter) params.append('difficulty', difficultyFilter)
      if (solvedFilter) params.append('solved', solvedFilter)

      const response = await fetch(`/api/challenges?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setChallenges(data.challenges)
        
        // Calculate stats
        const total = data.challenges.length
        const solved = data.challenges.filter((c: Challenge) => c.solved).length
        const totalPoints = data.challenges.reduce((sum: number, c: Challenge) => sum + c.points, 0)
        const earnedPoints = data.challenges
          .filter((c: Challenge) => c.solved)
          .reduce((sum: number, c: Challenge) => sum + c.points, 0)
        
        setStats({ total, solved, totalPoints, earnedPoints })
      }
    } catch (error) {
      console.error('Error fetching challenges:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredChallenges = challenges.filter(challenge =>
    challenge.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    challenge.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const categories = Array.from(new Set(challenges.map(c => c.category)))
  const difficulties = ['EASY', 'MEDIUM', 'HARD']

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Progreso Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.solved} / {stats.total}</div>
            <Progress value={(stats.solved / stats.total) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Puntos Ganados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.earnedPoints}</div>
            <p className="text-xs text-muted-foreground">de {stats.totalPoints} disponibles</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Porcentaje</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.total > 0 ? Math.round((stats.solved / stats.total) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">completado</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Racha</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">🔥 {stats.solved}</div>
            <p className="text-xs text-muted-foreground">retos resueltos</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar retos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
            >
              <option value="">Todas las categorías</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
            >
              <option value="">Todas las dificultades</option>
              {difficulties.map(difficulty => (
                <option key={difficulty} value={difficulty}>{difficulty}</option>
              ))}
            </select>

            <select
              value={solvedFilter}
              onChange={(e) => setSolvedFilter(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
            >
              <option value="">Todos los estados</option>
              <option value="true">Resueltos</option>
              <option value="false">No resueltos</option>
            </select>

            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm('')
                setCategoryFilter('')
                setDifficultyFilter('')
                setSolvedFilter('')
              }}
            >
              Limpiar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Challenges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredChallenges.map((challenge) => {
          const Icon = categoryIcons[challenge.category as keyof typeof categoryIcons] || Code
          
          return (
            <Card
              key={challenge.id}
              className={`hover:shadow-lg transition-all cursor-pointer ${
                challenge.solved ? 'ring-2 ring-green-500/20 bg-green-50/50 dark:bg-green-950/20' : ''
              }`}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="h-5 w-5" />
                    <Badge className={getCategoryColor(challenge.category)}>
                      {challenge.category}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    {challenge.solved && (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    )}
                    <Badge 
                      className={`${getDifficultyColor(challenge.difficulty)} text-white`}
                    >
                      {formatPoints(challenge.points)}
                    </Badge>
                  </div>
                </div>
                
                <div>
                  <CardTitle className="text-lg">{challenge.title}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    <span>{challenge.difficulty}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Trophy className="h-3 w-3" />
                      {challenge.solveCount} resoluciones
                    </span>
                  </CardDescription>
                </div>
              </CardHeader>

              <CardContent>
                <div className="space-y-3">
                  {challenge.solved && challenge.solvedAt && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <Clock className="h-4 w-4" />
                      <span>
                        Resuelto el {new Date(challenge.solvedAt).toLocaleDateString('es-ES')}
                      </span>
                    </div>
                  )}
                  
                  <Button asChild className="w-full">
                    <Link href={`/challenges/${challenge.slug}`}>
                      {challenge.solved ? 'Ver Solución' : 'Intentar Reto'}
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredChallenges.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center">
            <Search className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No se encontraron retos</h3>
            <p className="text-muted-foreground">
              Prueba ajustando los filtros o términos de búsqueda
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
