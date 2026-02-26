'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { UserManagement } from '@/components/users/UserManagement'
import { useAuthStore } from '@/stores/authStore'

export default function UsersPage() {
  const router = useRouter()
  const [isClient, setIsClient] = useState(false)
  const { isAuthenticated } = useAuthStore()

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!isAuthenticated && isClient) {
      router.push('/login')
    }
  }, [isAuthenticated, isClient, router])

  if (!isAuthenticated && isClient) {
    return null
  }

  return <UserManagement />
}
