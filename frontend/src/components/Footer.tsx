import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-secondary-50 dark:bg-gray-900 border-t border-secondary-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">CS</span>
              </div>
              <span className="text-xl font-bold text-secondary-900 dark:text-gray-100">
                CrowdSolve
              </span>
            </div>
            <p className="text-secondary-600 dark:text-gray-300 text-sm max-w-md">
              A community-driven platform for reporting and solving local problems. 
              Together, we can make our neighborhoods better places to live.
            </p>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-secondary-900 dark:text-gray-100 uppercase tracking-wider mb-4">
              Platform
            </h3>
            <ul className="space-y-2">
              <li>
                <Link to="/problems" className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white text-sm transition-colors">
                  Browse Problems
                </Link>
              </li>
              <li>
                <Link to="/problems/create" className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white text-sm transition-colors">
                  Report Problem
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white text-sm transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-secondary-900 dark:text-gray-100 uppercase tracking-wider mb-4">
              Support
            </h3>
            <ul className="space-y-2">
              <li>
                <Link to="/help" className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white text-sm transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white text-sm transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white text-sm transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-secondary-600 dark:text-gray-300 hover:text-secondary-900 dark:hover:text-white text-sm transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-secondary-200 dark:border-gray-800">
          <p className="text-center text-secondary-500 dark:text-gray-400 text-sm">
            © 2024 CrowdSolve. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
