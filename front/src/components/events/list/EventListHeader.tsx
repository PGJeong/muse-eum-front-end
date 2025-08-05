// src/components/events/list/EventListHeader.tsx

import React from 'react'
import { Link } from 'react-router-dom'

interface EventListHeaderProps {
  title: string
  showCreateButton?: boolean
  createButtonText?: string
  createButtonPath?: string
}

const EventListHeader: React.FC<EventListHeaderProps> = ({
  title,
  showCreateButton = true,
  createButtonText = '생성',
  createButtonPath = '/events/create',
}) => {
  return (
    <div className="flex justify-between items-center mb-8">
      <h1 className="text-3xl font-bold">{title}</h1>
      {showCreateButton && (
        <Link
          to={createButtonPath}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center text-sm"
        >
          <svg
            className="w-4 h-4 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          {createButtonText}
        </Link>
      )}
    </div>
  )
}

export default EventListHeader
