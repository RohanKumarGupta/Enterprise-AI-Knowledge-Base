'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Search, 
  Upload, 
  FileText, 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Trash2,
  Filter,
  Grid,
  List
} from 'lucide-react'
import { DocumentUpload } from '@/components/documents/DocumentUpload'
import { DocumentList } from '@/components/documents/DocumentList'
import { DocumentGrid } from '@/components/documents/DocumentGrid'
import { useAuthStore } from '@/stores/authStore'

export default function DocumentsPage() {
  const { user } = useAuthStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showUpload, setShowUpload] = useState(false)
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([])

  const canManageDocuments = user?.role === 'SUPER_ADMIN' || user?.role === 'KNOWLEDGE_ADMIN'

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Documents
            </h1>
            
            {canManageDocuments && (
              <motion.button
                onClick={() => setShowUpload(true)}
                className="btn btn-primary btn-md flex items-center space-x-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Upload className="h-4 w-4" />
                <span>Upload Document</span>
              </motion.button>
            )}
          </div>

          {/* Search and filters */}
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <Filter className="h-5 w-5 text-gray-600 dark:text-gray-300" />
            </button>

            <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white dark:bg-gray-600' : ''}`}
              >
                <Grid className="h-4 w-4 text-gray-600 dark:text-gray-300" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-white dark:bg-gray-600' : ''}`}
              >
                <List className="h-4 w-4 text-gray-600 dark:text-gray-300" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Documents */}
      <div className="flex-1 overflow-y-auto p-4">
        {viewMode === 'grid' ? (
          <DocumentGrid 
            searchTerm={searchTerm}
            selectedDocuments={selectedDocuments}
            onSelectionChange={setSelectedDocuments}
          />
        ) : (
          <DocumentList 
            searchTerm={searchTerm}
            selectedDocuments={selectedDocuments}
            onSelectionChange={setSelectedDocuments}
          />
        )}
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <DocumentUpload onClose={() => setShowUpload(false)} />
      )}
    </div>
  )
}
