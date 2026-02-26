'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ChatInterface } from '@/components/chat/ChatInterface'
import { DocumentManagement } from '@/components/documents/DocumentManagement'
import { AnalyticsDashboard } from '@/components/analytics/AnalyticsDashboard'
import { UserManagement } from '@/components/users/UserManagement'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { useAuthStore } from '@/stores/authStore'

type ActiveView = 'chat' | 'documents' | 'analytics' | 'users' | 'settings'

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeView, setActiveView] = useState<ActiveView>('chat')
  const [isClient, setIsClient] = useState(false)
  const { user, isAuthenticated } = useAuthStore()
  const router = useRouter()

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

  const renderActiveView = () => {
    switch (activeView) {
      case 'chat':
        return <ChatInterface />
      case 'documents':
        return <DocumentManagement />
      case 'analytics':
        return <AnalyticsDashboard />
      case 'users':
        return <UserManagement />
      case 'settings':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Settings
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Settings page coming soon...
              </p>
            </div>
          </div>
        )
      default:
        return <ChatInterface />
    }
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Sidebar 
        isOpen={sidebarOpen} 
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        activeView={activeView}
        onViewChange={(view) => setActiveView(view as ActiveView)}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          user={user}
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          activeView={activeView}
        />
        
        <main className="flex-1 overflow-hidden bg-white dark:bg-gray-900">
          {renderActiveView()}
        </main>
      </div>
    </div>
  )
}
