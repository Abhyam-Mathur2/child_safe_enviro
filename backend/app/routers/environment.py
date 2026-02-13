from fastapi import APIRouter, HTTPException
from ..services import weather

router = APIRouter(
    prefix="/environment",
    tags=["environment"],
)

@router.get("/current")
async def get_current_environment(lat: float, lon: float):
    if not lat or not lon:
        raise HTTPException(status_code=400, detail="Latitude and Longitude are required")
    
    data = await weather.get_real_weather_data(lat, lon)
    return data
