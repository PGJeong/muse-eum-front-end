import React from 'react'
import { getUserRole } from '@/utils/role'
import type { User } from '@/types/auth'

interface UserInfoProps {
  user: User
  isMobile?: boolean
}

const UserInfo: React.FC<UserInfoProps> = ({ user, isMobile = false }) => {
  if (isMobile) {
    return (
      <div className="px-3 py-2">
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">안녕하세요,</span>
          <span className="text-sm font-medium text-purple-600">{user?.name}</span>
        </div>
        <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full mt-1 inline-block">
          {getUserRole(user)}
        </span>
      </div>
    )
  }

  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm text-gray-600">안녕하세요,</span>
      <span className="text-sm font-medium text-purple-600">{user?.name}</span>
      <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
        {getUserRole(user)}
      </span>
    </div>
  )
}

export default UserInfo 