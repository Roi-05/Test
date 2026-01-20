import { Link } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { MapPin, Users, Lightbulb, TrendingUp } from 'lucide-react'

export default function HomePage() {
  const { isAuthenticated } = useAuthStore()

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-secondary-900 mb-6 dark:text-white">
              Solve Problems
              <span className="text-primary-600 block">Together</span>
            </h1>
            <p className="text-xl text-secondary-600 mb-8 max-w-3xl mx-auto">
              Report local issues, propose solutions, and work with your community 
              to make your neighborhood a better place to live.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/problems"
                className="btn btn-primary btn-lg"
              >
                Browse Problems
              </Link>
              {isAuthenticated ? (
                <Link
                  to="/problems/create"
                  className="btn btn-outline btn-lg"
                >
                  Report a Problem
                </Link>
              ) : (
                <Link
                  to="/register"
                  className="btn btn-outline btn-lg"
                >
                  Get Started
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-secondary-900 dark:text-gray-100 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-secondary-600 dark:text-gray-300 max-w-2xl mx-auto">
              Our platform makes it easy to identify, discuss, and solve community problems
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <MapPin className="w-8 h-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-secondary-900 dark:text-gray-100 mb-4">
                Report Issues
              </h3>
              <p className="text-secondary-600 dark:text-gray-300">
                Document problems in your area with photos, descriptions, and location data
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-secondary-900 dark:text-gray-100 mb-4">
                Community Input
              </h3>
              <p className="text-secondary-600 dark:text-gray-300">
                Get feedback, suggestions, and support from your neighbors and local experts
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Lightbulb className="w-8 h-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-secondary-900 dark:text-gray-100 mb-4">
                Propose Solutions
              </h3>
              <p className="text-secondary-600 dark:text-gray-300">
                Share your ideas and work together to implement effective solutions
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-secondary-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">1,234</div>
              <div className="text-secondary-600">Problems Reported</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">567</div>
              <div className="text-secondary-600">Solutions Proposed</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">89</div>
              <div className="text-secondary-600">Problems Resolved</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">2,456</div>
              <div className="text-secondary-600">Active Users</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Join thousands of community members working together to solve local problems
          </p>
          {isAuthenticated ? (
            <Link
              to="/problems/create"
              className="btn bg-white text-primary-600 hover:bg-primary-50 btn-lg dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
            >
              Report Your First Problem
            </Link>
          ) : (
            <Link
              to="/register"
              className="btn bg-white text-primary-600 hover:bg-primary-50 btn-lg"
            >
              Join the Community
            </Link>
          )}
        </div>
      </section>
    </div>
  )
}
