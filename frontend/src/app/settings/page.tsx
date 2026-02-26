'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/authStore'

export default function SettingsPage() {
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

  return (
    <div className="flex items-center justify-center h-full p-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Settings</h1>
        <p className="text-gray-600 dark:text-gray-400">Settings page coming soon...</p>
      </div>
    </div>
  )
}
