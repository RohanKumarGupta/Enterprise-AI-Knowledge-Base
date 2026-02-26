'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { 
  MessageSquare, 
  FileText, 
  Settings, 
  BarChart3, 
  Users, 
  Shield,
  X,
  Home
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
  activeView?: string
  onViewChange?: (view: string) => void
}

const menuItems = [
  { icon: Home, label: 'Chat', href: '/', view: 'chat', roles: ['SUPER_ADMIN', 'KNOWLEDGE_ADMIN', 'EMPLOYEE'] },
  { icon: FileText, label: 'Documents', href: '/documents', view: 'documents', roles: ['SUPER_ADMIN', 'KNOWLEDGE_ADMIN'] },
  { icon: Users, label: 'Users', href: '/users', view: 'users', roles: ['SUPER_ADMIN'] },
  { icon: BarChart3, label: 'Analytics', href: '/analytics', view: 'analytics', roles: ['SUPER_ADMIN', 'KNOWLEDGE_ADMIN'] },
  { icon: Settings, label: 'Settings', href: '/settings', view: 'settings', roles: ['SUPER_ADMIN', 'KNOWLEDGE_ADMIN'] },
]

export function Sidebar({ isOpen, onToggle, activeView, onViewChange }: SidebarProps) {
  const router = useRouter()
  const { user } = useAuthStore()
  const [activeItem, setActiveItem] = useState('chat')

  const filteredMenuItems = menuItems.filter(item => 
    user?.role && item.roles.includes(user.role)
  )

  const handleItemClick = (href: string, view: string) => {
    setActiveItem(href)
    if (onViewChange) {
      onViewChange(view)
    } else {
      router.push(href)
    }
    if (window.innerWidth < 768) {
      onToggle()
    }
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}
      
      {/* Sidebar */}
      <motion.div
        initial={false}
        animate={{ x: isOpen ? 0 : -280 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className={cn(
          "fixed top-0 left-0 h-full w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 z-50 lg:relative lg:z-auto",
          "transform transition-transform duration-300 ease-in-out"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-sm">AI</span>
              </div>
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                Enterprise AI
              </span>
            </div>
            <button
              onClick={onToggle}
              className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 lg:hidden"
            >
              <X className="h-5 w-5 text-gray-600 dark:text-gray-300" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon
              const isActive = activeView ? activeView === item.view : activeItem === item.href
              
              return (
                <button
                  key={item.href}
                  onClick={() => handleItemClick(item.href, item.view)}
                  className={cn(
                    "w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200",
                    "hover:bg-gray-100 dark:hover:bg-gray-700",
                    isActive 
                      ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-r-2 border-blue-600" 
                      : "text-gray-700 dark:text-gray-300"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              )
            })}
          </nav>

          {/* User Info */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-medium">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {user?.fullName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {user?.role}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  )
}
