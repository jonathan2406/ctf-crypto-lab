import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Get user's solved challenges
    const userSubmissions = await prisma.submission.findMany({
      where: {
        userId: session.user.id,
        correct: true,
      },
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            category: true,
            difficulty: true,
            points: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // Get total challenges count
    const totalChallenges = await prisma.challenge.count({
      where: { isActive: true },
    })

    // Calculate total score
    const totalScore = userSubmissions.reduce((sum, submission) => sum + submission.scoreAwarded, 0)

    // Get user's rank using simplified approach (excluding demo accounts)
    const allUsers = await prisma.user.findMany({
      where: {
        role: 'STUDENT',
        NOT: {
          email: {
            endsWith: '@demo.local'
          }
        }
      },
      include: {
        submissions: {
          where: {
            correct: true
          },
          select: {
            scoreAwarded: true,
            challengeId: true,
            createdAt: true
          }
        }
      }
    })

    const userScores = allUsers.map(user => {
      const userTotalScore = user.submissions.reduce((sum, sub) => sum + sub.scoreAwarded, 0)
      const userSolvedChallenges = new Set(user.submissions.map(sub => sub.challengeId)).size
      const userLastSolveTime = user.submissions.length > 0 
        ? user.submissions.reduce((latest, sub) => 
            sub.createdAt > latest ? sub.createdAt : latest, 
            user.submissions[0].createdAt)
        : null

      return {
        userId: user.id,
        totalScore: userTotalScore,
        solvedChallenges: userSolvedChallenges,
        lastSolveTime: userLastSolveTime
      }
    }).sort((a, b) => {
      if (a.totalScore !== b.totalScore) return b.totalScore - a.totalScore
      if (a.solvedChallenges !== b.solvedChallenges) return b.solvedChallenges - a.solvedChallenges
      if (a.lastSolveTime && b.lastSolveTime) {
        return a.lastSolveTime.getTime() - b.lastSolveTime.getTime()
      }
      return 0
    })

    const rank = userScores.findIndex(user => user.userId === session.user.id) + 1

    // Get recent solves
    const recentSolves = userSubmissions.slice(0, 10).map(submission => ({
      id: submission.id,
      title: submission.challenge.title,
      category: submission.challenge.category,
      difficulty: submission.challenge.difficulty,
      points: submission.challenge.points,
      solvedAt: submission.createdAt.toISOString(),
    }))

    // Get category progress using Prisma queries
    const allChallenges = await prisma.challenge.findMany({
      where: { isActive: true },
      select: {
        id: true,
        category: true,
        submissions: {
          where: {
            userId: session.user.id,
            correct: true
          },
          select: {
            id: true
          }
        }
      }
    })

    // Group by category
    const categoryMap = new Map<string, { total: number; solved: number }>()
    
    allChallenges.forEach(challenge => {
      const category = challenge.category
      const current = categoryMap.get(category) || { total: 0, solved: 0 }
      current.total += 1
      if (challenge.submissions.length > 0) {
        current.solved += 1
      }
      categoryMap.set(category, current)
    })

    const categoryProgress = Array.from(categoryMap.entries()).map(([category, stats]) => ({
      category,
      solved: stats.solved,
      total: stats.total,
      percentage: stats.total > 0 ? (stats.solved / stats.total) * 100 : 0,
    })).sort((a, b) => a.category.localeCompare(b.category))

    return NextResponse.json({
      totalChallenges,
      solvedChallenges: userSubmissions.length,
      totalScore,
      rank,
      recentSolves,
      categoryProgress,
    })

  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
