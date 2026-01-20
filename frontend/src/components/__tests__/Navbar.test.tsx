import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from 'react-query'
import Navbar from '../Navbar'
import { useAuthStore } from '../../stores/authStore'

// Mock the auth store
jest.mock('../../stores/authStore')

const mockUseAuthStore = useAuthStore as jest.MockedFunction<typeof useAuthStore>

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
})

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </QueryClientProvider>
  )
}

describe('Navbar', () => {
  beforeEach(() => {
    mockUseAuthStore.mockReturnValue({
      user: null,
      isAuthenticated: false,
      logout: jest.fn(),
    } as any)
  })

  it('renders logo and navigation links', () => {
    renderWithProviders(<Navbar />)
    
    expect(screen.getByText('CrowdSolve')).toBeInTheDocument()
    expect(screen.getByText('Problems')).toBeInTheDocument()
    expect(screen.getByText('Login')).toBeInTheDocument()
    expect(screen.getByText('Sign Up')).toBeInTheDocument()
  })

  it('shows user menu when authenticated', () => {
    mockUseAuthStore.mockReturnValue({
      user: {
        id: '1',
        email: 'test@example.com',
        username: 'testuser',
        role: 'USER',
        createdAt: '2024-01-01T00:00:00Z',
      },
      isAuthenticated: true,
      logout: jest.fn(),
    } as any)

    renderWithProviders(<Navbar />)
    
    expect(screen.getByText('testuser')).toBeInTheDocument()
    expect(screen.getByText('Report Problem')).toBeInTheDocument()
  })

  it('shows admin link for admin users', () => {
    mockUseAuthStore.mockReturnValue({
      user: {
        id: '1',
        email: 'admin@example.com',
        username: 'admin',
        role: 'ADMIN',
        createdAt: '2024-01-01T00:00:00Z',
      },
      isAuthenticated: true,
      logout: jest.fn(),
    } as any)

    renderWithProviders(<Navbar />)
    
    expect(screen.getByText('Admin')).toBeInTheDocument()
  })
})
