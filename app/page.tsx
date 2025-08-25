import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Dashboard } from '@/components/dashboard'
import { LandingPage } from '@/components/landing'

export default async function HomePage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    return <LandingPage />
  }

  return <Dashboard />
}
