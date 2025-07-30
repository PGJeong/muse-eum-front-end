import React from 'react'
import { Link } from 'react-router-dom'

const Logo: React.FC = () => {
  return (
    <Link to="/" className="flex items-center group">
      <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
        <span className="text-white font-bold text-lg">M</span>
      </div>
      <span className="ml-3 text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
        Museeum
      </span>
    </Link>
  )
}

export default Logo 