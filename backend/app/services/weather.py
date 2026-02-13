import httpx
import os
from typing import Dict, Any

OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY")
BASE_URL_WEATHER = "https://api.openweathermap.org/data/2.5/weather"
BASE_URL_AQI = "https://api.openweathermap.org/data/2.5/air_pollution"

async def get_real_weather_data(lat: float, lon: float) -> Dict[str, Any]:
    if not OPENWEATHER_API_KEY:
        # Return mock data if no key is present
        return get_mock_weather_data(lat, lon)
    
    async with httpx.AsyncClient() as client:
        try:
            # Fetch Weather
            weather_response = await client.get(BASE_URL_WEATHER, params={
                "lat": lat,
                "lon": lon,
                "appid": OPENWEATHER_API_KEY,
                "units": "metric"
            })
            weather_data = weather_response.json()

            # Fetch AQI
            aqi_response = await client.get(BASE_URL_AQI, params={
                "lat": lat,
                "lon": lon,
                "appid": OPENWEATHER_API_KEY
            })
            aqi_data = aqi_response.json()
            
            # Combine
            return {
                "temperature": weather_data.get("main", {}).get("temp"),
                "humidity": weather_data.get("main", {}).get("humidity"),
                "weather_condition": weather_data["weather"][0]["main"] if weather_data.get("weather") else "Clear",
                "aqi": aqi_data["list"][0]["main"]["aqi"] if aqi_data.get("list") else 1,
                "pm25": aqi_data["list"][0]["components"]["pm2_5"] if aqi_data.get("list") else 0,
                "pm10": aqi_data["list"][0]["components"]["pm10"] if aqi_data.get("list") else 0,
                "water_quality": "Safe", # Mock for now
                "soil_quality": "Healthy", # Mock for now
                "uv_index": 3, # Mock for now
            }

        except Exception as e:
            print(f"Error fetching weather data: {e}")
            return get_mock_weather_data(lat, lon)

def get_mock_weather_data(lat: float, lon: float) -> Dict[str, Any]:
    return {
        "temperature": 25.5,
        "humidity": 60,
        "weather_condition": "Sunny",
        "aqi": 2, # 1 = Good, 5 = Very Poor
        "pm25": 15.0,
        "pm10": 30.0,
        "water_quality": "Safe",
        "soil_quality": "Healthy",
        "uv_index": 4,
        "mock": True
    }
