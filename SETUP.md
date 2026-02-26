# Enterprise AI Knowledge Base - Setup Guide

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Node.js 18+
- PostgreSQL with pgvector extension
- Redis (optional, for caching)
- OpenAI API key

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Setup database**
   ```bash
   # Create PostgreSQL database with pgvector extension
   createdb ai_knowledge_base
   psql ai_knowledge_base -c "CREATE EXTENSION IF NOT EXISTS vector;"
   ```

4. **Run the application**
   ```bash
   ./mvnw spring-boot:run
   ```

The backend will start on `http://localhost:8080`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.local.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

The frontend will start on `http://localhost:3000`

## 🗄️ Database Setup

### PostgreSQL with pgvector

1. **Install PostgreSQL**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install postgresql postgresql-contrib
   
   # macOS
   brew install postgresql
   
   # Windows
   # Download from https://www.postgresql.org/download/windows/
   ```

2. **Install pgvector extension**
   ```bash
   # Clone and compile
   git clone --branch v0.5.1 https://github.com/pgvector/pgvector.git
   cd pgvector
   make
   sudo make install
   ```

3. **Create database and enable extension**
   ```sql
   CREATE DATABASE ai_knowledge_base;
   \c ai_knowledge_base;
   CREATE EXTENSION vector;
   ```

## 🔧 Configuration

### Backend Configuration (application.yml)

Key configuration options:
- `spring.ai.openai.api-key`: Your OpenAI API key
- `spring.datasource.url`: PostgreSQL connection URL
- `jwt.secret`: Secret key for JWT tokens
- `file.upload-dir`: Directory for file uploads

### Frontend Configuration (.env.local)

Key configuration options:
- `NEXT_PUBLIC_API_URL`: Backend API URL
- OpenAI API key (configured on backend)

## 📁 Project Structure

```
spriai/
├── backend/                    # Spring Boot backend
│   ├── src/main/java/com/enterprise/aikb/
│   │   ├── entity/           # JPA entities
│   │   ├── repository/        # Data repositories
│   │   ├── service/          # Business logic
│   │   ├── controller/        # REST controllers
│   │   ├── security/         # Security configuration
│   │   └── dto/             # Data transfer objects
│   └── src/main/resources/
│       └── application.yml   # Configuration
├── frontend/                   # Next.js frontend
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   ├── components/       # React components
│   │   ├── stores/          # Zustand state management
│   │   └── lib/            # Utility functions
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## 🔐 Default Users

After first startup, you can create users via the API:

### Super Admin
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@company.com",
    "password": "admin123",
    "role": "SUPER_ADMIN"
  }'
```

### Knowledge Admin
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "knowledge-admin",
    "email": "knowledge@company.com", 
    "password": "knowledge123",
    "role": "KNOWLEDGE_ADMIN"
  }'
```

### Employee
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "employee",
    "email": "employee@company.com",
    "password": "employee123", 
    "role": "EMPLOYEE"
  }'
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
./mvnw test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📊 Monitoring

### Health Checks
- Backend: `http://localhost:8080/api/actuator/health`
- Frontend: `http://localhost:3000` (should load the app)

### Logs
- Backend logs: Console output
- Frontend logs: Browser console

## 🔧 Troubleshooting

### Common Issues

1. **Database connection failed**
   - Check PostgreSQL is running
   - Verify connection string in application.yml
   - Ensure pgvector extension is installed

2. **OpenAI API errors**
   - Verify API key is correct
   - Check API quota and billing
   - Ensure network connectivity

3. **File upload failures**
   - Check upload directory permissions
   - Verify file size limits
   - Ensure supported file formats

4. **Frontend build errors**
   - Run `npm install` to update dependencies
   - Clear Next.js cache: `rm -rf .next`
   - Check Node.js version compatibility

## 🚀 Deployment

### Docker Deployment

1. **Build images**
   ```bash
   docker-compose build
   ```

2. **Run containers**
   ```bash
   docker-compose up -d
   ```

### Production Build

1. **Backend**
   ```bash
   cd backend
   ./mvnw clean package
   ```

2. **Frontend**
   ```bash
   cd frontend
   npm run build
   ```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Token refresh
- `POST /api/auth/logout` - User logout

### Document Endpoints
- `POST /api/documents/upload` - Upload document
- `GET /api/documents` - List documents
- `GET /api/documents/{id}` - Get document
- `PUT /api/documents/{id}` - Update document
- `DELETE /api/documents/{id}` - Delete document

### Chat Endpoints
- `POST /api/chat/query` - Send chat query

### Analytics Endpoints
- `GET /api/analytics/overview` - Get overview analytics
- `GET /api/analytics/users` - Get user analytics
- `GET /api/analytics/queries` - Get query analytics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
