import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { ScoreboardTable } from '@/components/scoreboard-table'

export default async function ScoreboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        <div className="text-center space-y-4">
          <h1 className="text-3xl md:text-4xl font-bold">
            🏆 Ranking Global
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Descubre quién lidera en el mundo de la criptografía. 
            Resuelve más retos para escalar posiciones.
          </p>
        </div>
        
        <ScoreboardTable />
      </div>
    </div>
  )
}
