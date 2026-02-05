# Deployment Guide

This guide covers deploying the Child Development Astrology Platform to production.

## Prerequisites

- Vercel account (for frontend)
- Railway/Render account (for Python backend)
- Supabase/Neon account (for PostgreSQL)
- Upstash account (for Redis)
- Clerk account (for authentication)
- Anthropic API key

## 1. Database Setup (Supabase)

### Create Database

1. Go to [Supabase](https://supabase.com/)
2. Create new project
3. Copy connection string from Settings → Database
4. Format: `postgresql://postgres:[password]@[host]:5432/postgres`

### Run Migrations

```bash
cd frontend
export DATABASE_URL="your-supabase-connection-string"
npx prisma migrate deploy
```

## 2. Redis Setup (Upstash)

1. Go to [Upstash](https://upstash.com/)
2. Create Redis database
3. Copy connection string
4. Format: `redis://default:[password]@[host]:6379`

## 3. Backend Deployment (Railway)

### Setup

1. Go to [Railway](https://railway.app/)
2. Create new project
3. Connect GitHub repository
4. Select `astro-service` folder as root

### Environment Variables

Add these in Railway dashboard:

```
EPHEMERIS_PATH=/usr/share/swisseph/ephe
```

### Deploy

```bash
cd astro-service
railway up
```

Copy the deployed URL (e.g., `https://your-app.railway.app`)

## 4. Frontend Deployment (Vercel)

### Setup

1. Go to [Vercel](https://vercel.com/)
2. Import GitHub repository
3. Select `frontend` folder as root
4. Framework: Next.js

### Environment Variables

Add these in Vercel dashboard:

```
# Database
DATABASE_URL=your-supabase-connection-string

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

# Anthropic
ANTHROPIC_API_KEY=sk-ant-...

# Backend
NEXT_PUBLIC_ASTRO_SERVICE_URL=https://your-app.railway.app
ASTRO_SERVICE_URL=https://your-app.railway.app

# Redis
REDIS_URL=your-upstash-redis-url

# App
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
NODE_ENV=production
```

### Deploy

```bash
vercel --prod
```

## 5. Post-Deployment

### Database Seeding

```bash
# Run seed script if needed
npx prisma db seed
```

### Health Checks

Test endpoints:
- Frontend: `https://your-app.vercel.app`
- Backend: `https://your-app.railway.app/health`

### Monitoring

Setup monitoring:
- Vercel Analytics (built-in)
- Railway Logs
- Sentry for error tracking (optional)

## 6. Custom Domain (Optional)

### Frontend
1. Vercel Dashboard → Domains
2. Add custom domain
3. Configure DNS records

### Backend
1. Railway Dashboard → Settings
2. Add custom domain
3. Configure DNS records

## 7. CI/CD

Both Vercel and Railway auto-deploy on git push:

```bash
git push origin main
# Automatically triggers deployment
```

## 8. Scaling

### Frontend (Vercel)
- Automatic scaling
- No configuration needed

### Backend (Railway)
- Vertical: Upgrade plan in dashboard
- Horizontal: Add replicas in settings

### Database (Supabase)
- Upgrade plan for more connections
- Enable read replicas

## 9. Cost Estimates

Monthly costs (approximate):

- Vercel: $0-20 (Hobby plan)
- Railway: $5-20 (Starter plan)
- Supabase: $0-25 (Free/Pro plan)
- Upstash: $0-10 (Free/Pay-as-you-go)
- Clerk: $0-25 (Free/Pro plan)
- Anthropic: Variable (pay per token)

**Total: ~$10-100/month** depending on usage

## 10. Security Checklist

- [ ] All API keys in environment variables
- [ ] CORS configured for production domain
- [ ] Rate limiting enabled
- [ ] HTTPS enforced
- [ ] Database backups enabled
- [ ] Prisma migrations locked down
- [ ] Clerk webhooks secured

## 11. Troubleshooting

### Backend not connecting
- Check CORS settings in `astro-service/main.py`
- Verify ASTRO_SERVICE_URL is correct
- Check Railway logs

### Database connection errors
- Verify DATABASE_URL format
- Check connection pooling limits
- Ensure IP is whitelisted (Supabase)

### Authentication issues
- Verify Clerk keys
- Check redirect URLs
- Ensure webhooks are configured

## 12. Rollback Procedure

### Vercel
```bash
vercel rollback [deployment-url]
```

### Railway
- Dashboard → Deployments
- Click "Rollback" on previous deployment

## Support

For deployment issues:
- Vercel: https://vercel.com/support
- Railway: https://railway.app/help
- Supabase: https://supabase.com/support
