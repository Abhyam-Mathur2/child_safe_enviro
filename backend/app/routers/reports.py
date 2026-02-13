from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import crud, models, schemas
from ..database import get_db

router = APIRouter(
    prefix="/reports",
    tags=["reports"],
)

@router.post("/generate/{firebase_uid}")
def generate_report(firebase_uid: str, db: Session = Depends(get_db)):
    user = crud.get_user_by_firebase_uid(db, firebase_uid=firebase_uid)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Basic Report (Free)
    report = {
        "summary": "Your local air quality is generally good today.",
        "risk_level": "Low",
        "recommendations": ["Stay hydrated", "Monitor outdoor time if AQI rises"]
    }

    # Premium Report features
    if user.is_premium:
        report.update({
            "detailed_analysis": "Based on your asthma history and current PM2.5 levels...",
            "future_prediction": "Air quality expected to degrade over next 3 days.",
            "long_term_risk": "Low cardiovascular risk based on current lifestyle.",
            "dietary_advice": "Increase intake of antioxidant-rich foods."
        })
    else:
        report["upgrade_message"] = "Upgrade to Premium for detailed AI-driven health predictions and personalized advice."

    return report
