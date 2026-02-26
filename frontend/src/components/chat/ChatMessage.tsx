'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, ThumbsUp, ThumbsDown, RefreshCw, FileText } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { toast } from 'react-hot-toast'
import { formatDate } from '@/lib/utils'

interface ChatMessageProps {
  message: {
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
  }
  isLast?: boolean
  onCopy: (content: string) => void
  onFeedback: (messageId: string, feedback: 'up' | 'down') => void
  onRegenerate: (messageId: string) => void
}

export function ChatMessage({ 
  message, 
  isLast = false, 
  onCopy, 
  onFeedback, 
  onRegenerate 
}: ChatMessageProps) {
  const [showCitations, setShowCitations] = useState(false)
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null)

  const handleCopy = () => {
    onCopy(message.content)
  }

  const handleFeedback = (type: 'up' | 'down') => {
    setFeedback(type)
    onFeedback(message.id, type)
  }

  const handleRegenerate = () => {
    onRegenerate(message.id)
  }

  const isUser = message.role === 'user'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div className={`max-w-[80%] ${isUser ? 'order-2' : 'order-1'}`}>
        <div
          className={`chat-message ${isUser ? 'user' : 'assistant'} ${
            isLast && !isUser ? 'animate-pulse-slow' : ''
          }`}
        >
          {/* Message content */}
          <div className="prose prose-sm max-w-none dark:prose-invert">
            {isUser ? (
              <p className="whitespace-pre-wrap">{message.content}</p>
            ) : (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '')
                    const isInline = !props.className && !match
                    return !isInline && match ? (
                      <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded-lg overflow-x-auto">
                        <code className={className} {...props}>
                          {children}
                        </code>
                      </pre>
                    ) : (
                      <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-sm" {...props}>
                        {children}
                      </code>
                    )
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            )}
          </div>

          {/* Citations */}
          {message.citations && message.citations.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
              <button
                onClick={() => setShowCitations(!showCitations)}
                className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              >
                <FileText className="h-4 w-4" />
                <span>{message.citations.length} Sources</span>
              </button>

              {showCitations && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2 space-y-2"
                >
                  {message.citations.map((citation, index) => (
                    <div
                      key={index}
                      className="p-2 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {citation.title}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {citation.confidence.toFixed(2)} confidence
                        </span>
                      </div>
                      {citation.pageNumber && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          Page {citation.pageNumber}
                          {citation.section && ` • ${citation.section}`}
                        </p>
                      )}
                    </div>
                  ))}
                </motion.div>
              )}
            </div>
          )}

          {/* Confidence score for assistant messages */}
          {message.confidence !== undefined && !isUser && (
            <div className="mt-2 flex items-center space-x-2">
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${message.confidence * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {Math.round(message.confidence * 100)}%
              </span>
            </div>
          )}
        </div>

        {/* Message actions */}
        <div className={`flex items-center space-x-2 mt-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {formatDate(message.timestamp)}
          </span>
          
          {!isUser && (
            <>
              <button
                onClick={handleCopy}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                title="Copy message"
              >
                <Copy className="h-3 w-3 text-gray-500 dark:text-gray-400" />
              </button>
              
              <button
                onClick={handleRegenerate}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                title="Regenerate response"
              >
                <RefreshCw className="h-3 w-3 text-gray-500 dark:text-gray-400" />
              </button>
              
              <button
                onClick={() => handleFeedback('up')}
                className={`p-1 rounded transition-colors ${
                  feedback === 'up' 
                    ? 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                title="Helpful"
              >
                <ThumbsUp className="h-3 w-3" />
              </button>
              
              <button
                onClick={() => handleFeedback('down')}
                className={`p-1 rounded transition-colors ${
                  feedback === 'down' 
                    ? 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                title="Not helpful"
              >
                <ThumbsDown className="h-3 w-3" />
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  )
}
