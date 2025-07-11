# Replit.md

## Overview

This is a full-stack chore management application built with a React frontend and Express.js backend. The application allows parents to assign chores to kids, track completion status, and manage a point-based reward system. It features a modern UI built with shadcn/ui components and Tailwind CSS, with data persistence using Drizzle ORM and PostgreSQL.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application follows a monorepo structure with clear separation between client and server code:

- **Frontend**: React SPA with TypeScript, using Vite as the build tool
- **Backend**: Express.js REST API with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **UI Framework**: shadcn/ui components with Radix UI primitives and Tailwind CSS
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for client-side routing

## Key Components

### Frontend Architecture
- **Component Library**: Comprehensive shadcn/ui component set with customizable themes
- **State Management**: TanStack Query handles all server state, local state for authentication
- **Styling**: Tailwind CSS with CSS variables for theming
- **Authentication**: Simple role-based authentication with localStorage persistence
- **Forms**: React Hook Form with Zod validation integration

### Backend Architecture
- **API Structure**: RESTful endpoints for users and chores management
- **Data Layer**: Abstracted storage interface with in-memory implementation
- **Request Handling**: Express middleware for logging and error handling
- **Validation**: Zod schemas for runtime type checking

### Database Schema
- **Users Table**: Stores user information (name, role, points)
- **Chores Table**: Stores chore assignments with status tracking and approval workflow
- **Relationships**: Foreign key relationships between users and chores

## Data Flow

1. **User Authentication**: Simple role switching (parent/kid) stored in localStorage
2. **Chore Management**: 
   - Parents create and assign chores to kids
   - Kids mark chores as completed
   - Parents approve/reject completed chores
   - Points are awarded upon approval
3. **Real-time Updates**: TanStack Query provides optimistic updates and cache invalidation
4. **Status Workflow**: pending → completed → approved/rejected

## External Dependencies

### Core Framework Dependencies
- **React 18**: Frontend framework with modern hooks
- **Express.js**: Backend web framework
- **Drizzle ORM**: Type-safe PostgreSQL ORM
- **@neondatabase/serverless**: PostgreSQL connection for serverless environments

### UI Dependencies
- **@radix-ui/***: Accessible component primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library
- **class-variance-authority**: Component variant system

### Development Tools
- **TypeScript**: Type safety across the stack
- **Vite**: Fast frontend build tool with HMR
- **ESBuild**: Backend bundling for production

## Deployment Strategy

### Development
- **Frontend**: Vite dev server with HMR and React refresh
- **Backend**: tsx for TypeScript execution with auto-restart
- **Database**: Configured for PostgreSQL with environment-based connection

### Production Build
- **Frontend**: Vite builds optimized static assets to `dist/public`
- **Backend**: ESBuild bundles server code to `dist/index.js`
- **Database**: Drizzle migrations system for schema management

### Environment Configuration
- **Database URL**: Required environment variable for PostgreSQL connection
- **Static Serving**: Express serves built frontend assets in production
- **Session Management**: Ready for PostgreSQL session store integration

The application is designed to scale from development to production with minimal configuration changes, supporting both local development and cloud deployment scenarios.