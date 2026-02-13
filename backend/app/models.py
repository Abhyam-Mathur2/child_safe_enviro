from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime, Date, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    firebase_uid = Column(String, unique=True, index=True, nullable=False) # Link to Firebase Auth
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String)
    age = Column(Integer)
    gender = Column(String)
    height = Column(Float) # in cm
    weight = Column(Float) # in kg
    lifestyle = Column(JSON) # {"smoker": bool, "alcohol": bool, "activity_level": "sedentary|moderate|active"}
    medical_flags = Column(JSON) # {"asthma": bool, "diabetes": bool, ...}
    is_premium = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    locations = relationship("Location", back_populates="user")
    health_snapshots = relationship("DailyHealthSnapshot", back_populates="user")

class Location(Base):
    __tablename__ = "locations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    latitude = Column(Float)
    longitude = Column(Float)
    city = Column(String)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    user = relationship("User", back_populates="locations")

class DailyHealthSnapshot(Base):
    __tablename__ = "daily_health_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    date = Column(Date, default=func.current_date())
    
    # Environmental Data
    aqi = Column(Integer)
    pm25 = Column(Float)
    pm10 = Column(Float)
    temperature = Column(Float)
    humidity = Column(Float)
    water_quality_index = Column(Float)
    soil_quality_index = Column(Float)
    uv_index = Column(Float)
    weather_alerts = Column(JSON) # List of alerts

    # Calculated Health Score (0-100)
    health_score = Column(Float)

    user = relationship("User", back_populates="health_snapshots")
