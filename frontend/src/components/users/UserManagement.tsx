'use client'

import { useState, useEffect } from 'react'
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Shield, 
  ShieldCheck, 
  ShieldX, 
  Mail, 
  Phone, 
  Calendar,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Check,
  X,
  AlertTriangle,
  UserCheck,
  UserX,
  Settings,
  Download,
  Upload,
  RefreshCw
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'

interface User {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  fullName: string
  role: 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'EMPLOYEE' | 'VIEWER'
  department: string
  status: 'active' | 'inactive' | 'suspended' | 'pending'
  avatar?: string
  phone?: string
  lastLogin: Date
  createdAt: Date
  permissions: string[]
  twoFactorEnabled: boolean
  emailVerified: boolean
  loginAttempts: number
  storageUsed: number
  storageLimit: number
}

interface Role {
  name: string
  permissions: string[]
  description: string
  userCount: number
}

export function UserManagement() {
  const { user: currentUser } = useAuthStore()
  const [users, setUsers] = useState<User[]>([
    {
      id: '1',
      username: 'john.doe',
      email: 'john.doe@company.com',
      firstName: 'John',
      lastName: 'Doe',
      fullName: 'John Doe',
      role: 'ADMIN',
      department: 'IT',
      status: 'active',
      phone: '+1 (555) 123-4567',
      lastLogin: new Date(Date.now() - 1000 * 60 * 30),
      createdAt: new Date('2024-01-15'),
      permissions: ['USER_MANAGE', 'DOCUMENT_MANAGE', 'ANALYTICS_VIEW'],
      twoFactorEnabled: true,
      emailVerified: true,
      loginAttempts: 0,
      storageUsed: 123456789,
      storageLimit: 1073741824
    },
    {
      id: '2',
      username: 'jane.smith',
      email: 'jane.smith@company.com',
      firstName: 'Jane',
      lastName: 'Smith',
      fullName: 'Jane Smith',
      role: 'MANAGER',
      department: 'Marketing',
      status: 'active',
      phone: '+1 (555) 987-6543',
      lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 2),
      createdAt: new Date('2024-01-10'),
      permissions: ['DOCUMENT_MANAGE', 'TEAM_MANAGE'],
      twoFactorEnabled: false,
      emailVerified: true,
      loginAttempts: 0,
      storageUsed: 567890123,
      storageLimit: 1073741824
    },
    {
      id: '3',
      username: 'mike.johnson',
      email: 'mike.johnson@company.com',
      firstName: 'Mike',
      lastName: 'Johnson',
      fullName: 'Mike Johnson',
      role: 'EMPLOYEE',
      department: 'Sales',
      status: 'active',
      phone: '+1 (555) 456-7890',
      lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 24),
      createdAt: new Date('2024-01-05'),
      permissions: ['DOCUMENT_READ', 'CHAT_USE'],
      twoFactorEnabled: false,
      emailVerified: true,
      loginAttempts: 1,
      storageUsed: 234567890,
      storageLimit: 536870912
    },
    {
      id: '4',
      username: 'sarah.wilson',
      email: 'sarah.wilson@company.com',
      firstName: 'Sarah',
      lastName: 'Wilson',
      fullName: 'Sarah Wilson',
      role: 'EMPLOYEE',
      department: 'HR',
      status: 'pending',
      phone: '+1 (555) 321-6549',
      lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
      createdAt: new Date('2024-01-20'),
      permissions: ['DOCUMENT_READ'],
      twoFactorEnabled: false,
      emailVerified: false,
      loginAttempts: 0,
      storageUsed: 0,
      storageLimit: 536870912
    }
  ])

  const [roles] = useState<Role[]>([
    {
      name: 'SUPER_ADMIN',
      permissions: ['ALL'],
      description: 'Full system access',
      userCount: 1
    },
    {
      name: 'ADMIN',
      permissions: ['USER_MANAGE', 'DOCUMENT_MANAGE', 'ANALYTICS_VIEW', 'SYSTEM_CONFIG'],
      description: 'Administrative access',
      userCount: 3
    },
    {
      name: 'MANAGER',
      permissions: ['DOCUMENT_MANAGE', 'TEAM_MANAGE', 'ANALYTICS_VIEW'],
      description: 'Team management access',
      userCount: 8
    },
    {
      name: 'EMPLOYEE',
      permissions: ['DOCUMENT_READ', 'DOCUMENT_CREATE', 'CHAT_USE'],
      description: 'Standard employee access',
      userCount: 45
    },
    {
      name: 'VIEWER',
      permissions: ['DOCUMENT_READ'],
      description: 'Read-only access',
      userCount: 12
    }
  ])

  const departments = ['IT', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations']
  const statuses = ['active', 'inactive', 'suspended', 'pending']

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRole, setSelectedRole] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showBulkActions, setShowBulkActions] = useState(false)
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])

  // Form states for create user
  const [newUser, setNewUser] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    role: 'EMPLOYEE' as User['role'],
    department: departments[0],
    phone: '',
    password: '',
    confirmPassword: ''
  })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [isCreating, setIsCreating] = useState(false)

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return <Shield className="h-5 w-5 text-purple-500" />
      case 'ADMIN':
        return <ShieldCheck className="h-5 w-5 text-blue-500" />
      case 'MANAGER':
        return <UserCheck className="h-5 w-5 text-green-500" />
      case 'EMPLOYEE':
        return <Users className="h-5 w-5 text-gray-500" />
      case 'VIEWER':
        return <Eye className="h-5 w-5 text-yellow-500" />
      default:
        return <ShieldX className="h-5 w-5 text-red-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      case 'inactive':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
      case 'suspended':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  const formatStorage = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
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

  const getRelativeTime = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.username.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = selectedRole === 'all' || user.role === selectedRole
    const matchesStatus = selectedStatus === 'all' || user.status === selectedStatus
    const matchesDepartment = selectedDepartment === 'all' || user.department === selectedDepartment
    return matchesSearch && matchesRole && matchesStatus && matchesDepartment
  })

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const selectAllUsers = () => {
    setSelectedUsers(filteredUsers.map(user => user.id))
  }

  const clearSelection = () => {
    setSelectedUsers([])
  }

  const bulkUpdateStatus = (status: User['status']) => {
    setUsers(prev => prev.map(user => 
      selectedUsers.includes(user.id) ? { ...user, status } : user
    ))
    setSelectedUsers([])
  }

  const bulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedUsers.length} users?`)) {
      setUsers(prev => prev.filter(user => !selectedUsers.includes(user.id)))
      setSelectedUsers([])
    }
  }

  const toggleUserStatus = (userId: string) => {
    setUsers(prev => prev.map(user => 
      user.id === userId 
        ? { ...user, status: user.status === 'active' ? 'inactive' : 'active' }
        : user
    ))
  }

  const deleteUser = (userId: string) => {
    if (confirm('Are you sure you want to delete this user?')) {
      setUsers(prev => prev.filter(user => user.id !== userId))
    }
  }

  // Form validation
  const validateForm = () => {
    const errors: Record<string, string> = {}

    if (!newUser.firstName.trim()) errors.firstName = 'First name is required'
    if (!newUser.lastName.trim()) errors.lastName = 'Last name is required'
    if (!newUser.email.trim()) errors.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newUser.email)) errors.email = 'Invalid email format'
    if (!newUser.username.trim()) errors.username = 'Username is required'
    if (!newUser.password) errors.password = 'Password is required'
    else if (newUser.password.length < 8) errors.password = 'Password must be at least 8 characters'
    if (!newUser.confirmPassword) errors.confirmPassword = 'Please confirm password'
    else if (newUser.password !== newUser.confirmPassword) errors.confirmPassword = 'Passwords do not match'

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Create user function
  const handleCreateUser = async () => {
    if (!validateForm()) return

    setIsCreating(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))

      const createdUser: User = {
        id: Date.now().toString(),
        username: newUser.username,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        fullName: `${newUser.firstName} ${newUser.lastName}`,
        role: newUser.role,
        department: newUser.department,
        status: 'active',
        phone: newUser.phone || undefined,
        lastLogin: new Date(),
        createdAt: new Date(),
        permissions: getPermissionsForRole(newUser.role),
        twoFactorEnabled: false,
        emailVerified: true,
        loginAttempts: 0,
        storageUsed: 0,
        storageLimit: 536870912 // 512MB for new users
      }

      setUsers(prev => [...prev, createdUser])
      
      // Reset form
      setNewUser({
        firstName: '',
        lastName: '',
        email: '',
        username: '',
        role: 'EMPLOYEE',
        department: departments[0],
        phone: '',
        password: '',
        confirmPassword: ''
      })
      setFormErrors({})
      setShowCreateModal(false)
    } catch (error) {
      console.error('Error creating user:', error)
    } finally {
      setIsCreating(false)
    }
  }

  // Get permissions based on role
  const getPermissionsForRole = (role: User['role']): string[] => {
    switch (role) {
      case 'SUPER_ADMIN':
        return ['ALL']
      case 'ADMIN':
        return ['USER_MANAGE', 'DOCUMENT_MANAGE', 'ANALYTICS_VIEW', 'SYSTEM_CONFIG']
      case 'MANAGER':
        return ['DOCUMENT_MANAGE', 'TEAM_MANAGE', 'ANALYTICS_VIEW']
      case 'EMPLOYEE':
        return ['DOCUMENT_READ', 'DOCUMENT_CREATE', 'CHAT_USE']
      case 'VIEWER':
        return ['DOCUMENT_READ']
      default:
        return []
    }
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">User Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage users, roles, and permissions
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Add User
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="analytics-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Users</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {users.length}
              </p>
            </div>
          </div>
        </div>

        <div className="analytics-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <UserCheck className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Users</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {users.filter(u => u.status === 'active').length}
              </p>
            </div>
          </div>
        </div>

        <div className="analytics-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pending</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {users.filter(u => u.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>

        <div className="analytics-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
              <Shield className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Admins</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {users.filter(u => u.role === 'ADMIN' || u.role === 'SUPER_ADMIN').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="analytics-card">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 flex-1 min-w-[300px]">
            <Search className="h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input flex-1"
            />
          </div>

          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="input w-40"
          >
            <option value="all">All Roles</option>
            {roles.map(role => (
              <option key={role.name} value={role.name}>{role.name}</option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="input w-40"
          >
            <option value="all">All Status</option>
            {statuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="input w-40"
          >
            <option value="all">All Departments</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedUsers.length > 0 && (
        <div className="analytics-card">
          <div className="flex items-center justify-between">
            <span className="text-sm text-blue-600 dark:text-blue-400">
              {selectedUsers.length} users selected
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={selectAllUsers}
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
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    bulkUpdateStatus(e.target.value as User['status'])
                    e.target.value = ''
                  }
                }}
                className="input w-32 text-sm"
              >
                <option value="">Change Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
              <button
                onClick={bulkDelete}
                className="btn btn-sm btn-outline text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="analytics-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left p-4">
                  <input
                    type="checkbox"
                    checked={selectedUsers.length === filteredUsers.length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        selectAllUsers()
                      } else {
                        clearSelection()
                      }
                    }}
                    className="rounded border-gray-300"
                  />
                </th>
                <th className="text-left p-4 font-medium text-gray-900 dark:text-white">User</th>
                <th className="text-left p-4 font-medium text-gray-900 dark:text-white">Role</th>
                <th className="text-left p-4 font-medium text-gray-900 dark:text-white">Department</th>
                <th className="text-left p-4 font-medium text-gray-900 dark:text-white">Status</th>
                <th className="text-left p-4 font-medium text-gray-900 dark:text-white">Last Login</th>
                <th className="text-left p-4 font-medium text-gray-900 dark:text-white">Storage</th>
                <th className="text-left p-4 font-medium text-gray-900 dark:text-white">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filteredUsers.map((user) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => toggleUserSelection(user.id)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-medium">
                          {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {user.fullName}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {getRoleIcon(user.role)}
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {user.role}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-gray-900 dark:text-white">
                        {user.department}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {getRelativeTime(user.lastLogin)}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(user.lastLogin)}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {formatStorage(user.storageUsed)}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        of {formatStorage(user.storageLimit)}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedUser(user)
                            setShowEditModal(true)
                          }}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                        >
                          <Edit className="h-4 w-4 text-gray-500" />
                        </button>
                        <button
                          onClick={() => toggleUserStatus(user.id)}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                        >
                          {user.status === 'active' ? 
                            <Lock className="h-4 w-4 text-gray-500" /> : 
                            <Unlock className="h-4 w-4 text-gray-500" />
                          }
                        </button>
                        <button
                          onClick={() => deleteUser(user.id)}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Add New User
                  </h2>
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5 text-gray-500" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Personal Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Personal Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        First Name *
                      </label>
                      <input
                        type="text"
                        value={newUser.firstName}
                        onChange={(e) => setNewUser(prev => ({ ...prev, firstName: e.target.value }))}
                        className={`input ${formErrors.firstName ? 'border-red-500' : ''}`}
                        placeholder="Enter first name"
                      />
                      {formErrors.firstName && (
                        <p className="text-red-500 text-sm mt-1">{formErrors.firstName}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        value={newUser.lastName}
                        onChange={(e) => setNewUser(prev => ({ ...prev, lastName: e.target.value }))}
                        className={`input ${formErrors.lastName ? 'border-red-500' : ''}`}
                        placeholder="Enter last name"
                      />
                      {formErrors.lastName && (
                        <p className="text-red-500 text-sm mt-1">{formErrors.lastName}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Account Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Account Information
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={newUser.email}
                        onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                        className={`input ${formErrors.email ? 'border-red-500' : ''}`}
                        placeholder="Enter email address"
                      />
                      {formErrors.email && (
                        <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Username *
                      </label>
                      <input
                        type="text"
                        value={newUser.username}
                        onChange={(e) => setNewUser(prev => ({ ...prev, username: e.target.value }))}
                        className={`input ${formErrors.username ? 'border-red-500' : ''}`}
                        placeholder="Enter username"
                      />
                      {formErrors.username && (
                        <p className="text-red-500 text-sm mt-1">{formErrors.username}</p>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Password *
                        </label>
                        <input
                          type="password"
                          value={newUser.password}
                          onChange={(e) => setNewUser(prev => ({ ...prev, password: e.target.value }))}
                          className={`input ${formErrors.password ? 'border-red-500' : ''}`}
                          placeholder="Enter password"
                        />
                        {formErrors.password && (
                          <p className="text-red-500 text-sm mt-1">{formErrors.password}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Confirm Password *
                        </label>
                        <input
                          type="password"
                          value={newUser.confirmPassword}
                          onChange={(e) => setNewUser(prev => ({ ...prev, confirmPassword: e.target.value }))}
                          className={`input ${formErrors.confirmPassword ? 'border-red-500' : ''}`}
                          placeholder="Confirm password"
                        />
                        {formErrors.confirmPassword && (
                          <p className="text-red-500 text-sm mt-1">{formErrors.confirmPassword}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Role and Department */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Role & Department
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Role *
                      </label>
                      <select
                        value={newUser.role}
                        onChange={(e) => setNewUser(prev => ({ ...prev, role: e.target.value as User['role'] }))}
                        className="input"
                      >
                        <option value="VIEWER">Viewer</option>
                        <option value="EMPLOYEE">Employee</option>
                        <option value="MANAGER">Manager</option>
                        <option value="ADMIN">Admin</option>
                        <option value="SUPER_ADMIN">Super Admin</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Department *
                      </label>
                      <select
                        value={newUser.department}
                        onChange={(e) => setNewUser(prev => ({ ...prev, department: e.target.value }))}
                        className="input"
                      >
                        {departments.map(dept => (
                          <option key={dept} value={dept}>{dept}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Contact Information
                  </h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={newUser.phone}
                      onChange={(e) => setNewUser(prev => ({ ...prev, phone: e.target.value }))}
                      className="input"
                      placeholder="Enter phone number (optional)"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="btn btn-secondary"
                  disabled={isCreating}
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateUser}
                  className="btn btn-primary"
                  disabled={isCreating}
                >
                  {isCreating ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Creating User...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Create User
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
