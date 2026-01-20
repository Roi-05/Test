import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { Menu, X, Plus, Bell, User, LogOut, Sun, Moon } from 'lucide-react'
import { useState } from 'react'
import { useThemeStore } from '../stores/themeStore'
import { useEffect } from 'react'
import { useNotificationsStore } from '../stores/notificationsStore'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore()
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { theme, toggle } = useThemeStore()
  const { unread, load, connect } = useNotificationsStore()

  useEffect(() => {
    if (isAuthenticated) {
      load().catch(() => {})
      connect()
    }
  }, [isAuthenticated])

  const handleLogout = () => {
    logout()
    navigate('/')
    setIsMobileMenuOpen(false)
  }

  return (
    <nav className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">CS</span>
              </div>
              <span className="text-xl font-bold text-secondary-900 dark:text-gray-100">
                CrowdSolve
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/problems"
              className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Problems
            </Link>
            
            {isAuthenticated && (
              <>
                <Link
                  to="/problems/create"
                  className="btn btn-primary btn-sm flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Report Problem</span>
                </Link>
                
                <Link
                  to="/notifications"
                  className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white p-2 rounded-md transition-colors relative"
                >
                  <Bell className="w-5 h-5" />
                  {unread > 0 && (
                    <span className="absolute -top-1 -right-1 text-[10px] bg-red-600 text-white rounded-full px-1.5 py-0.5">
                      {unread}
                    </span>
                  )}
                </Link>
              </>
            )}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <button
              onClick={toggle}
              className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white p-2 rounded-md transition-colors"
              title="Toggle theme"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <Link
                  to="/profile"
                  className="flex items-center space-x-2 text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>{user?.username}</span>
                </Link>
                
                {user?.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    className="text-secondary-600 hover:text-secondary-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    Admin
                  </Link>
                )}
                
                <button
                  onClick={handleLogout}
                  className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white p-2 rounded-md transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-secondary-600 hover:text-secondary-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white p-2 rounded-md transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-gray-200 dark:border-gray-800">
              <Link
                to="/problems"
                className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Problems
              </Link>
              
              {isAuthenticated ? (
                <>
                  <Link
                    to="/problems/create"
                    className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Report Problem
                  </Link>
                  
                  <Link
                    to="/notifications"
                    className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Notifications
                  </Link>
                  
                  <Link
                    to="/profile"
                    className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  
                  {user?.role === 'ADMIN' && (
                    <Link
                      to="/admin"
                      className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  
                  <button
                    onClick={handleLogout}
                    className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white block w-full text-left px-3 py-2 rounded-md text-base font-medium"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  
                  <Link
                    to="/register"
                    className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
