# Team Task Manager

A full-stack SaaS task management MVP built with Next.js 15 App Router, Prisma, PostgreSQL, JWT auth, and a modern Tailwind UI.

## Features

- Signup, login, logout, persistent sessions with HTTP-only JWT cookies
- Role-based access control: `ADMIN` and `MEMBER`
- Projects, tasks, member management, and activity logs
- Dashboard analytics, project progress and task filters
- Responsive UI built with TailwindCSS and shadcn-style components
- API routes with Zod validation and robust error handling

## Setup

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` to your PostgreSQL database.
3. Set `JWT_SECRET` to a long random string.
4. Install dependencies:
   ```bash
   npm install
   ```
5. Push Prisma schema and generate client:
   ```bash
   npx prisma db push
   npx prisma generate
   ```
6. Seed sample data:
   ```bash
   npm run prisma:seed
   ```
7. Run development server:
   ```bash
   npm run dev
   ```

## Available Scripts

- `npm run dev` - start the development server
- `npm run build` - build the app for production
- `npm run start` - run the production server
- `npm run prisma:dbpush` - sync schema to database
- `npm run prisma:seed` - insert seed data

## API Endpoints

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:id`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `POST /api/projects/:id/members`
- `DELETE /api/projects/:id/members/:memberId`
