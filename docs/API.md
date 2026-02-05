# API Documentation

## Backend API (Python/FastAPI)

Base URL: `http://localhost:8000` (development)

### Endpoints

#### GET /
Health check endpoint.

**Response:**
```json
{
  "status": "Astrology Service Running",
  "version": "1.0.0"
}
```

#### POST /calculate
Calculate natal chart from birth data.

**Request:**
```json
{
  "childId": "clxyz123",
  "birthDatetime": "2018-03-15T15:42:00Z",
  "birthLatitude": 37.7749,
  "birthLongitude": -122.4194,
  "birthTimezone": "America/Los_Angeles"
}
```

**Response:**
```json
{
  "planets": {
    "Sun": {
      "longitude": 354.234,
      "latitude": 0.0002,
      "sign": "Pisces",
      "degree": 24.234,
      "house": 10,
      "retrograde": false
    },
    "Moon": {
      "longitude": 125.678,
      "latitude": 4.521,
      "sign": "Leo",
      "degree": 5.678,
      "house": 3,
      "retrograde": false
    }
    // ... other planets
  },
  "houses": {
    "1": {
      "cusp_degree": 15.234,
      "sign": "Cancer",
      "planets": ["Moon", "Mercury"]
    }
    // ... houses 2-12
  },
  "aspects": [
    {
      "planet1": "Sun",
      "planet2": "Moon",
      "aspect": "trine",
      "angle": 120.5,
      "orb": 0.5
    }
    // ... other aspects
  ],
  "rising_sign": "Cancer",
  "calculated_at": "2024-02-05T10:30:00.000Z"
}
```

#### GET /health
Health check for monitoring.

**Response:**
```json
{
  "status": "healthy"
}
```

---

## Frontend API (tRPC)

Base URL: `http://localhost:3000/api/trpc` (development)

### Procedures

#### children.list
List all children for authenticated user.

**Type:** Query

**Input:** None

**Output:**
```typescript
Array<{
  id: string
  name: string
  birthDatetime: Date
  birthCity: string
  birthLatitude: number
  birthLongitude: number
  birthTimezone: string
  hasExactTime: boolean
  userId: string
  createdAt: Date
  updatedAt: Date
  chartData?: ChartData
}>
```

#### children.create
Create new child profile.

**Type:** Mutation

**Input:**
```typescript
{
  name: string
  birthDatetime: Date
  birthCity: string
  birthLatitude: number
  birthLongitude: number
  birthTimezone: string
  hasExactTime: boolean
}
```

**Output:**
```typescript
{
  id: string
  name: string
  // ... other fields
}
```

#### children.getById
Get single child by ID.

**Type:** Query

**Input:** `string` (child ID)

**Output:**
```typescript
{
  id: string
  name: string
  birthDatetime: Date
  // ... other fields
  chartData?: ChartData
  interpretations: Interpretation[]
}
```

#### interpretations.generate
Generate AI interpretation for child.

**Type:** Mutation

**Input:**
```typescript
{
  childId: string
  category: 'learning' | 'emotional' | 'behavioral' | 'cognitive'
}
```

**Output:**
```typescript
{
  id: string
  childId: string
  category: string
  agePhase: string
  content: {
    primary_insight: string
    strengths: string[]
    support_strategies: Array<{
      strategy: string
      example: string
      why: string
    }>
    watch_for: string[]
    age_specific_note: string
  }
  tokenCount: number
  generatedAt: Date
}
```

#### interpretations.getForChild
Get all interpretations for child.

**Type:** Query

**Input:** `string` (child ID)

**Output:**
```typescript
Array<Interpretation>
```

---

## Authentication

All frontend API endpoints require authentication via Clerk.

**Headers:**
```
Authorization: Bearer <clerk-session-token>
```

---

## Rate Limiting

- Backend: 100 requests per hour per IP
- Frontend: Enforced by Clerk (based on plan)

---

## Error Responses

**Format:**
```json
{
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "data": {
      "zodError": {} // If validation error
    }
  }
}
```

**Common Codes:**
- `UNAUTHORIZED` - Not authenticated
- `FORBIDDEN` - Not authorized for resource
- `NOT_FOUND` - Resource not found
- `BAD_REQUEST` - Invalid input
- `INTERNAL_SERVER_ERROR` - Server error

---

## Testing

### Backend
```bash
curl http://localhost:8000/health
```

### Frontend (requires authentication)
```typescript
import { trpc } from '@/lib/trpc/client'

// In component
const { data } = trpc.children.list.useQuery()
```

---

## Webhooks

### Clerk User Created
When new user signs up, create User record.

**Endpoint:** `/api/webhooks/clerk`

**Payload:**
```json
{
  "type": "user.created",
  "data": {
    "id": "user_123",
    "email_addresses": [
      {
        "email_address": "user@example.com"
      }
    ]
  }
}
```
