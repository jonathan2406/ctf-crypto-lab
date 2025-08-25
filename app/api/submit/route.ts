import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { validateSubmission } from '@/lib/validators/challenge-validators'
import { z } from 'zod'

const submitSchema = z.object({
  challengeSlug: z.string(),
  submission: z.any(), // Can be string, object, etc. depending on challenge
})

// Rate limiting: 1 submission per 10 seconds per user per challenge
const RATE_LIMIT_SECONDS = 10
const recentSubmissions = new Map<string, number>()

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { challengeSlug, submission } = submitSchema.parse(body)

    // Rate limiting check
    const rateLimitKey = `${session.user.id}:${challengeSlug}`
    const now = Date.now()
    const lastSubmission = recentSubmissions.get(rateLimitKey)
    
    if (lastSubmission && (now - lastSubmission) < RATE_LIMIT_SECONDS * 1000) {
      const waitTime = Math.ceil((RATE_LIMIT_SECONDS * 1000 - (now - lastSubmission)) / 1000)
      return NextResponse.json(
        { 
          error: `Debes esperar ${waitTime} segundos antes del siguiente intento`,
          cooldown: waitTime 
        },
        { status: 429 }
      )
    }

    // Find challenge
    const challenge = await prisma.challenge.findUnique({
      where: {
        slug: challengeSlug,
        isActive: true,
      },
    })

    if (!challenge) {
      return NextResponse.json(
        { error: 'Reto no encontrado' },
        { status: 404 }
      )
    }

    // Check if user already solved this challenge
    const existingSolution = await prisma.submission.findFirst({
      where: {
        userId: session.user.id,
        challengeId: challenge.id,
        correct: true,
      },
    })

    if (existingSolution) {
      return NextResponse.json(
        { 
          error: 'Ya has resuelto este reto',
          alreadySolved: true 
        },
        { status: 400 }
      )
    }

    // Parse challenge metadata
    let metadata = {}
    try {
      metadata = JSON.parse(challenge.metadata)
    } catch (error) {
      console.error('Error parsing challenge metadata:', error)
      return NextResponse.json(
        { error: 'Error en la configuración del reto' },
        { status: 500 }
      )
    }

    // Validate submission based on challenge type
    let validationResult
    if (challenge.validatorType === 'STATIC_FLAG') {
      // Simple flag comparison
      const { expectedFlag } = metadata as any
      const userFlag = typeof submission === 'string' ? submission : submission.flag
      
      validationResult = {
        correct: userFlag === expectedFlag,
        message: userFlag === expectedFlag 
          ? '¡Correcto! Has encontrado la flag.' 
          : 'Flag incorrecta.',
        flag: userFlag === expectedFlag ? expectedFlag : undefined
      }
    } else {
      // Function-based validation
      validationResult = await validateSubmission(challengeSlug, submission, metadata)
    }

    // Calculate score
    let scoreAwarded = 0
    if (validationResult.correct) {
      scoreAwarded = challenge.points
    }

    // Create submission record
    const submissionRecord = await prisma.submission.create({
      data: {
        userId: session.user.id,
        challengeId: challenge.id,
        flag: typeof submission === 'string' ? submission : JSON.stringify(submission),
        correct: validationResult.correct,
        scoreAwarded,
      },
    })

    // Update rate limiting
    recentSubmissions.set(rateLimitKey, now)
    
    // Clean up old rate limit entries (older than 1 hour)
    for (const [key, timestamp] of recentSubmissions.entries()) {
      if (now - timestamp > 3600000) {
        recentSubmissions.delete(key)
      }
    }

    // Log submission (without flag for security)
    console.log(`Envío: Usuario ${session.user.id}, Reto ${challengeSlug}, Correcto: ${validationResult.correct}`)

    return NextResponse.json({
      success: true,
      correct: validationResult.correct,
      message: validationResult.message,
      scoreAwarded,
      totalScore: validationResult.correct ? await getUserTotalScore(session.user.id) : undefined,
      flag: validationResult.flag,
      submissionId: submissionRecord.id,
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Datos de envío inválidos' },
        { status: 400 }
      )
    }

    console.error('Error en envío:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

async function getUserTotalScore(userId: string): Promise<number> {
  const result = await prisma.submission.aggregate({
    where: {
      userId,
      correct: true,
    },
    _sum: {
      scoreAwarded: true,
    },
  })

  return result._sum.scoreAwarded || 0
}
