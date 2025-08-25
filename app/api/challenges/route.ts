import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Category, Difficulty } from '@/types/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category') as Category | null
    const difficulty = searchParams.get('difficulty') as Difficulty | null
    const solved = searchParams.get('solved')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    const where: any = {
      isActive: true,
    }

    if (category) {
      where.category = category
    }

    if (difficulty) {
      where.difficulty = difficulty
    }

    // If solved filter is specified, we need to check user submissions
    let challenges
    if (solved !== null) {
      const userSubmissions = await prisma.submission.findMany({
        where: {
          userId: session.user.id,
          correct: true,
        },
        select: {
          challengeId: true,
        },
      })

      const solvedChallengeIds = userSubmissions.map(s => s.challengeId)

      if (solved === 'true') {
        where.id = { in: solvedChallengeIds }
      } else if (solved === 'false') {
        where.id = { notIn: solvedChallengeIds }
      }
    }

    challenges = await prisma.challenge.findMany({
      where,
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
        difficulty: true,
        points: true,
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
      orderBy: [
        { difficulty: 'asc' },
        { points: 'asc' },
        { createdAt: 'asc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    })

    // Get user's successful submissions for these challenges
    const challengeIds = challenges.map(c => c.id)
    const userSolvedSubmissions = await prisma.submission.findMany({
      where: {
        userId: session.user.id,
        challengeId: { in: challengeIds },
        correct: true,
      },
      select: {
        challengeId: true,
        createdAt: true,
      },
    })

    const solvedMap = new Map(
      userSolvedSubmissions.map(s => [s.challengeId, s.createdAt])
    )

    const enrichedChallenges = challenges.map(challenge => ({
      ...challenge,
      solved: solvedMap.has(challenge.id),
      solvedAt: solvedMap.get(challenge.id) || null,
      solveCount: challenge._count.submissions,
    }))

    const total = await prisma.challenge.count({ where })

    return NextResponse.json({
      challenges: enrichedChallenges,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching challenges:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
