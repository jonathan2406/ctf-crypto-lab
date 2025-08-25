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

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    // Get scoreboard data using Prisma aggregations to avoid BigInt issues
    const users = await prisma.user.findMany({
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
      },
      skip: (page - 1) * limit,
      take: limit,
    })

    // Process the data to create scoreboard entries
    const scoreboard = users.map(user => {
      const totalScore = user.submissions.reduce((sum, sub) => sum + sub.scoreAwarded, 0)
      const solvedChallenges = new Set(user.submissions.map(sub => sub.challengeId)).size
      const lastSolveTime = user.submissions.length > 0 
        ? user.submissions.reduce((latest, sub) => 
            sub.createdAt > latest ? sub.createdAt : latest, 
            user.submissions[0].createdAt)
        : null

      return {
        userId: user.id,
        name: user.name,
        email: user.email,
        totalScore,
        solvedChallenges,
        lastSolveTime
      }
    }).sort((a, b) => {
      // Sort by score desc, then by solved challenges desc, then by time asc
      if (a.totalScore !== b.totalScore) return b.totalScore - a.totalScore
      if (a.solvedChallenges !== b.solvedChallenges) return b.solvedChallenges - a.solvedChallenges
      if (a.lastSolveTime && b.lastSolveTime) {
        return a.lastSolveTime.getTime() - b.lastSolveTime.getTime()
      }
      return 0
    })

    // Get total count of students (excluding demo accounts)
    const totalStudents = await prisma.user.count({
      where: {
        role: 'STUDENT',
        NOT: {
          email: {
            endsWith: '@demo.local'
          }
        }
      }
    })

    // Add rank and current user flag
    const processedScoreboard = scoreboard.map((entry, index) => ({
      rank: (page - 1) * limit + index + 1,
      userId: entry.userId,
      name: entry.name,
      email: entry.email,
      totalScore: entry.totalScore,
      solvedChallenges: entry.solvedChallenges,
      lastSolveTime: entry.lastSolveTime,
      isCurrentUser: entry.userId === session.user.id,
    }))

    // Get current user's rank if not in current page
    let currentUserRank = null
    const currentUserEntry = processedScoreboard.find(entry => entry.isCurrentUser)
    
    if (!currentUserEntry) {
      // Get all users to calculate rank (simplified approach)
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

      // Calculate scores for all users
      const allScores = allUsers.map(user => {
        const totalScore = user.submissions.reduce((sum, sub) => sum + sub.scoreAwarded, 0)
        const solvedChallenges = new Set(user.submissions.map(sub => sub.challengeId)).size
        const lastSolveTime = user.submissions.length > 0 
          ? user.submissions.reduce((latest, sub) => 
              sub.createdAt > latest ? sub.createdAt : latest, 
              user.submissions[0].createdAt)
          : null

        return {
          userId: user.id,
          totalScore,
          solvedChallenges,
          lastSolveTime
        }
      }).sort((a, b) => {
        if (a.totalScore !== b.totalScore) return b.totalScore - a.totalScore
        if (a.solvedChallenges !== b.solvedChallenges) return b.solvedChallenges - a.solvedChallenges
        if (a.lastSolveTime && b.lastSolveTime) {
          return a.lastSolveTime.getTime() - b.lastSolveTime.getTime()
        }
        return 0
      })

      currentUserRank = allScores.findIndex(user => user.userId === session.user.id) + 1
    }

    // Get some statistics using simple Prisma queries
    const totalChallenges = await prisma.challenge.count({
      where: { isActive: true }
    })
    
    const totalSubmissions = await prisma.submission.count()
    
    // Calculate average score from processed data
    const totalScores = processedScoreboard.map(user => user.totalScore)
    const averageScore = totalScores.length > 0 
      ? totalScores.reduce((sum, score) => sum + score, 0) / totalScores.length 
      : 0

    return NextResponse.json({
      scoreboard: processedScoreboard,
      pagination: {
        page,
        limit,
        total: totalStudents,
        pages: Math.ceil(totalStudents / limit),
      },
      currentUserRank: currentUserRank || currentUserEntry?.rank,
      stats: {
        totalChallenges,
        totalSubmissions,
        averageScore: Math.round(averageScore),
      },
    })

  } catch (error) {
    console.error('Error fetching scoreboard:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
