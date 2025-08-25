'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { 
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Trophy,
  Lightbulb,
  Flag,
  Code,
  BookOpen,
  Key,
  Lock,
  Shield,
  Zap,
  Brain,
  Eye,
  EyeOff
} from 'lucide-react'
import { getCategoryColor, getDifficultyColor, formatPoints } from '@/lib/utils'
import Markdown from 'markdown-to-jsx'

interface Challenge {
  id: string
  title: string
  slug: string
  category: string
  difficulty: string
  description: string
  hint: string | null
  points: number
  validatorType: string
  metadata: any
  solveCount: number
  solved: boolean
  totalAttempts: number
  lastAttempt: {
    correct: boolean
    createdAt: string
  } | null
}

interface Submission {
  id: string
  correct: boolean
  scoreAwarded: number
  createdAt: string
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

interface ChallengePageProps {
  slug: string
}

export function ChallengePage({ slug }: ChallengePageProps) {
  const router = useRouter()
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [formData, setFormData] = useState<Record<string, any>>({})
  const [result, setResult] = useState<{
    success: boolean
    correct: boolean
    message: string
    flag?: string
    cooldown?: number
  } | null>(null)

  useEffect(() => {
    fetchChallenge()
  }, [slug])

  const fetchChallenge = async () => {
    try {
      const response = await fetch(`/api/challenges/${slug}`)
      if (response.ok) {
        const data = await response.json()
        setChallenge(data.challenge)
        setSubmissions(data.submissions)
      } else if (response.status === 404) {
        router.push('/challenges')
      }
    } catch (error) {
      console.error('Error fetching challenge:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!challenge) return

    setSubmitting(true)
    setResult(null)

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          challengeSlug: challenge.slug,
          submission: formData
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setResult({
          success: true,
          correct: data.correct,
          message: data.message,
          flag: data.flag
        })
        
        if (data.correct) {
          // Refresh challenge data to show as solved
          setTimeout(() => {
            fetchChallenge()
          }, 1000)
        }
      } else {
        setResult({
          success: false,
          correct: false,
          message: data.error,
          cooldown: data.cooldown
        })
      }
    } catch (error) {
      setResult({
        success: false,
        correct: false,
        message: 'Error al enviar la solución'
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <Card>
              <CardHeader>
                <div className="h-6 bg-muted rounded w-1/2"></div>
                <div className="h-4 bg-muted rounded w-1/3"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-4 bg-muted rounded"></div>
                  <div className="h-4 bg-muted rounded"></div>
                  <div className="h-4 bg-muted rounded w-2/3"></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  if (!challenge) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Reto no encontrado</h1>
          <p className="text-muted-foreground mb-6">
            El reto que buscas no existe o no está disponible.
          </p>
          <Button asChild>
            <Link href="/challenges">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a Retos
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  const Icon = categoryIcons[challenge.category as keyof typeof categoryIcons] || Code

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="outline" asChild>
            <Link href="/challenges">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Link>
          </Button>
          
          {challenge.solved && (
            <Badge className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
              <CheckCircle className="mr-1 h-3 w-3" />
              Resuelto
            </Badge>
          )}
        </div>

        {/* Challenge Info */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Icon className="h-8 w-8" />
                <div>
                  <CardTitle className="text-2xl">{challenge.title}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    <Badge className={getCategoryColor(challenge.category)}>
                      {challenge.category}
                    </Badge>
                    <Badge className={`${getDifficultyColor(challenge.difficulty)} text-white`}>
                      {challenge.difficulty}
                    </Badge>
                    <span>•</span>
                    <span>{formatPoints(challenge.points)}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Trophy className="h-3 w-3" />
                      {challenge.solveCount} resoluciones
                    </span>
                  </CardDescription>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Challenge Description */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Descripción del Reto</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="markdown-content">
                  <Markdown>{challenge.description}</Markdown>
                </div>
              </CardContent>
            </Card>

            {/* Hint */}
            {challenge.hint && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5" />
                    Pista
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowHint(!showHint)}
                    >
                      {showHint ? (
                        <>
                          <EyeOff className="mr-1 h-3 w-3" />
                          Ocultar
                        </>
                      ) : (
                        <>
                          <Eye className="mr-1 h-3 w-3" />
                          Mostrar
                        </>
                      )}
                    </Button>
                  </CardTitle>
                </CardHeader>
                {showHint && (
                  <CardContent>
                    <p className="text-muted-foreground">{challenge.hint}</p>
                  </CardContent>
                )}
              </Card>
            )}

            {/* Challenge-specific inputs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Flag className="h-5 w-5" />
                  Solución
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Dynamic inputs based on challenge metadata */}
                  {challenge.metadata.ciphertext && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Texto Cifrado
                      </label>
                      <Textarea
                        value={challenge.metadata.ciphertext}
                        readOnly
                        className="font-mono text-sm bg-muted"
                        rows={3}
                      />
                    </div>
                  )}

                  {challenge.metadata.encodedText && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Texto Codificado
                      </label>
                      <Textarea
                        value={challenge.metadata.encodedText}
                        readOnly
                        className="font-mono text-sm bg-muted"
                        rows={2}
                      />
                    </div>
                  )}

                  {/* RSA parameters */}
                  {challenge.metadata.n && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">n</label>
                        <Input
                          value={challenge.metadata.n}
                          readOnly
                          className="font-mono text-sm bg-muted"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">e</label>
                        <Input
                          value={challenge.metadata.e}
                          readOnly
                          className="font-mono text-sm bg-muted"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">c</label>
                        <Input
                          value={challenge.metadata.c}
                          readOnly
                          className="font-mono text-sm bg-muted"
                        />
                      </div>
                    </div>
                  )}

                  {/* Hash challenge */}
                  {challenge.metadata.targetHash && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Hash a Romper
                      </label>
                      <Input
                        value={challenge.metadata.targetHash}
                        readOnly
                        className="font-mono text-sm bg-muted"
                      />
                    </div>
                  )}

                  {/* Solution inputs */}
                  {challenge.validatorType === 'STATIC_FLAG' ? (
                    <div>
                      <label htmlFor="flag" className="block text-sm font-medium mb-1">
                        Flag
                      </label>
                      <Input
                        id="flag"
                        placeholder="flag{...}"
                        value={formData.flag || ''}
                        onChange={(e) => handleInputChange('flag', e.target.value)}
                        className="font-mono"
                        required
                      />
                    </div>
                  ) : (
                    <>
                      {/* Dynamic inputs based on challenge type */}
                      {challenge.category === 'ENCODING' && challenge.slug === 'base64-relay' && (
                        <div>
                          <label htmlFor="decodedString" className="block text-sm font-medium mb-1">
                            Texto Decodificado
                          </label>
                          <Input
                            id="decodedString"
                            placeholder="Resultado después de decodificar todas las capas"
                            value={formData.decodedString || ''}
                            onChange={(e) => handleInputChange('decodedString', e.target.value)}
                            required
                          />
                        </div>
                      )}

                      {challenge.category === 'CLASSICAL' && (
                        <div>
                          <label htmlFor="plaintext" className="block text-sm font-medium mb-1">
                            Texto Descifrado
                          </label>
                          <Textarea
                            id="plaintext"
                            placeholder="Texto en claro después del descifrado"
                            value={formData.plaintext || ''}
                            onChange={(e) => handleInputChange('plaintext', e.target.value)}
                            rows={3}
                            required
                          />
                        </div>
                      )}

                      {challenge.category === 'XOR' && (
                        <div>
                          <label htmlFor="key" className="block text-sm font-medium mb-1">
                            Clave XOR
                          </label>
                          <Input
                            id="key"
                            placeholder={challenge.slug.includes('single') ? 'Número 0-255' : 'Clave de texto'}
                            value={formData.key || ''}
                            onChange={(e) => handleInputChange('key', e.target.value)}
                            required
                          />
                        </div>
                      )}

                      {challenge.category === 'HASH' && (
                        <div>
                          <label htmlFor="password" className="block text-sm font-medium mb-1">
                            Contraseña Original
                          </label>
                          <Input
                            id="password"
                            placeholder="Preimagen del hash"
                            value={formData.password || ''}
                            onChange={(e) => handleInputChange('password', e.target.value)}
                            required
                          />
                        </div>
                      )}

                      {challenge.category === 'RSA' && (
                        <div>
                          <label htmlFor="message" className="block text-sm font-medium mb-1">
                            Mensaje Descifrado
                          </label>
                          <Input
                            id="message"
                            placeholder="Mensaje original"
                            value={formData.message || ''}
                            onChange={(e) => handleInputChange('message', e.target.value)}
                            required
                          />
                        </div>
                      )}

                      {challenge.category === 'AES' && (
                        <div>
                          <label htmlFor="knownFragment" className="block text-sm font-medium mb-1">
                            Fragmento Conocido
                          </label>
                          <Input
                            id="knownFragment"
                            placeholder="Fragmento extraído del XOR"
                            value={formData.knownFragment || ''}
                            onChange={(e) => handleInputChange('knownFragment', e.target.value)}
                            required
                          />
                        </div>
                      )}

                      {challenge.category === 'EDU' && (
                        <div>
                          <label htmlFor="lesson" className="block text-sm font-medium mb-1">
                            Confirmación de Comprensión
                          </label>
                          <Input
                            id="lesson"
                            placeholder='Escribe "understood"'
                            value={formData.lesson || ''}
                            onChange={(e) => handleInputChange('lesson', e.target.value)}
                            required
                          />
                        </div>
                      )}
                    </>
                  )}

                  <Button
                    type="submit"
                    disabled={submitting || challenge.solved}
                    className="w-full"
                  >
                    {submitting ? (
                      <>
                        <Clock className="mr-2 h-4 w-4 animate-spin" />
                        Verificando...
                      </>
                    ) : challenge.solved ? (
                      <>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Ya Resuelto
                      </>
                    ) : (
                      <>
                        <Flag className="mr-2 h-4 w-4" />
                        Enviar Solución
                      </>
                    )}
                  </Button>
                </form>

                {/* Result */}
                {result && (
                  <div className={`mt-4 p-4 rounded-lg ${
                    result.correct 
                      ? 'bg-green-50 dark:bg-green-950 text-green-800 dark:text-green-200' 
                      : 'bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-200'
                  }`}>
                    <div className="flex items-center gap-2">
                      {result.correct ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : (
                        <XCircle className="h-5 w-5" />
                      )}
                      <p className="font-medium">
                        {result.correct ? '¡Correcto!' : 'Incorrecto'}
                      </p>
                    </div>
                    <p className="mt-1">{result.message}</p>
                    {result.flag && (
                      <div className="mt-2 p-2 bg-white dark:bg-gray-800 rounded border">
                        <p className="font-mono text-sm">Flag: {result.flag}</p>
                      </div>
                    )}
                    {result.cooldown && (
                      <p className="mt-2 text-sm">
                        Espera {result.cooldown} segundos antes del próximo intento.
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Tu Progreso</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Intentos</span>
                  <span>{challenge.totalAttempts}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Estado</span>
                  <span className={challenge.solved ? 'text-green-600' : 'text-muted-foreground'}>
                    {challenge.solved ? 'Resuelto' : 'Pendiente'}
                  </span>
                </div>
                {challenge.lastAttempt && (
                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground">
                      Último intento: {new Date(challenge.lastAttempt.createdAt).toLocaleDateString('es-ES')}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent submissions */}
            {submissions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Envíos Recientes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {submissions.slice(0, 5).map((submission) => (
                      <div key={submission.id} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          {submission.correct ? (
                            <CheckCircle className="h-3 w-3 text-green-600" />
                          ) : (
                            <XCircle className="h-3 w-3 text-red-600" />
                          )}
                          <span>{submission.correct ? 'Correcto' : 'Incorrecto'}</span>
                        </div>
                        <span className="text-muted-foreground">
                          {new Date(submission.createdAt).toLocaleDateString('es-ES')}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
