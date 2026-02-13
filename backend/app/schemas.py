from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime, date

# --- User Schemas ---
class UserBase(BaseModel):
    firebase_uid: str
    email: str
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    height: Optional[float] = None
    weight: Optional[float] = None
    lifestyle: Optional[Dict[str, Any]] = None # {"smoker": bool, ...}
    medical_flags: Optional[Dict[str, Any]] = None

class UserCreate(UserBase):
    pass

class UserUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    height: Optional[float] = None
    weight: Optional[float] = None
    lifestyle: Optional[Dict[str, Any]] = None
    medical_flags: Optional[Dict[str, Any]] = None
    is_premium: Optional[bool] = None

class User(UserBase):
    id: int
    is_premium: bool
    created_at: datetime

    class Config:
        from_attributes = True

# --- Location Schemas ---
class LocationBase(BaseModel):
    latitude: float
    longitude: float

class LocationCreate(LocationBase):
    city: Optional[str] = None

class Location(LocationBase):
    id: int
    user_id: int
    city: Optional[str] = None
    updated_at: datetime
    
    class Config:
        from_attributes = True

# --- Health Snapshot Schemas ---
class HealthSnapshotBase(BaseModel):
    aqi: Optional[int] = None
    pm25: Optional[float] = None
    pm10: Optional[float] = None
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    water_quality_index: Optional[float] = None
    soil_quality_index: Optional[float] = None
    uv_index: Optional[float] = None
    weather_alerts: Optional[List[str]] = None
    health_score: Optional[float] = None

class HealthSnapshotCreate(HealthSnapshotBase):
    pass

class HealthSnapshot(HealthSnapshotBase):
    id: int
    user_id: int
    date: date

    class Config:
        from_attributes = True
