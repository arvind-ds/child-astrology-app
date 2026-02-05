# Frontend - Child Astrology Platform

Next.js 14 application with tRPC, Prisma, and Clerk authentication.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **API:** tRPC (type-safe)
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** Clerk
- **AI:** Anthropic Claude API
- **State:** TanStack Query

## Project Structure

```
frontend/
├── app/                    # Next.js app router
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard page
│   ├── onboarding/        # Child onboarding flow
│   └── globals.css        # Global styles
├── components/            # React components
│   └── ui/               # Reusable UI components
├── lib/                   # Utilities
│   ├── prisma.ts         # Database client
│   └── trpc/             # tRPC configuration
├── prisma/               # Database schema
│   └── schema.prisma
└── public/               # Static assets
```

## Development

### Install Dependencies
```bash
npm install
```

### Setup Database
```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# Open Prisma Studio (database GUI)
npx prisma studio
```

### Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Required variables:
- `DATABASE_URL` - PostgreSQL connection string
- `ANTHROPIC_API_KEY` - Claude API key
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Clerk public key
- `CLERK_SECRET_KEY` - Clerk secret key

### Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Database Migrations

### Create Migration
```bash
npx prisma migrate dev --name migration_name
```

### Apply Migrations (Production)
```bash
npx prisma migrate deploy
```

### Reset Database
```bash
npx prisma migrate reset
```

## Building for Production

```bash
npm run build
npm start
```

## Key Features

### Authentication
Using Clerk for complete auth solution:
- Sign up/sign in
- User management
- Session handling

### tRPC API
Type-safe API layer with end-to-end type safety:

```typescript
// Server
export const appRouter = createTRPCRouter({
  children: {
    list: protectedProcedure.query(async ({ ctx }) => {
      return await ctx.prisma.child.findMany()
    })
  }
})

// Client
const { data } = trpc.children.list.useQuery()
// data is fully typed!
```

### Database
Using Prisma ORM for type-safe database access:

```typescript
const child = await prisma.child.create({
  data: { name: 'Emma', ... }
})
```

## Component Guidelines

### File Structure
```
components/
├── ui/              # Base components (Button, Card, etc.)
├── features/        # Feature-specific components
└── layouts/         # Layout components
```

### Naming Conventions
- Components: PascalCase (e.g., `ChildCard.tsx`)
- Utilities: camelCase (e.g., `formatDate.ts`)
- Constants: UPPER_SNAKE_CASE

## Styling

Using Tailwind CSS with custom design system:

```tsx
// Custom colors
<div className="bg-primary-500 text-coral" />

// Custom components
<button className="btn-primary" />
```

See `tailwind.config.js` for full design system.

## Testing

```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage
```

## Troubleshooting

### Prisma Issues
```bash
# Reset everything
npx prisma migrate reset
npx prisma generate
npx prisma db push
```

### Build Issues
```bash
# Clear Next.js cache
rm -rf .next
npm run build
```

### Type Errors
```bash
# Regenerate types
npx prisma generate
```

## Deployment

See [DEPLOYMENT.md](../docs/DEPLOYMENT.md) for production deployment guide.

Quick deploy to Vercel:
```bash
vercel deploy
```
