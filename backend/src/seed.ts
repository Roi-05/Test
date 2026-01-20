import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@crowdsolve.com' },
    update: {},
    create: {
      email: 'admin@crowdsolve.com',
      username: 'admin',
      password: adminPassword,
      role: 'ADMIN',
      bio: 'Platform administrator',
    },
  })

  // Create moderator user
  const moderatorPassword = await bcrypt.hash('moderator123', 12)
  const moderator = await prisma.user.upsert({
    where: { email: 'moderator@crowdsolve.com' },
    update: {},
    create: {
      email: 'moderator@crowdsolve.com',
      username: 'moderator',
      password: moderatorPassword,
      role: 'MODERATOR',
      bio: 'Community moderator',
    },
  })

  // Create regular users
  const user1Password = await bcrypt.hash('user123', 12)
  const user1 = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      email: 'john@example.com',
      username: 'john_doe',
      password: user1Password,
      bio: 'Local community member',
      location: 'Downtown',
    },
  })

  const user2Password = await bcrypt.hash('user123', 12)
  const user2 = await prisma.user.upsert({
    where: { email: 'jane@example.com' },
    update: {},
    create: {
      email: 'jane@example.com',
      username: 'jane_smith',
      password: user2Password,
      bio: 'Neighborhood advocate',
      location: 'Oakwood',
    },
  })

  const user3Password = await bcrypt.hash('user123', 12)
  const user3 = await prisma.user.upsert({
    where: { email: 'mike@example.com' },
    update: {},
    create: {
      email: 'mike@example.com',
      username: 'mike_wilson',
      password: user3Password,
      bio: 'Community organizer',
      location: 'Riverside',
    },
  })

  // Create sample problems
  const problem1 = await prisma.problem.create({
    data: {
      title: 'Broken Street Light on Main Street',
      description: 'The street light at the intersection of Main and Oak has been out for over a week, making it dangerous for pedestrians at night. This is a safety concern for the community.',
      status: 'OPEN',
      location: 'Main Street & Oak Avenue',
      latitude: 40.7128,
      longitude: -74.0060,
      tags: JSON.stringify(['infrastructure', 'safety', 'lighting']),
      images: JSON.stringify([]),
      authorId: user1.id,
    },
  })

  const problem2 = await prisma.problem.create({
    data: {
      title: 'Pothole on Elm Street',
      description: 'Large pothole causing damage to vehicles. Needs immediate attention before it gets worse.',
      status: 'IN_PROGRESS',
      location: 'Elm Street, between 1st and 2nd Avenue',
      latitude: 40.7589,
      longitude: -73.9851,
      tags: JSON.stringify(['infrastructure', 'roads', 'safety']),
      images: JSON.stringify([]),
      authorId: user2.id,
    },
  })

  const problem3 = await prisma.problem.create({
    data: {
      title: 'Garbage Collection Issues',
      description: 'Garbage hasn\'t been collected for two weeks in our neighborhood. This is causing health and sanitation concerns.',
      status: 'RESOLVED',
      location: 'Oakwood Subdivision',
      latitude: 40.7505,
      longitude: -73.9934,
      tags: JSON.stringify(['sanitation', 'services']),
      images: JSON.stringify([]),
      authorId: user3.id,
    },
  })

  const problem4 = await prisma.problem.create({
    data: {
      title: 'Damaged Sidewalk on Park Avenue',
      description: 'Several sections of the sidewalk are cracked and uneven, creating a tripping hazard for pedestrians.',
      status: 'OPEN',
      location: 'Park Avenue, 100-200 block',
      latitude: 40.7489,
      longitude: -73.9857,
      tags: JSON.stringify(['infrastructure', 'safety', 'sidewalks']),
      images: JSON.stringify([]),
      authorId: user1.id,
    },
  })

  // Create sample solutions
  const solution1 = await prisma.solution.create({
    data: {
      title: 'Contact City Maintenance Department',
      description: 'Report the broken street light to the city maintenance department. They have a 24/7 hotline for infrastructure issues.',
      status: 'PENDING',
      images: JSON.stringify([]),
      problemId: problem1.id,
      authorId: user2.id,
    },
  })

  const solution2 = await prisma.solution.create({
    data: {
      title: 'Temporary Fix with Community Resources',
      description: 'Organize a community effort to install temporary lighting while waiting for city response. We can use solar-powered lights as a temporary measure.',
      status: 'PENDING',
      images: JSON.stringify([]),
      problemId: problem1.id,
      authorId: user3.id,
    },
  })

  const solution3 = await prisma.solution.create({
    data: {
      title: 'Report to Department of Transportation',
      description: 'File a formal complaint with the DOT about the pothole. Include photos and exact location coordinates.',
      status: 'ACCEPTED',
      images: JSON.stringify([]),
      problemId: problem2.id,
      authorId: user1.id,
    },
  })

  // Create sample comments
  await prisma.comment.createMany({
    data: [
      {
        content: 'I\'ve noticed this too. It\'s been getting worse over the past few days.',
        problemId: problem1.id,
        authorId: user2.id,
      },
      {
        content: 'Thanks for reporting this. I\'ll contact the city maintenance department.',
        problemId: problem1.id,
        authorId: user3.id,
      },
      {
        content: 'Great solution! I can help with the temporary lighting installation.',
        solutionId: solution2.id,
        authorId: user1.id,
      },
      {
        content: 'The DOT has been notified. They said they\'ll send someone within 48 hours.',
        problemId: problem2.id,
        authorId: user2.id,
      },
    ],
  })

  // Create sample votes
  await prisma.vote.createMany({
    data: [
      { type: 'upvote', problemId: problem1.id, userId: user2.id },
      { type: 'upvote', problemId: problem1.id, userId: user3.id },
      { type: 'upvote', problemId: problem2.id, userId: user1.id },
      { type: 'upvote', problemId: problem2.id, userId: user3.id },
      { type: 'upvote', problemId: problem3.id, userId: user1.id },
      { type: 'upvote', problemId: problem3.id, userId: user2.id },
      { type: 'upvote', solutionId: solution1.id, userId: user1.id },
      { type: 'upvote', solutionId: solution2.id, userId: user2.id },
      { type: 'upvote', solutionId: solution3.id, userId: user3.id },
    ],
  })

  // Create sample notifications
  await prisma.notification.createMany({
    data: [
      {
        title: 'New Problem Reported',
        message: 'A new problem has been reported in your area: "Broken Street Light on Main Street"',
        type: 'problem_created',
        userId: user2.id,
      },
      {
        title: 'Solution Proposed',
        message: 'A solution has been proposed for "Broken Street Light on Main Street"',
        type: 'solution_proposed',
        userId: user1.id,
      },
      {
        title: 'Vote Received',
        message: 'Your solution received a new vote',
        type: 'vote_received',
        userId: user2.id,
      },
    ],
  })

  // Create sample flags
  await prisma.flag.create({
    data: {
      reason: 'Inappropriate content',
      details: 'Contains offensive language',
      problemId: problem4.id,
      userId: moderator.id,
    },
  })

  console.log('✅ Database seeded successfully!')
  console.log('👤 Admin user: admin@crowdsolve.com / admin123')
  console.log('👤 Moderator user: moderator@crowdsolve.com / moderator123')
  console.log('👤 Regular users: john@example.com, jane@example.com, mike@example.com / user123')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
