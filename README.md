# Child Development Astrology Platform

A production-grade mobile-first web application that helps parents understand their child's personality, learning style, emotional patterns, and developmental tendencies using Western astrology backed by Swiss Ephemeris calculations.

## 🏗️ Project Structure

```
child-astrology-app/
├── frontend/           # Next.js 14 application
├── astro-service/      # Python FastAPI service (Swiss Ephemeris)
├── docker-compose.yml  # Local development environment
└── README.md           # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- Docker and Docker Compose (for local development)
- PostgreSQL 15+
- Redis 7+

### 1. Clone and Install

```bash
# Install frontend dependencies
cd frontend
npm install

# Install Python dependencies
cd ../astro-service
pip install -r requirements.txt
```

### 2. Environment Setup

```bash
# Frontend (.env.local)
cd frontend
cp .env.example .env.local
# Edit .env.local with your values

# Backend (.env)
cd ../astro-service
cp .env.example .env
# Edit .env with your values
```

### 3. Database Setup

```bash
cd frontend
npx prisma generate
npx prisma db push
```

### 4. Run with Docker Compose (Recommended)

```bash
# From root directory
docker-compose up
```

This starts:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- PostgreSQL: localhost:5432
- Redis: localhost:6379

### 5. Or Run Manually

```bash
# Terminal 1: Database services
docker-compose up postgres redis

# Terminal 2: Python service
cd astro-service
uvicorn main:app --reload --port 8000

# Terminal 3: Next.js frontend
cd frontend
npm run dev
```

## 🔑 Required API Keys

1. **Anthropic API Key** (Claude AI)
   - Get from: https://console.anthropic.com/
   - Add to `frontend/.env.local`: `ANTHROPIC_API_KEY=sk-ant-...`

2. **Clerk Auth** (User authentication)
   - Get from: https://clerk.com/
   - Add keys to `frontend/.env.local`

3. **Google Maps API** (Location autocomplete)
   - Get from: https://console.cloud.google.com/
   - Enable: Places API, Geocoding API
   - Add to `frontend/.env.local`

## 📁 Key Files

### Frontend
- `frontend/app/` - Next.js App Router pages
- `frontend/components/` - React components
- `frontend/lib/` - Utilities and API clients
- `frontend/prisma/` - Database schema

### Backend
- `astro-service/main.py` - FastAPI application
- `astro-service/calculator.py` - Swiss Ephemeris wrapper
- `astro-service/models.py` - Pydantic models

## 🧪 Testing

```bash
# Frontend tests
cd frontend
npm run test

# Backend tests
cd astro-service
pytest
```

## 📦 Deployment

### Frontend (Vercel)
```bash
cd frontend
vercel deploy
```

### Backend (Railway/Render)
```bash
cd astro-service
# Push to Git, connect to Railway/Render
```

### Database (Supabase/Railway)
- Use managed PostgreSQL service
- Run migrations: `npx prisma migrate deploy`

## 🔐 Security Notes

- All API routes are protected with Clerk authentication
- Rate limiting enabled (100 req/hour per user)
- CORS configured for production domain only
- Environment variables never committed

## 📊 Architecture

```
User (Mobile/Desktop)
    ↓
Next.js Frontend (Vercel)
    ↓
tRPC API Layer
    ↓
┌────────────────┬─────────────────┐
│ Python Service │  Claude API     │
│ (Railway)      │  (Anthropic)    │
└────────────────┴─────────────────┘
    ↓
PostgreSQL (Supabase) + Redis (Upstash)
```

## 📚 Documentation

- [Frontend Documentation](./frontend/README.md)
- [Backend Documentation](./astro-service/README.md)
- [API Reference](./docs/API.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is proprietary software. All rights reserved.

## 🆘 Support

For issues and questions:
- GitHub Issues: [Create an issue](https://github.com/yourusername/child-astrology-app/issues)
- Email: support@yourapp.com

## 🎯 Roadmap

- [x] Core chart calculation with Swiss Ephemeris
- [x] AI-powered insight generation
- [x] Mobile-responsive UI
- [ ] Mobile app (React Native)
- [ ] Sibling compatibility reports
- [ ] PDF export functionality
- [ ] Email reminders for developmental milestones
