'use client'

import { useState, useRef, useEffect } from 'react'
import { 
  Search, 
  Upload, 
  File, 
  Folder, 
  Download, 
  Trash2, 
  Edit, 
  Eye, 
  Share, 
  Filter, 
  Grid, 
  List, 
  Plus, 
  MoreVertical,
  Calendar,
  User,
  Tag,
  Star,
  StarOff,
  Lock,
  Unlock,
  Copy,
  Move,
  Archive,
  FileText,
  FileImage,
  FileVideo,
  FileAudio,
  FileCode,
  FileArchive,
  FileSpreadsheet,
  FilePlus
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'

interface Document {
  id: string
  name: string
  type: string
  size: number
  uploadedAt: Date
  modifiedAt: Date
  uploadedBy: string
  tags: string[]
  isStarred: boolean
  isLocked: boolean
  folder: string
  shared: boolean
  permissions: {
    canView: boolean
    canEdit: boolean
    canDelete: boolean
    canShare: boolean
  }
  thumbnail?: string
  description?: string
  version: number
}

interface Folder {
  id: string
  name: string
  parentId: string | null
  createdAt: Date
  modifiedAt: Date
  itemCount: number
  size: number
  isLocked: boolean
  shared: boolean
}

export function DocumentManagement() {
  const { user } = useAuthStore()
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: '1',
      name: 'Q4 Financial Report.pdf',
      type: 'application/pdf',
      size: 2456789,
      uploadedAt: new Date('2024-01-15'),
      modifiedAt: new Date('2024-01-20'),
      uploadedBy: 'John Doe',
      tags: ['finance', 'quarterly', '2024'],
      isStarred: true,
      isLocked: false,
      folder: 'Reports',
      shared: true,
      permissions: { canView: true, canEdit: true, canDelete: true, canShare: true },
      version: 3,
      description: 'Quarterly financial report for Q4 2024'
    },
    {
      id: '2',
      name: 'Marketing Strategy.docx',
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      size: 1234567,
      uploadedAt: new Date('2024-01-10'),
      modifiedAt: new Date('2024-01-18'),
      uploadedBy: 'Jane Smith',
      tags: ['marketing', 'strategy', '2024'],
      isStarred: false,
      isLocked: true,
      folder: 'Marketing',
      shared: false,
      permissions: { canView: true, canEdit: false, canDelete: false, canShare: false },
      version: 1,
      description: 'Comprehensive marketing strategy document'
    },
    {
      id: '3',
      name: 'Product Roadmap.xlsx',
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      size: 987654,
      uploadedAt: new Date('2024-01-08'),
      modifiedAt: new Date('2024-01-22'),
      uploadedBy: 'Mike Johnson',
      tags: ['product', 'roadmap', 'planning'],
      isStarred: true,
      isLocked: false,
      folder: 'Product',
      shared: true,
      permissions: { canView: true, canEdit: true, canDelete: true, canShare: true },
      version: 5,
      description: 'Product development roadmap for 2024'
    }
  ])

  const [folders, setFolders] = useState<Folder[]>([
    {
      id: '1',
      name: 'Reports',
      parentId: null,
      createdAt: new Date('2024-01-01'),
      modifiedAt: new Date('2024-01-20'),
      itemCount: 15,
      size: 15678900,
      isLocked: false,
      shared: true
    },
    {
      id: '2',
      name: 'Marketing',
      parentId: null,
      createdAt: new Date('2024-01-01'),
      modifiedAt: new Date('2024-01-18'),
      itemCount: 8,
      size: 8765432,
      isLocked: false,
      shared: false
    },
    {
      id: '3',
      name: 'Product',
      parentId: null,
      createdAt: new Date('2024-01-01'),
      modifiedAt: new Date('2024-01-22'),
      itemCount: 12,
      size: 12345678,
      isLocked: false,
      shared: true
    }
  ])

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size' | 'type'>('date')
  const [filterType, setFilterType] = useState<string>('all')
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([])
  const [showContextMenu, setShowContextMenu] = useState<{ x: number; y: number; document: Document } | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const dropZoneRef = useRef<HTMLDivElement>(null)

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return <FileText className="h-8 w-8 text-red-500" />
    if (type.includes('image')) return <FileImage className="h-8 w-8 text-green-500" />
    if (type.includes('video')) return <FileVideo className="h-8 w-8 text-purple-500" />
    if (type.includes('audio')) return <FileAudio className="h-8 w-8 text-yellow-500" />
    if (type.includes('code')) return <FileCode className="h-8 w-8 text-blue-500" />
    if (type.includes('zip') || type.includes('archive')) return <FileArchive className="h-8 w-8 text-orange-500" />
    if (type.includes('spreadsheet')) return <FileSpreadsheet className="h-8 w-8 text-emerald-500" />
    return <File className="h-8 w-8 text-gray-500" />
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  }

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return
    
    Array.from(files).forEach(file => {
      const newDocument: Document = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: file.type,
        size: file.size,
        uploadedAt: new Date(),
        modifiedAt: new Date(),
        uploadedBy: user?.fullName || 'Unknown',
        tags: [],
        isStarred: false,
        isLocked: false,
        folder: selectedFolder || 'Root',
        shared: false,
        permissions: { canView: true, canEdit: true, canDelete: true, canShare: true },
        version: 1,
        description: ''
      }
      setDocuments(prev => [newDocument, ...prev])
    })
    
    setShowUploadModal(false)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (dropZoneRef.current) {
      dropZoneRef.current.classList.add('dragover')
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    if (dropZoneRef.current) {
      dropZoneRef.current.classList.remove('dragover')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (dropZoneRef.current) {
      dropZoneRef.current.classList.remove('dragover')
    }
    handleFileUpload(e.dataTransfer.files)
  }

  const toggleStar = (documentId: string) => {
    setDocuments(prev => prev.map(doc => 
      doc.id === documentId ? { ...doc, isStarred: !doc.isStarred } : doc
    ))
  }

  const deleteDocument = (documentId: string) => {
    if (confirm('Are you sure you want to delete this document?')) {
      setDocuments(prev => prev.filter(doc => doc.id !== documentId))
    }
  }

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesFolder = !selectedFolder || doc.folder === selectedFolder
    const matchesType = filterType === 'all' || doc.type.includes(filterType)
    return matchesSearch && matchesFolder && matchesType
  })

  const sortedDocuments = [...filteredDocuments].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name)
      case 'date':
        return b.modifiedAt.getTime() - a.modifiedAt.getTime()
      case 'size':
        return b.size - a.size
      case 'type':
        return a.type.localeCompare(b.type)
      default:
        return 0
    }
  })

  const toggleDocumentSelection = (documentId: string) => {
    setSelectedDocuments(prev => 
      prev.includes(documentId) 
        ? prev.filter(id => id !== documentId)
        : [...prev, documentId]
    )
  }

  const selectAllDocuments = () => {
    setSelectedDocuments(sortedDocuments.map(doc => doc.id))
  }

  const clearSelection = () => {
    setSelectedDocuments([])
  }

  const bulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedDocuments.length} documents?`)) {
      setDocuments(prev => prev.filter(doc => !selectedDocuments.includes(doc.id)))
      setSelectedDocuments([])
    }
  }

  return (
    <div className="flex h-full bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setShowUploadModal(true)}
            className="btn btn-primary w-full"
          >
            <Plus className="h-4 w-4 mr-2" />
            Upload Files
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-2">
            <button
              onClick={() => setSelectedFolder(null)}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                !selectedFolder 
                  ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' 
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Folder className="h-4 w-4" />
                <span>All Files</span>
              </div>
            </button>

            {folders.map(folder => (
              <button
                key={folder.id}
                onClick={() => setSelectedFolder(folder.name)}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                  selectedFolder === folder.name 
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Folder className="h-4 w-4" />
                  <span>{folder.name}</span>
                  <span className="text-xs text-gray-500 ml-auto">({folder.itemCount})</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <div className="flex justify-between mb-2">
              <span>Storage Used</span>
              <span>2.3 GB / 10 GB</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full" style={{ width: '23%' }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Documents
            </h1>
            
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input pl-10 w-64"
                />
              </div>
              
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="input w-32"
              >
                <option value="all">All Types</option>
                <option value="pdf">PDF</option>
                <option value="image">Images</option>
                <option value="video">Videos</option>
                <option value="audio">Audio</option>
                <option value="document">Documents</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="input w-32"
              >
                <option value="date">Date</option>
                <option value="name">Name</option>
                <option value="size">Size</option>
                <option value="type">Type</option>
              </select>

              <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white dark:bg-gray-600 shadow-sm' : ''}`}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded ${viewMode === 'list' ? 'bg-white dark:bg-gray-600 shadow-sm' : ''}`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Selection Controls */}
          {selectedDocuments.length > 0 && (
            <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
              <span className="text-sm text-blue-600 dark:text-blue-400">
                {selectedDocuments.length} documents selected
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={selectAllDocuments}
                  className="btn btn-sm btn-secondary"
                >
                  Select All
                </button>
                <button
                  onClick={clearSelection}
                  className="btn btn-sm btn-secondary"
                >
                  Clear Selection
                </button>
                <button
                  onClick={bulkDelete}
                  className="btn btn-sm btn-outline text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Documents Grid/List */}
        <div 
          ref={dropZoneRef}
          className="flex-1 overflow-y-auto p-4"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {sortedDocuments.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                <FilePlus className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No documents found
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                Upload your first document to get started
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-primary"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Document
              </button>
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4' : 'space-y-2'}>
              <AnimatePresence>
                {sortedDocuments.map((document) => (
                  <motion.div
                    key={document.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`document-card ${selectedDocuments.includes(document.id) ? 'ring-2 ring-blue-500' : ''}`}
                    onClick={() => toggleDocumentSelection(document.id)}
                    onContextMenu={(e) => {
                      e.preventDefault()
                      setShowContextMenu({ x: e.clientX, y: e.clientY, document })
                    }}
                  >
                    {viewMode === 'grid' ? (
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={selectedDocuments.includes(document.id)}
                              onChange={() => toggleDocumentSelection(document.id)}
                              className="rounded border-gray-300"
                              onClick={(e) => e.stopPropagation()}
                            />
                            {getFileIcon(document.type)}
                          </div>
                          <div className="flex items-center gap-1">
                            {document.isLocked && <Lock className="h-4 w-4 text-gray-400" />}
                            {document.shared && <Share className="h-4 w-4 text-blue-500" />}
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                toggleStar(document.id)
                              }}
                              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                            >
                              {document.isStarred ? 
                                <Star className="h-4 w-4 text-yellow-500 fill-current" /> : 
                                <StarOff className="h-4 w-4 text-gray-400" />
                              }
                            </button>
                          </div>
                        </div>
                        
                        <h3 className="font-medium text-gray-900 dark:text-white mb-1 truncate">
                          {document.name}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                          {formatFileSize(document.size)}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-3">
                          {formatDate(document.modifiedAt)}
                        </p>
                        
                        <div className="flex flex-wrap gap-1 mb-3">
                          {document.tags.map(tag => (
                            <span key={tag} className="tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                        
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span>{document.uploadedBy}</span>
                          <span>v{document.version}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center p-4">
                        <input
                          type="checkbox"
                          checked={selectedDocuments.includes(document.id)}
                          onChange={() => toggleDocumentSelection(document.id)}
                          className="rounded border-gray-300 mr-3"
                          onClick={(e) => e.stopPropagation()}
                        />
                        {getFileIcon(document.type)}
                        <div className="flex-1 ml-3">
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {document.name}
                          </h3>
                          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                            <span>{formatFileSize(document.size)}</span>
                            <span>{formatDate(document.modifiedAt)}</span>
                            <span>{document.uploadedBy}</span>
                            <span>v{document.version}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {document.isLocked && <Lock className="h-4 w-4 text-gray-400" />}
                          {document.shared && <Share className="h-4 w-4 text-blue-500" />}
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              toggleStar(document.id)
                            }}
                            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                          >
                            {document.isStarred ? 
                              <Star className="h-4 w-4 text-yellow-500 fill-current" /> : 
                              <StarOff className="h-4 w-4 text-gray-400" />
                            }
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold mb-4">Upload Documents</h2>
            
            <div className="upload-zone mb-4">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
              />
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                Drag and drop files here or click to browse
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-primary"
              >
                Select Files
              </button>
            </div>
            
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowUploadModal(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Context Menu */}
      {showContextMenu && (
        <div
          className="fixed bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 z-50"
          style={{ left: showContextMenu.x, top: showContextMenu.y }}
          onMouseLeave={() => setShowContextMenu(null)}
        >
          <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Preview
          </button>
          <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
            <Edit className="h-4 w-4" />
            Edit
          </button>
          <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
            <Download className="h-4 w-4" />
            Download
          </button>
          <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
            <Share className="h-4 w-4" />
            Share
          </button>
          <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
            <Copy className="h-4 w-4" />
            Duplicate
          </button>
          <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
            <Move className="h-4 w-4" />
            Move
          </button>
          <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
            <Archive className="h-4 w-4" />
            Archive
          </button>
          <hr className="my-1 border-gray-200 dark:border-gray-700" />
          <button
            onClick={() => {
              deleteDocument(showContextMenu.document.id)
              setShowContextMenu(null)
            }}
            className="w-full px-4 py-2 text-left hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 flex items-center gap-2"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      )}
    </div>
  )
}
