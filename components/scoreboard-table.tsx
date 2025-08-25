'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trophy, Medal, Award, Users, TrendingUp, Target } from 'lucide-react'
import { useSession } from 'next-auth/react'

interface ScoreboardEntry {
  rank: number
  userId: string
  name: string
  email: string
  totalScore: number
  solvedChallenges: number
  lastSolveTime: string | null
  isCurrentUser: boolean
}

interface ScoreboardStats {
  totalChallenges: number
  totalSubmissions: number
  averageScore: number
}

export function ScoreboardTable() {
  const { data: session } = useSession()
  const [scoreboard, setScoreboard] = useState<ScoreboardEntry[]>([])
  const [stats, setStats] = useState<ScoreboardStats | null>(null)
  const [currentUserRank, setCurrentUserRank] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchScoreboard()
  }, [])

  const fetchScoreboard = async () => {
    try {
      const response = await fetch('/api/scoreboard')
      if (response.ok) {
        const data = await response.json()
        setScoreboard(data.scoreboard)
        setStats(data.stats)
        setCurrentUserRank(data.currentUserRank)
      }
    } catch (error) {
      console.error('Error fetching scoreboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />
      default:
        return <span className="text-sm font-medium text-muted-foreground">#{rank}</span>
    }
  }

  const getRankBadge = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white'
    if (rank === 2) return 'bg-gradient-to-r from-gray-300 to-gray-500 text-white'
    if (rank === 3) return 'bg-gradient-to-r from-amber-400 to-amber-600 text-white'
    if (rank <= 10) return 'bg-primary text-primary-foreground'
    return 'bg-muted text-muted-foreground'
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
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

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4" />
                Participantes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{scoreboard.length}</div>
              <p className="text-xs text-muted-foreground">estudiantes activos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Target className="h-4 w-4" />
                Retos Totales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalChallenges}</div>
              <p className="text-xs text-muted-foreground">disponibles</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Envíos Totales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSubmissions}</div>
              <p className="text-xs text-muted-foreground">intentos realizados</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Tu Posición</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                #{currentUserRank || 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground">ranking global</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Top 3 Podium */}
      {scoreboard.length >= 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-center">🏆 Podium de Campeones</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Second Place */}
              <div className="text-center space-y-2 order-1 md:order-1">
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-gray-300 to-gray-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  2
                </div>
                <h3 className="font-semibold">{scoreboard[1].name}</h3>
                <p className="text-2xl font-bold text-gray-600">{scoreboard[1].totalScore} pts</p>
                <p className="text-sm text-muted-foreground">{scoreboard[1].solvedChallenges} retos</p>
              </div>

              {/* First Place */}
              <div className="text-center space-y-2 order-2 md:order-2">
                <div className="mx-auto w-20 h-20 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center text-white font-bold text-2xl mb-2">
                  1
                </div>
                <h3 className="font-bold text-lg">{scoreboard[0].name}</h3>
                <p className="text-3xl font-bold text-yellow-600">{scoreboard[0].totalScore} pts</p>
                <p className="text-sm text-muted-foreground">{scoreboard[0].solvedChallenges} retos</p>
                <Badge className="bg-yellow-100 text-yellow-800">👑 Campeón</Badge>
              </div>

              {/* Third Place */}
              <div className="text-center space-y-2 order-3 md:order-3">
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  3
                </div>
                <h3 className="font-semibold">{scoreboard[2].name}</h3>
                <p className="text-2xl font-bold text-amber-600">{scoreboard[2].totalScore} pts</p>
                <p className="text-sm text-muted-foreground">{scoreboard[2].solvedChallenges} retos</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Full Scoreboard */}
      <Card>
        <CardHeader>
          <CardTitle>Ranking Completo</CardTitle>
          <CardDescription>
            Clasificación de todos los participantes ordenada por puntuación total
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {scoreboard.map((entry) => (
              <div
                key={entry.userId}
                className={`flex items-center justify-between p-4 rounded-lg border ${
                  entry.isCurrentUser 
                    ? 'bg-primary/10 border-primary/20 ring-2 ring-primary/20' 
                    : 'bg-card hover:bg-muted/50'
                } transition-colors`}
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-10 h-10">
                    {getRankIcon(entry.rank)}
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className={`font-semibold ${entry.isCurrentUser ? 'text-primary' : ''}`}>
                        {entry.name}
                      </h3>
                      {entry.isCurrentUser && (
                        <Badge variant="outline" className="text-xs">
                          Tú
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {entry.email}
                    </p>
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <div className="flex items-center gap-3">
                    <Badge className={getRankBadge(entry.rank)}>
                      {entry.totalScore} pts
                    </Badge>
                    <div className="text-sm text-muted-foreground">
                      {entry.solvedChallenges} retos
                    </div>
                  </div>
                  {entry.lastSolveTime && (
                    <p className="text-xs text-muted-foreground">
                      Último: {new Date(entry.lastSolveTime).toLocaleDateString('es-ES')}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {scoreboard.length === 0 && (
            <div className="text-center py-8">
              <Users className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No hay participantes aún</h3>
              <p className="text-muted-foreground">
                ¡Sé el primero en resolver un reto y aparecer en el ranking!
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
