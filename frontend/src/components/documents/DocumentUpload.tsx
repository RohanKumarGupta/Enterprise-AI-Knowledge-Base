'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload, FileText, AlertCircle } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import { toast } from 'react-hot-toast'

interface DocumentUploadProps {
  onClose: () => void
}

export function DocumentUpload({ onClose }: DocumentUploadProps) {
  const [files, setFiles] = useState<File[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [confidentiality, setConfidentiality] = useState('INTERNAL')
  const [allowedRoles, setAllowedRoles] = useState<string[]>(['EMPLOYEE'])
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const validFiles = acceptedFiles.filter(file => {
      const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
      const maxSize = 50 * 1024 * 1024 // 50MB
      return validTypes.includes(file.type) && file.size <= maxSize
    })

    if (validFiles.length !== acceptedFiles.length) {
      toast.error('Some files were rejected. Only PDF, DOCX, and TXT files up to 50MB are allowed.')
    }

    setFiles(prev => [...prev, ...validFiles])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxSize: 50 * 1024 * 1024,
    multiple: true
  })

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error('Please select at least one file')
      return
    }

    setIsUploading(true)
    setUploadProgress(0)

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const formData = new FormData()
        formData.append('file', file)
        formData.append('title', title || file.name)
        formData.append('description', description)
        formData.append('departmentId', departmentId)
        formData.append('confidentiality', confidentiality)
        formData.append('allowedRoles', JSON.stringify(allowedRoles))

        const response = await fetch('/api/documents/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('auth-storage') ? JSON.parse(localStorage.getItem('auth-storage')!).state.token : ''}`,
          },
          body: formData
        })

        if (!response.ok) {
          throw new Error(`Failed to upload ${file.name}`)
        }

        setUploadProgress(((i + 1) / files.length) * 100)
      }

      toast.success('Documents uploaded successfully!')
      onClose()
      // Reset form
      setFiles([])
      setTitle('')
      setDescription('')
      setDepartmentId('')
      setConfidentiality('INTERNAL')
      setAllowedRoles(['EMPLOYEE'])
    } catch (error) {
      toast.error('Failed to upload documents')
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
    }
  }

  const roleOptions = [
    { value: 'EMPLOYEE', label: 'Employee' },
    { value: 'KNOWLEDGE_ADMIN', label: 'Knowledge Admin' },
    { value: 'SUPER_ADMIN', label: 'Super Admin' }
  ]

  const confidentialityOptions = [
    { value: 'PUBLIC', label: 'Public' },
    { value: 'INTERNAL', label: 'Internal' },
    { value: 'CONFIDENTIAL', label: 'Confidential' },
    { value: 'RESTRICTED', label: 'Restricted' }
  ]

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Upload Documents
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* File Dropzone */}
            <div
              {...getRootProps()}
              className={`upload-zone ${isDragActive ? 'dragover' : ''}`}
            >
              <input {...getInputProps()} />
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-300 text-center">
                {isDragActive
                  ? 'Drop the files here...'
                  : 'Drag & drop files here, or click to select files'
                }
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-2">
                PDF, DOCX, TXT files up to 50MB
              </p>
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Selected Files:</h3>
                {files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{file.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFile(index)}
                      className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900 transition-colors"
                    >
                      <X className="h-4 w-4 text-red-500 dark:text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Metadata Form */}
            <div className="space-y-4">
              <div>
                <label className="label">Title (optional)</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input"
                  placeholder="Document title"
                />
              </div>

              <div>
                <label className="label">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="textarea"
                  placeholder="Document description"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Department ID</label>
                  <input
                    type="text"
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="input"
                    placeholder="Department ID"
                  />
                </div>

                <div>
                  <label className="label">Confidentiality</label>
                  <select
                    value={confidentiality}
                    onChange={(e) => setConfidentiality(e.target.value)}
                    className="input"
                  >
                    {confidentialityOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Allowed Roles</label>
                <div className="space-y-2">
                  {roleOptions.map(role => (
                    <label key={role.value} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={allowedRoles.includes(role.value)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setAllowedRoles(prev => [...prev, role.value])
                          } else {
                            setAllowedRoles(prev => prev.filter(r => r !== role.value))
                          }
                        }}
                        className="rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {role.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Upload Progress */}
            {isUploading && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Uploading...</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {Math.round(uploadProgress)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={onClose}
              disabled={isUploading}
              className="btn btn-outline btn-md"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={isUploading || files.length === 0}
              className="btn btn-primary btn-md"
            >
              {isUploading ? 'Uploading...' : 'Upload Documents'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
