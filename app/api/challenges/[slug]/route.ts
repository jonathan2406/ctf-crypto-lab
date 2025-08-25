import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const challenge = await prisma.challenge.findUnique({
      where: {
        slug: params.slug,
        isActive: true,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
        difficulty: true,
        description: true,
        hint: true,
        points: true,
        validatorType: true,
        metadata: true,
        createdAt: true,
        _count: {
          select: {
            submissions: {
              where: {
                correct: true,
              },
            },
          },
        },
      },
    })

    if (!challenge) {
      return NextResponse.json(
        { error: 'Reto no encontrado' },
        { status: 404 }
      )
    }

    // Get user's submissions for this challenge
    const userSubmissions = await prisma.submission.findMany({
      where: {
        userId: session.user.id,
        challengeId: challenge.id,
      },
      select: {
        id: true,
        flag: true,
        correct: true,
        scoreAwarded: true,
        attempts: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10, // Last 10 attempts
    })

    const solved = userSubmissions.some(s => s.correct)
    const totalAttempts = userSubmissions.length
    const lastAttempt = userSubmissions[0]

    // Parse metadata (remove sensitive information)
    let metadata = {}
    try {
      const parsedMetadata = JSON.parse(challenge.metadata)
      
      // Remove sensitive data like expectedFlag and solutions
      const { expectedFlag, solution, key, ...safeMetadata } = parsedMetadata
      metadata = safeMetadata
    } catch {
      // If metadata parsing fails, use empty object
      metadata = {}
    }

    return NextResponse.json({
      challenge: {
        ...challenge,
        metadata,
        solveCount: challenge._count.submissions,
        solved,
        totalAttempts,
        lastAttempt: lastAttempt ? {
          correct: lastAttempt.correct,
          createdAt: lastAttempt.createdAt,
        } : null,
      },
      submissions: userSubmissions.map(s => ({
        id: s.id,
        correct: s.correct,
        scoreAwarded: s.scoreAwarded,
        createdAt: s.createdAt,
        // Don't include the flag in the response for security
      })),
    })
  } catch (error) {
    console.error('Error fetching challenge:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
