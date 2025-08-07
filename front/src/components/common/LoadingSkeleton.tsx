// src/components/common/LoadingSkeleton.tsx

import React from 'react'

interface LoadingSkeletonProps {
  count?: number
  gridCols?: string
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  count = 8,
  gridCols = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
}) => {
  return (
    <div className={`grid ${gridCols} gap-6`}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse"
        >
          <div className="w-full h-48 bg-gray-300"></div>
          <div className="p-4">
            <div className="h-4 bg-gray-300 rounded mb-2"></div>
            <div className="h-3 bg-gray-300 rounded mb-2"></div>
            <div className="h-3 bg-gray-300 rounded w-3/4"></div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default LoadingSkeleton
