'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  FileText, 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Trash2, 
  Download,
  Calendar,
  User,
  Shield
} from 'lucide-react'
import { formatFileSize, formatDate } from '@/lib/utils'

interface DocumentListProps {
  searchTerm: string
  selectedDocuments: string[]
  onSelectionChange: (documents: string[]) => void
}

export function DocumentList({ searchTerm, selectedDocuments, onSelectionChange }: DocumentListProps) {
  const [documents] = useState([
    {
      id: '1',
      title: 'Employee Handbook 2024',
      description: 'Comprehensive employee handbook with policies and procedures',
      fileType: 'pdf',
      fileSize: 2048576,
      uploadedBy: 'John Doe',
      uploadedAt: new Date('2024-01-15'),
      confidentiality: 'INTERNAL',
      department: 'HR'
    },
    {
      id: '2',
      title: 'Technical Documentation',
      description: 'API documentation and technical specifications',
      fileType: 'docx',
      fileSize: 1024000,
      uploadedBy: 'Jane Smith',
      uploadedAt: new Date('2024-01-10'),
      confidentiality: 'CONFIDENTIAL',
      department: 'Engineering'
    }
  ])

  const filteredDocuments = documents.filter(doc =>
    doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const toggleSelection = (docId: string) => {
    if (selectedDocuments.includes(docId)) {
      onSelectionChange(selectedDocuments.filter(id => id !== docId))
    } else {
      onSelectionChange([...selectedDocuments, docId])
    }
  }

  const getConfidentialityColor = (level: string) => {
    switch (level) {
      case 'PUBLIC': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'INTERNAL': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'CONFIDENTIAL': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'RESTRICTED': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getFileIcon = (fileType: string) => {
    return <FileText className="h-5 w-5 text-gray-500 dark:text-gray-400" />
  }

  return (
    <div className="space-y-2">
      {filteredDocuments.map((document, index) => (
        <motion.div
          key={document.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
          className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center space-x-4">
            {/* Checkbox */}
            <input
              type="checkbox"
              checked={selectedDocuments.includes(document.id)}
              onChange={() => toggleSelection(document.id)}
              className="rounded border-gray-300 text-primary focus:ring-primary"
            />

            {/* File Icon */}
            <div className="flex-shrink-0">
              {getFileIcon(document.fileType)}
            </div>

            {/* Document Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {document.title}
                </h3>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getConfidentialityColor(document.confidentiality)}`}>
                  <Shield className="h-3 w-3 mr-1" />
                  {document.confidentiality}
                </span>
              </div>
              
              <p className="text-sm text-gray-600 dark:text-gray-400 truncate mb-2">
                {document.description}
              </p>
              
              <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                <div className="flex items-center space-x-1">
                  <User className="h-3 w-3" />
                  <span>{document.uploadedBy}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="h-3 w-3" />
                  <span>{formatDate(document.uploadedAt)}</span>
                </div>
                <span>{formatFileSize(document.fileSize)}</span>
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">
                  {document.fileType.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              <button
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                title="View document"
              >
                <Eye className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </button>
              
              <button
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                title="Download document"
              >
                <Download className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </button>
              
              <button
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                title="Edit document"
              >
                <Edit className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </button>
              
              <button
                className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900 transition-colors"
                title="Delete document"
              >
                <Trash2 className="h-4 w-4 text-red-500 dark:text-red-400" />
              </button>
            </div>
          </div>
        </motion.div>
      ))}

      {filteredDocuments.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">
            No documents found matching your search.
          </p>
        </div>
      )}
    </div>
  )
}
