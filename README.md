# Enterprise AI Knowledge Base Assistant

A scalable enterprise-grade AI chatbot using Spring AI and Retrieval-Augmented Generation (RAG) that enables secure querying of internal company documents. Implemented document ingestion pipelines, vector-based semantic search, role-based access control, citation-backed AI responses, and real-time analytics. Designed a responsive ChatGPT-like UI with document management and admin dashboards. Optimized for performance, security, and scalability.

## 🏗️ Architecture

### Backend (Spring Boot 3 + Spring AI)
- **Authentication & RBAC**: JWT-based authentication with role-based access control
- **Document Management**: Upload, parse, and manage PDF, DOCX, TXT files
- **RAG Pipeline**: Vector-based semantic search with embeddings
- **Analytics**: Query tracking, token usage, and performance metrics
- **Security**: Department isolation, audit trails, encryption

### Frontend (React + Next.js)
- **Chat Interface**: ChatGPT-like streaming responses with citations
- **Document Management**: Drag & drop upload with progress tracking
- **Admin Dashboard**: User management, analytics, and system monitoring
- **Responsive Design**: Mobile-first with dark/light mode support

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Node.js 18+
- PostgreSQL with pgvector
- Redis (optional, for caching)

### Backend Setup
```bash
cd backend
./mvnw spring-boot:run
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📋 Features

### User Roles
- **Super Admin**: Global access, user management, analytics
- **Knowledge Admin**: Document management, department assignment
- **Employee**: Chat interface, permitted document access

### Core Features
- 📄 Document upload (PDF, DOCX, TXT)
- 🔍 Intelligent semantic search
- 💬 AI chat with citations
- 🔐 Role-based access control
- 📊 Real-time analytics
- 🧠 Context-aware responses

## 🔧 Tech Stack

**Backend**
- Spring Boot 3
- Spring AI
- PostgreSQL + pgvector
- Spring Security + JWT
- Redis (caching)

**Frontend**
- React/Next.js
- Tailwind CSS
- Framer Motion
- WebSockets

## 📱 Screenshots

Coming soon...

## 📄 License

MIT License
