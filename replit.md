# Overview

This is a real-time network monitoring dashboard application built with React, TypeScript, and Express. The system provides live visualization of network traffic, connection statistics, protocol distribution, and system performance metrics through an intuitive web interface. It uses WebSocket connections for real-time data streaming and features a modern dark-themed UI built with shadcn/ui components.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom dark theme and CSS variables
- **State Management**: TanStack Query for server state and React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Charts**: Chart.js for real-time network traffic visualization
- **Real-time Communication**: WebSocket client for live data streaming

## Backend Architecture
- **Server**: Express.js with TypeScript running on Node.js
- **Build System**: esbuild for production builds with ESM modules
- **Real-time Data**: WebSocket server for broadcasting network statistics
- **Network Monitoring**: Custom NetworkMonitor service that collects system metrics using shell commands
- **Data Storage**: In-memory storage with configurable history retention (24 hours by default)

## Data Layer
- **Database ORM**: Drizzle ORM configured for PostgreSQL
- **Schema Management**: Shared TypeScript schemas using Zod for validation
- **Storage Interface**: Abstract storage interface supporting both memory and database implementations
- **Migration Support**: Drizzle Kit for database schema migrations

## Real-time Data Flow
- **Collection**: NetworkMonitor service periodically collects network statistics from system interfaces
- **Broadcasting**: WebSocket server broadcasts updates to all connected clients every second
- **Visualization**: Frontend components automatically update charts and metrics in real-time
- **Reconnection**: Automatic WebSocket reconnection with error handling

## Network Monitoring Features
- **Interface Detection**: Automatically discovers and monitors active network interfaces
- **Traffic Analysis**: Tracks incoming/outgoing bytes and packet rates
- **Connection Monitoring**: Lists active TCP/UDP connections with traffic details
- **Protocol Statistics**: Analyzes traffic distribution across TCP, UDP, and ICMP
- **System Metrics**: Monitors CPU, memory, and network utilization
- **Historical Data**: Maintains traffic history for trend analysis

# External Dependencies

## Database
- **Neon Database**: Serverless PostgreSQL database for production data storage
- **Connection**: Uses connection pooling via @neondatabase/serverless driver

## UI Framework
- **Radix UI**: Comprehensive set of unstyled, accessible UI primitives
- **shadcn/ui**: Pre-built component library with consistent styling
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens

## Development Tools
- **Vite**: Fast development server and build tool with HMR support
- **TypeScript**: Static type checking with strict configuration
- **PostCSS**: CSS processing with Tailwind and Autoprefixer plugins

## Monitoring & Visualization
- **Chart.js**: Canvas-based charting library for real-time data visualization
- **System Commands**: Uses shell commands (ip, ethtool, netstat) for network data collection
- **WebSocket**: Real-time bidirectional communication between client and server

## Session Management
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **Express Session**: Server-side session management middleware