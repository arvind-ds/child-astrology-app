from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime
from typing import Dict, List, Optional
import swisseph as swe
import os

app = FastAPI(title="Astrology Calculation Service")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://*.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Set ephemeris path
ephe_path = os.getenv("EPHEMERIS_PATH", "/usr/share/swisseph/ephe")
swe.set_ephe_path(ephe_path)


class BirthData(BaseModel):
    childId: str
    birthDatetime: str
    birthLatitude: float
    birthLongitude: float
    birthTimezone: str


class PlanetPosition(BaseModel):
    longitude: float
    latitude: float
    sign: str
    degree: float
    house: Optional[int] = None
    retrograde: bool


class ChartResponse(BaseModel):
    planets: Dict[str, PlanetPosition]
    houses: Dict[int, Dict]
    aspects: List[Dict]
    rising_sign: str
    calculated_at: str


def get_zodiac_sign(longitude: float) -> str:
    """Convert longitude to zodiac sign."""
    signs = [
        "Aries", "Taurus", "Gemini", "Cancer",
        "Leo", "Virgo", "Libra", "Scorpio",
        "Sagittarius", "Capricorn", "Aquarius", "Pisces"
    ]
    return signs[int(longitude / 30)]


def calculate_julian_day(dt: datetime) -> float:
    """Calculate Julian day from datetime."""
    return swe.julday(
        dt.year,
        dt.month,
        dt.day,
        dt.hour + dt.minute / 60.0 + dt.second / 3600.0
    )


def calculate_planets(jd: float) -> Dict[str, PlanetPosition]:
    """Calculate positions for all major planets."""
    planets = {}
    planet_map = {
        swe.SUN: "Sun",
        swe.MOON: "Moon",
        swe.MERCURY: "Mercury",
        swe.VENUS: "Venus",
        swe.MARS: "Mars",
        swe.JUPITER: "Jupiter",
        swe.SATURN: "Saturn",
        swe.URANUS: "Uranus",
        swe.NEPTUNE: "Neptune",
        swe.PLUTO: "Pluto"
    }
    
    for planet_id, name in planet_map.items():
        calc = swe.calc_ut(jd, planet_id)
        longitude = calc[0][0]
        latitude = calc[0][1]
        speed = calc[0][3]
        
        planets[name] = PlanetPosition(
            longitude=longitude,
            latitude=latitude,
            sign=get_zodiac_sign(longitude),
            degree=longitude % 30,
            retrograde=speed < 0
        )
    
    return planets


def calculate_houses(jd: float, lat: float, lng: float) -> Dict[int, Dict]:
    """Calculate house cusps using Placidus system."""
    houses_data = swe.houses(jd, lat, lng, b'P')
    cusps = houses_data[0]
    
    houses = {}
    for i in range(1, 13):
        cusp_degree = cusps[i]
        houses[i] = {
            "cusp_degree": cusp_degree,
            "sign": get_zodiac_sign(cusp_degree),
            "planets": []
        }
    
    return houses


def assign_planets_to_houses(
    planets: Dict[str, PlanetPosition],
    houses: Dict[int, Dict]
) -> Dict[str, PlanetPosition]:
    """Assign each planet to its house."""
    for planet_name, planet_data in planets.items():
        planet_long = planet_data.longitude
        
        # Find which house the planet is in
        for house_num in range(1, 13):
            next_house = (house_num % 12) + 1
            cusp_current = houses[house_num]["cusp_degree"]
            cusp_next = houses[next_house]["cusp_degree"]
            
            # Handle wrap-around at 360 degrees
            if cusp_next < cusp_current:
                if planet_long >= cusp_current or planet_long < cusp_next:
                    planet_data.house = house_num
                    houses[house_num]["planets"].append(planet_name)
                    break
            else:
                if cusp_current <= planet_long < cusp_next:
                    planet_data.house = house_num
                    houses[house_num]["planets"].append(planet_name)
                    break
    
    return planets


def calculate_aspects(planets: Dict[str, PlanetPosition]) -> List[Dict]:
    """Calculate major aspects between planets."""
    aspects = []
    orbs = {
        "conjunction": 8,
        "opposition": 8,
        "trine": 8,
        "square": 7,
        "sextile": 6
    }
    
    planet_list = list(planets.items())
    
    for i, (p1_name, p1_data) in enumerate(planet_list):
        for p2_name, p2_data in planet_list[i+1:]:
            angle = abs(p1_data.longitude - p2_data.longitude)
            if angle > 180:
                angle = 360 - angle
            
            aspect_angles = [
                ("conjunction", 0),
                ("opposition", 180),
                ("trine", 120),
                ("square", 90),
                ("sextile", 60)
            ]
            
            for aspect_name, aspect_angle in aspect_angles:
                orb_diff = abs(angle - aspect_angle)
                if orb_diff <= orbs[aspect_name]:
                    aspects.append({
                        "planet1": p1_name,
                        "planet2": p2_name,
                        "aspect": aspect_name,
                        "angle": round(angle, 2),
                        "orb": round(orb_diff, 2)
                    })
                    break
    
    return aspects


@app.get("/")
async def root():
    return {"status": "Astrology Service Running", "version": "1.0.0"}


@app.post("/calculate", response_model=ChartResponse)
async def calculate_chart(birth_data: BirthData):
    """
    Calculate complete natal chart using Swiss Ephemeris.
    """
    try:
        # Parse datetime
        dt = datetime.fromisoformat(birth_data.birthDatetime.replace('Z', '+00:00'))
        
        # Calculate Julian day
        jd = calculate_julian_day(dt)
        
        # Calculate planets
        planets = calculate_planets(jd)
        
        # Calculate houses
        houses = calculate_houses(
            jd,
            birth_data.birthLatitude,
            birth_data.birthLongitude
        )
        
        # Assign planets to houses
        planets = assign_planets_to_houses(planets, houses)
        
        # Calculate aspects
        aspects = calculate_aspects(planets)
        
        # Get rising sign (1st house cusp)
        rising_sign = houses[1]["sign"]
        
        return ChartResponse(
            planets=planets,
            houses=houses,
            aspects=aspects,
            rising_sign=rising_sign,
            calculated_at=datetime.utcnow().isoformat()
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
