import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { ChallengePage } from '@/components/challenge-page'

interface ChallengePageProps {
  params: {
    slug: string
  }
}

export default async function Challenge({ params }: ChallengePageProps) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  return <ChallengePage slug={params.slug} />
}
