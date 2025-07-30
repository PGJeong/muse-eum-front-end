import React from 'react'
import { Link } from 'react-router-dom'

interface NavLinkProps {
  to: string
  children: React.ReactNode
  className?: string
  onClick?: () => void
  isMobile?: boolean
}

const NavLink: React.FC<NavLinkProps> = ({ 
  to, 
  children, 
  className = '', 
  onClick,
  isMobile = false 
}) => {
  const baseClasses = isMobile
    ? "block px-3 py-2 rounded-lg text-base font-medium text-gray-700 hover:text-purple-600 hover:bg-purple-50 transition-all duration-200"
    : "text-gray-700 hover:text-purple-600 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-purple-50"

  const combinedClassName = `${baseClasses} ${className}`.trim()

  return (
    <Link
      to={to}
      className={combinedClassName}
      onClick={onClick}
    >
      {children}
    </Link>
  )
}

export default NavLink 