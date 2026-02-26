import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mockAIResponse, mockCitations } from '@/lib/mockAI'

interface ChatMessage {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
  citations?: Array<{
    documentId: number
    title: string
    pageNumber?: number
    section?: string
    confidence: number
  }>
  confidence?: number
  sources?: string[]
  status?: 'sending' | 'sent' | 'delivered' | 'read'
  reactions?: Array<{
    emoji: string
    count: number
    users: string[]
  }>
}

interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
  tags: string[]
}

interface ChatState {
  currentSession: ChatSession | null
  sessions: ChatSession[]
  isLoading: boolean
  isTyping: boolean
  typingUsers: string[]
  onlineUsers: string[]
  sendMessage: (message: string, sessionId?: string) => Promise<void>
  createNewSession: () => void
  switchSession: (sessionId: string) => void
  deleteSession: (sessionId: string) => void
  updateSessionTitle: (sessionId: string, title: string) => void
  addReaction: (messageId: string, emoji: string) => void
  markAsRead: (messageId: string) => void
  clearCurrentSession: () => void
  setTyping: (isTyping: boolean) => void
  searchMessages: (query: string) => ChatMessage[]
  exportChat: (sessionId: string) => string
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      currentSession: null,
      sessions: [],
      isLoading: false,
      isTyping: false,
      typingUsers: [],
      onlineUsers: ['Admin User', 'AI Assistant'],

      createNewSession: () => {
        const newSession: ChatSession = {
          id: Date.now().toString(),
          title: 'New Chat',
          messages: [],
          createdAt: new Date(),
          updatedAt: new Date(),
          tags: []
        }
        
        set(state => ({
          currentSession: newSession,
          sessions: [newSession, ...state.sessions]
        }))
      },

      switchSession: (sessionId: string) => {
        const session = get().sessions.find(s => s.id === sessionId)
        if (session) {
          set({ currentSession: session })
        }
      },

      deleteSession: (sessionId: string) => {
        set(state => ({
          sessions: state.sessions.filter(s => s.id !== sessionId),
          currentSession: state.currentSession?.id === sessionId ? null : state.currentSession
        }))
      },

      updateSessionTitle: (sessionId: string, title: string) => {
        set(state => ({
          sessions: state.sessions.map(s => 
            s.id === sessionId 
              ? { ...s, title, updatedAt: new Date() }
              : s
          ),
          currentSession: state.currentSession?.id === sessionId 
            ? { ...state.currentSession, title, updatedAt: new Date() }
            : state.currentSession
        }))
      },

      sendMessage: async (message: string, sessionId?: string) => {
        const state = get()
        const currentSession = sessionId 
          ? state.sessions.find(s => s.id === sessionId) || state.currentSession
          : state.currentSession

        if (!currentSession) return

        // Add user message
        const userMessage: ChatMessage = {
          id: Date.now().toString(),
          content: message,
          role: 'user',
          timestamp: new Date(),
          status: 'sent'
        }
        
        const updatedMessages = [...currentSession.messages, userMessage]
        
        // Update session with user message
        const updatedSession = {
          ...currentSession,
          messages: updatedMessages,
          updatedAt: new Date()
        }

        set(state => ({
          sessions: state.sessions.map(s => s.id === updatedSession.id ? updatedSession : s),
          currentSession: state.currentSession?.id === updatedSession.id ? updatedSession : state.currentSession,
          isLoading: true,
        }))

        // Simulate typing indicator
        set({ isTyping: true })
        
        try {
          // Simulate processing time
          await new Promise(resolve => setTimeout(resolve, 1500))
          
          const assistantMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            content: mockAIResponse(message),
            role: 'assistant',
            timestamp: new Date(),
            citations: mockCitations,
            confidence: 0.85,
            status: 'delivered',
            reactions: []
          }

          const finalMessages = [...updatedMessages, assistantMessage]
          const finalSession = {
            ...updatedSession,
            messages: finalMessages,
            updatedAt: new Date()
          }

          // Auto-generate title from first message if it's a new chat
          if (updatedSession.title === 'New Chat' && finalMessages.length === 2) {
            finalSession.title = message.slice(0, 30) + (message.length > 30 ? '...' : '')
          }

          set(state => ({
            sessions: state.sessions.map(s => s.id === finalSession.id ? finalSession : s),
            currentSession: state.currentSession?.id === finalSession.id ? finalSession : state.currentSession,
            isLoading: false,
            isTyping: false,
          }))
        } catch (error) {
          console.error('Error sending message:', error)
          
          const errorMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            content: 'I apologize, but I encountered an error while processing your request. Please try again.',
            role: 'assistant',
            timestamp: new Date(),
            confidence: 0,
            status: 'delivered'
          }

          const errorSession = {
            ...updatedSession,
            messages: [...updatedMessages, errorMessage],
            updatedAt: new Date()
          }

          set(state => ({
            sessions: state.sessions.map(s => s.id === errorSession.id ? errorSession : s),
            currentSession: state.currentSession?.id === errorSession.id ? errorSession : state.currentSession,
            isLoading: false,
            isTyping: false,
          }))
        }
      },

      addReaction: (messageId: string, emoji: string) => {
        set(state => {
          if (!state.currentSession) return state
          
          const updatedMessages = state.currentSession.messages.map(msg => {
            if (msg.id === messageId) {
              const existingReaction = msg.reactions?.find(r => r.emoji === emoji)
              if (existingReaction) {
                return {
                  ...msg,
                  reactions: msg.reactions?.map(r =>
                    r.emoji === emoji
                      ? { ...r, count: r.count + 1, users: [...r.users, 'CurrentUser'] }
                      : r
                  )
                }
              } else {
                return {
                  ...msg,
                  reactions: [...(msg.reactions || []), {
                    emoji,
                    count: 1,
                    users: ['CurrentUser']
                  }]
                }
              }
            }
            return msg
          })

          const updatedSession = {
            ...state.currentSession,
            messages: updatedMessages,
            updatedAt: new Date()
          }

          return {
            sessions: state.sessions.map(s => s.id === updatedSession.id ? updatedSession : s),
            currentSession: updatedSession
          }
        })
      },

      markAsRead: (messageId: string) => {
        set(state => {
          if (!state.currentSession) return state
          
          const updatedMessages = state.currentSession.messages.map(msg =>
            msg.id === messageId ? { ...msg, status: 'read' as const } : msg
          )

          const updatedSession = {
            ...state.currentSession,
            messages: updatedMessages,
            updatedAt: new Date()
          }

          return {
            sessions: state.sessions.map(s => s.id === updatedSession.id ? updatedSession : s),
            currentSession: updatedSession
          }
        })
      },

      clearCurrentSession: () => {
        const state = get()
        if (!state.currentSession) return
        
        const clearedSession = {
          ...state.currentSession,
          messages: [],
          updatedAt: new Date()
        }

        set(state => ({
          sessions: state.sessions.map(s => s.id === clearedSession.id ? clearedSession : s),
          currentSession: clearedSession
        }))
      },

      setTyping: (isTyping: boolean) => {
        set({ isTyping })
      },

      searchMessages: (query: string) => {
        const state = get()
        if (!state.currentSession) return []
        
        return state.currentSession.messages.filter(msg =>
          msg.content.toLowerCase().includes(query.toLowerCase())
        )
      },

      exportChat: (sessionId: string) => {
        const session = get().sessions.find(s => s.id === sessionId)
        if (!session) return ''
        
        const exportData = {
          title: session.title,
          createdAt: session.createdAt,
          messages: session.messages.map(msg => ({
            role: msg.role,
            content: msg.content,
            timestamp: msg.timestamp,
            citations: msg.citations
          }))
        }
        
        return JSON.stringify(exportData, null, 2)
      }
    }),
    {
      name: 'chat-storage',
      partialize: (state) => ({
        sessions: state.sessions,
        currentSession: state.currentSession
      })
    }
  )
)
