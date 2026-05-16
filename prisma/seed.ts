import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create users
  const adminHash = await bcrypt.hash('Admin@1234', 12);
  const memberHash = await bcrypt.hash('Member@1234', 12);
  const user3Hash = await bcrypt.hash('User3@1234', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@teamtask.com' },
    update: {},
    create: {
      name: 'Alex Johnson',
      email: 'admin@teamtask.com',
      password: adminHash,
      role: 'ADMIN'
    }
  });

  const member = await prisma.user.upsert({
    where: { email: 'member@teamtask.com' },
    update: {},
    create: {
      name: 'Sarah Chen',
      email: 'member@teamtask.com',
      password: memberHash,
      role: 'MEMBER'
    }
  });

  const user3 = await prisma.user.upsert({
    where: { email: 'user3@teamtask.com' },
    update: {},
    create: {
      name: 'Marcus Williams',
      email: 'user3@teamtask.com',
      password: user3Hash,
      role: 'MEMBER'
    }
  });

  console.log('✓ Created 3 users');

  // Create projects
  let websiteProject = await prisma.project.findFirst({
    where: { title: 'Website Redesign' }
  });

  if (!websiteProject) {
    websiteProject = await prisma.project.create({
      data: {
        title: 'Website Redesign',
        description: 'Complete redesign of the marketing website with improved UX and conversion optimization.',
        createdBy: admin.id,
        members: {
          create: [
            { userId: admin.id, role: 'ADMIN' },
            { userId: member.id, role: 'MEMBER' },
            { userId: user3.id, role: 'MEMBER' }
          ]
        }
      }
    });
  }

  let appProject = await prisma.project.findFirst({
    where: { title: 'Mobile App Launch' }
  });

  if (!appProject) {
    appProject = await prisma.project.create({
      data: {
        title: 'Mobile App Launch',
        description: 'Launch native iOS and Android applications with feature parity to web platform.',
        createdBy: admin.id,
        members: {
          create: [
            { userId: admin.id, role: 'ADMIN' },
            { userId: user3.id, role: 'MEMBER' }
          ]
        }
      }
    });
  }

  let docProject = await prisma.project.findFirst({
    where: { title: 'Documentation' }
  });

  if (!docProject) {
    docProject = await prisma.project.create({
      data: {
        title: 'Documentation',
        description: 'Create comprehensive API documentation and user guides for developers.',
        createdBy: admin.id,
        members: {
          create: [
            { userId: admin.id, role: 'ADMIN' },
            { userId: member.id, role: 'MEMBER' }
          ]
        }
      }
    });
  }

  console.log('✓ Created 3 projects');

  // Create tasks for Website Redesign
  await prisma.task.deleteMany({ where: { projectId: websiteProject.id } });
  await prisma.task.createMany({
    data: [
      {
        title: 'Design new homepage hero',
        description: 'Create compelling hero section with CTAs for conversion optimization.',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        assignedTo: member.id,
        projectId: websiteProject.id,
        createdBy: admin.id
      },
      {
        title: 'Update brand colors and typography',
        description: 'Implement new design system with updated color palette and font hierarchy.',
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
        assignedTo: user3.id,
        projectId: websiteProject.id,
        createdBy: admin.id
      },
      {
        title: 'Create responsive layouts',
        description: 'Ensure all pages are fully responsive across mobile, tablet, and desktop.',
        status: 'COMPLETED',
        priority: 'HIGH',
        dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        assignedTo: member.id,
        projectId: websiteProject.id,
        createdBy: admin.id
      },
      {
        title: 'Implement contact form',
        description: 'Build and integrate contact form with email notifications.',
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        assignedTo: user3.id,
        projectId: websiteProject.id,
        createdBy: admin.id
      },
      {
        title: 'Performance optimization',
        description: 'Optimize images, implement lazy loading, and improve Core Web Vitals.',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        assignedTo: member.id,
        projectId: websiteProject.id,
        createdBy: admin.id
      }
    ]
  });

  // Create tasks for Mobile App Launch
  await prisma.task.deleteMany({ where: { projectId: appProject.id } });
  await prisma.task.createMany({
    data: [
      {
        title: 'Setup iOS development environment',
        description: 'Configure Xcode, provisioning profiles, and build pipeline.',
        status: 'COMPLETED',
        priority: 'HIGH',
        dueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        assignedTo: user3.id,
        projectId: appProject.id,
        createdBy: admin.id
      },
      {
        title: 'Implement authentication flow',
        description: 'Build login, signup, and password reset screens with biometric support.',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        assignedTo: user3.id,
        projectId: appProject.id,
        createdBy: admin.id
      },
      {
        title: 'Create dashboard UI',
        description: 'Design and implement main dashboard with widgets and animations.',
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        assignedTo: admin.id,
        projectId: appProject.id,
        createdBy: admin.id
      },
      {
        title: 'Setup Firebase analytics',
        description: 'Configure analytics, crash reporting, and performance monitoring.',
        status: 'TODO',
        priority: 'LOW',
        dueDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
        assignedTo: user3.id,
        projectId: appProject.id,
        createdBy: admin.id
      }
    ]
  });

  // Create tasks for Documentation
  await prisma.task.deleteMany({ where: { projectId: docProject.id } });
  await prisma.task.createMany({
    data: [
      {
        title: 'Write API reference docs',
        description: 'Document all endpoints with examples and error codes.',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        assignedTo: member.id,
        projectId: docProject.id,
        createdBy: admin.id
      },
      {
        title: 'Create getting started guide',
        description: 'Write step-by-step tutorial for new users and developers.',
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
        assignedTo: member.id,
        projectId: docProject.id,
        createdBy: admin.id
      },
      {
        title: 'Setup documentation site',
        description: 'Deploy documentation portal with search and versioning.',
        status: 'COMPLETED',
        priority: 'HIGH',
        dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        assignedTo: admin.id,
        projectId: docProject.id,
        createdBy: admin.id
      }
    ]
  });

  console.log('✓ Created 12 tasks');

  // Create activity logs
  await prisma.activityLog.deleteMany({});
  await prisma.activityLog.createMany({
    data: [
      {
        action: 'Created project Website Redesign',
        userId: admin.id,
        projectId: websiteProject.id
      },
      {
        action: 'Added Sarah Chen to Website Redesign project',
        userId: admin.id,
        projectId: websiteProject.id
      },
      {
        action: 'Started design new homepage hero',
        userId: member.id,
        projectId: websiteProject.id
      },
      {
        action: 'Completed responsive layouts',
        userId: member.id,
        projectId: websiteProject.id
      },
      {
        action: 'Created project Mobile App Launch',
        userId: admin.id,
        projectId: appProject.id
      },
      {
        action: 'Completed iOS development environment setup',
        userId: user3.id,
        projectId: appProject.id
      },
      {
        action: 'Started implementation of authentication flow',
        userId: user3.id,
        projectId: appProject.id
      }
    ]
  });

  console.log('✓ Created activity logs');
  console.log('\n✅ Database seeding completed!\n');
  console.log('📋 Demo Credentials:');
  console.log('   Admin:  admin@teamtask.com / Admin@1234');
  console.log('   Member: member@teamtask.com / Member@1234');
  console.log('   User 3: user3@teamtask.com / User3@1234\n');
}

main()
  .catch((error) => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
