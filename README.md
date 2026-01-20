# CrowdSolve - Crowdsourced Problem Solver

A full-stack web application that enables communities to report, discuss, and solve local problems collaboratively.

## 🚀 Features

### Core Functionality
- **User Authentication**: JWT-based auth with access & refresh tokens
- **Problem Reporting**: Create detailed problem reports with location, tags, and images
- **Solution Proposals**: Community members can propose and vote on solutions
- **Comment System**: Threaded discussions on problems and solutions
- **Voting System**: Upvote/downvote problems and solutions
- **Search & Filtering**: Find problems by tags, location, status, and keywords
- **Notifications**: In-app notifications for relevant updates
- **Moderation**: Flagging system with admin moderation tools
- **Analytics Dashboard**: Admin analytics and community insights

### Technical Features
- **Mobile-First Design**: Responsive UI with Tailwind CSS
- **Real-time Updates**: Optimistic UI for votes and proposals
- **Image Upload**: Support for multiple image attachments
- **Geolocation**: Optional GPS coordinates for precise location mapping
- **Role-Based Access**: User, Moderator, and Admin roles
- **API Documentation**: Swagger/OpenAPI documentation
- **Testing**: Unit and integration tests
- **Docker Support**: Containerized development and deployment

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **React Router** for navigation
- **Zustand** for state management
- **React Query** for data fetching
- **React Hook Form** + **Zod** for forms and validation
- **Tailwind CSS** for styling
- **Vitest** + **Testing Library** for testing

### Backend
- **Node.js** + **Express** with TypeScript
- **PostgreSQL** database
- **Prisma** ORM
- **JWT** authentication
- **Swagger** for API documentation
- **Jest** for testing

### DevOps
- **Docker** + **Docker Compose**
- **ESLint** + **Prettier** for code quality
- **Husky** for git hooks

## 📁 Project Structure

```
crowdsourced-problem-solver/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── stores/         # Zustand stores
│   │   ├── api/            # API client and endpoints
│   │   ├── test/           # Test utilities
│   │   └── main.tsx        # App entry point
│   ├── public/             # Static assets
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── Dockerfile
├── backend/                 # Express backend
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Express middleware
│   │   ├── lib/            # Utilities and configs
│   │   └── index.ts        # Server entry point
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml      # Development environment
├── package.json           # Root package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Docker and Docker Compose
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd crowdsourced-problem-solver
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend && npm install

# Install backend dependencies
cd ../backend && npm install
```

### 3. Set Up Environment Variables
```bash
# Copy environment template
cp backend/env.example backend/.env

# Edit the .env file with your configuration
nano backend/.env
```

Required environment variables:
```env
DATABASE_URL="postgresql://crowdsolve_user:crowdsolve_password@localhost:5432/crowdsolve_db?schema=public"
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-here"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

### 4. Start Development Environment
```bash
# Start database and Redis with Docker
npm run docker:up

# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:push

# Seed the database with sample data
npm run db:seed

# Start both frontend and backend in development mode
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Documentation: http://localhost:5000/api-docs

## 🗄️ Database Schema

### Core Models

#### User
- Authentication and profile information
- Role-based access (USER, MODERATOR, ADMIN)
- Activity tracking

#### Problem
- Community issues with location data
- Status tracking (OPEN, IN_PROGRESS, RESOLVED, CLOSED)
- Tagging system for categorization
- Image attachments support

#### Solution
- Proposed solutions to problems
- Status tracking (PENDING, ACCEPTED, REJECTED)
- Voting and commenting system

#### Comment
- Threaded discussions on problems and solutions
- Nested comment support

#### Vote
- Upvote/downvote system for problems and solutions
- One vote per user per item

#### Notification
- In-app notifications for user activity
- Real-time updates

#### Flag
- Content moderation system
- Admin review workflow

## 🔧 Development Commands

### Root Level Commands
```bash
npm run dev          # Start both frontend and backend
npm run build        # Build both applications
npm run test         # Run all tests
npm run lint         # Lint all code
npm run format       # Format code with Prettier
npm run docker:up    # Start Docker services
npm run docker:down  # Stop Docker services
```

### Frontend Commands
```bash
cd frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run test         # Run tests
npm run test:ui      # Run tests with UI
npm run test:coverage # Run tests with coverage
npm run lint         # Lint code
```

### Backend Commands
```bash
cd backend
npm run dev          # Start development server
npm run build        # Build TypeScript
npm run start        # Start production server
npm run test         # Run tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Run tests with coverage
npm run lint         # Lint code
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:migrate   # Run database migrations
npm run db:seed      # Seed database with sample data
npm run db:studio    # Open Prisma Studio
```

## 🧪 Testing

### Frontend Testing
- **Unit Tests**: Component testing with Vitest + Testing Library
- **Test Location**: `frontend/src/components/__tests__/`
- **Run Tests**: `npm run test`

### Backend Testing
- **Integration Tests**: API endpoint testing with Jest + Supertest
- **Test Location**: `backend/src/routes/__tests__/`
- **Run Tests**: `npm run test`

### Test Coverage
```bash
# Frontend coverage
cd frontend && npm run test:coverage

# Backend coverage
cd backend && npm run test:coverage
```

## 🐳 Docker Deployment

### Development
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production
```bash
# Build and run production containers
docker-compose -f docker-compose.prod.yml up -d
```

## 📚 API Documentation

The API is fully documented with Swagger/OpenAPI. Once the backend is running, visit:
- **Swagger UI**: http://localhost:5000/api-docs

### Key Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

#### Problems
- `GET /api/problems` - List problems with filtering
- `GET /api/problems/:id` - Get problem details
- `POST /api/problems` - Create new problem
- `PUT /api/problems/:id` - Update problem
- `DELETE /api/problems/:id` - Delete problem

#### Solutions
- `POST /api/solutions` - Create solution
- `PUT /api/solutions/:id` - Update solution
- `DELETE /api/solutions/:id` - Delete solution

#### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/activity` - Get user activity

#### Admin
- `GET /api/admin/dashboard` - Admin dashboard data
- `GET /api/admin/users` - List all users
- `GET /api/admin/problems` - List all problems
- `GET /api/admin/flags` - List moderation flags

## 🚀 Deployment

### Vercel (Frontend)
1. Connect your GitHub repository to Vercel
2. Set build command: `cd frontend && npm run build`
3. Set output directory: `frontend/dist`
4. Add environment variables for API URL

### Render/Heroku (Backend)
1. Create new web service
2. Connect GitHub repository
3. Set build command: `cd backend && npm run build`
4. Set start command: `cd backend && npm start`
5. Add PostgreSQL database
6. Set environment variables

### Environment Variables for Production
```env
DATABASE_URL="your-production-database-url"
JWT_SECRET="your-production-jwt-secret"
JWT_REFRESH_SECRET="your-production-refresh-secret"
NODE_ENV="production"
FRONTEND_URL="https://your-frontend-domain.com"
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write tests for new features
- Use conventional commit messages
- Ensure code passes linting and formatting
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React team for the amazing framework
- Vite team for the fast build tool
- Tailwind CSS for the utility-first CSS framework
- Prisma team for the excellent ORM
- All open-source contributors

## 📞 Support

For support, email support@crowdsolve.com or create an issue in the GitHub repository.

---

**Happy Problem Solving! 🎉**
