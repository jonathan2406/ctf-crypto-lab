import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { LearnPage } from '@/components/learn-page'

export default async function Learn() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  return <LearnPage />
}
