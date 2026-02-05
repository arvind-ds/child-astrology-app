# Backend - Astrology Calculation Service

FastAPI service using Swiss Ephemeris for astronomically accurate natal chart calculations.

## Tech Stack

- **Framework:** FastAPI
- **Language:** Python 3.11+
- **Astrology Engine:** Swiss Ephemeris (pyswisseph)
- **Server:** Uvicorn

## Project Structure

```
astro-service/
├── main.py              # FastAPI application
├── requirements.txt     # Python dependencies
├── Dockerfile          # Docker configuration
└── .env.example        # Environment variables template
```

## Development

### Install Dependencies

```bash
# Using pip
pip install -r requirements.txt

# Or using virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Swiss Ephemeris Data

The Swiss Ephemeris requires astronomical data files. These are automatically downloaded in the Docker container.

For local development:
```bash
mkdir -p /usr/share/swisseph/ephe
cd /usr/share/swisseph/ephe

# Download essential files
wget https://www.astro.com/ftp/swisseph/ephe/seas_18.se1
wget https://www.astro.com/ftp/swisseph/ephe/semo_18.se1
wget https://www.astro.com/ftp/swisseph/ephe/sepl_18.se1
```

Or set a custom path:
```bash
export EPHEMERIS_PATH=/path/to/your/ephe
```

### Environment Variables

```bash
cp .env.example .env
```

Variables:
- `EPHEMERIS_PATH` - Path to Swiss Ephemeris data files
- `HOST` - Server host (default: 0.0.0.0)
- `PORT` - Server port (default: 8000)

### Run Development Server

```bash
uvicorn main:app --reload --port 8000
```

API will be available at:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API Endpoints

### GET /
Health check and version info.

### POST /calculate
Calculate natal chart from birth data.

**Request Body:**
```json
{
  "childId": "string",
  "birthDatetime": "2018-03-15T15:42:00Z",
  "birthLatitude": 37.7749,
  "birthLongitude": -122.4194,
  "birthTimezone": "America/Los_Angeles"
}
```

**Response:**
```json
{
  "planets": { ... },
  "houses": { ... },
  "aspects": [ ... ],
  "rising_sign": "Cancer",
  "calculated_at": "2024-02-05T10:30:00Z"
}
```

### GET /health
Health check for monitoring.

## Swiss Ephemeris Details

### Calculation Accuracy
- Uses NASA JPL ephemeris data
- Accurate to within fractions of an arcsecond
- Same calculations used by professional astrologers

### Supported Bodies
- Sun, Moon
- Mercury, Venus, Mars
- Jupiter, Saturn
- Uranus, Neptune, Pluto

### House Systems
Currently using **Placidus** system (most common).

Other systems available in Swiss Ephemeris:
- Koch
- Equal House
- Whole Sign
- Campanus
- Regiomontanus

To change system, modify the `calculate_houses()` function:
```python
houses_data = swe.houses(jd, lat, lng, b'K')  # Koch
houses_data = swe.houses(jd, lat, lng, b'E')  # Equal
```

### Aspects Calculated
- Conjunction (0°) - orb 8°
- Opposition (180°) - orb 8°
- Trine (120°) - orb 8°
- Square (90°) - orb 7°
- Sextile (60°) - orb 6°

## Docker

### Build Image
```bash
docker build -t astro-service .
```

### Run Container
```bash
docker run -p 8000:8000 astro-service
```

### With Docker Compose
```bash
docker-compose up astro-service
```

## Testing

### Manual Testing
```bash
# Health check
curl http://localhost:8000/health

# Calculate chart
curl -X POST http://localhost:8000/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "childId": "test123",
    "birthDatetime": "2018-03-15T15:42:00Z",
    "birthLatitude": 37.7749,
    "birthLongitude": -122.4194,
    "birthTimezone": "America/Los_Angeles"
  }'
```

### Automated Tests
```bash
pytest
```

## Performance

### Caching
Chart calculations are deterministic - same input always produces same output.

Recommended: Cache results in Redis with child ID as key.

### Response Times
- Typical calculation: 50-100ms
- With caching: <10ms

### Scaling
- Stateless service - easy to horizontally scale
- Each request is independent
- No database connections needed

## Troubleshooting

### Module Import Errors
```bash
pip install --upgrade pyswisseph
```

### Ephemeris Data Not Found
```bash
# Check path
echo $EPHEMERIS_PATH

# Verify files exist
ls -la /usr/share/swisseph/ephe/
```

### Calculation Errors
- Verify date format: ISO 8601 with timezone
- Check latitude/longitude are valid
- Ensure ephemeris files cover the date range

## Deployment

### Railway
```bash
railway up
```

### Render
Connect GitHub repo, select `astro-service` folder.

### Heroku
```bash
git subtree push --prefix astro-service heroku main
```

See [DEPLOYMENT.md](../docs/DEPLOYMENT.md) for detailed instructions.

## References

- [Swiss Ephemeris Documentation](https://www.astro.com/swisseph/)
- [pyswisseph PyPI](https://pypi.org/project/pyswisseph/)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
