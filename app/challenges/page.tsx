import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { ChallengesList } from '@/components/challenges-list'

export default async function ChallengesPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        <div className="text-center space-y-4">
          <h1 className="text-3xl md:text-4xl font-bold">
            Retos de Criptografía
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Explora, practica y domina diferentes técnicas criptográficas. 
            Cada reto resuelto te acerca más a convertirte en un experto.
          </p>
        </div>
        
        <ChallengesList />
      </div>
    </div>
  )
}
