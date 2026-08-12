"""
routers/history.py
-------------------
GET /api/history -> devuelve los últimos análisis guardados en la base de
datos. Sirve para la pantalla "Historial" de la app, y también es la base
sobre la que en el futuro se puede comparar una imagen nueva contra la
"base de datos" de análisis anteriores.
"""

import json
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc

from ..database import get_db
from .. import models

router = APIRouter(prefix="/api", tags=["history"])


@router.get("/history")
def get_history(limit: int = 30, db: Session = Depends(get_db)):
    records = (
        db.query(models.Analysis)
        .order_by(desc(models.Analysis.created_at))
        .limit(limit)
        .all()
    )

    return [
        {
            "id": r.id,
            "sample_type": r.sample_type,
            "predicted_class": r.predicted_class,
            "confidence": r.confidence,
            "all_probabilities": json.loads(r.all_probabilities or "{}"),
            "is_anomaly": bool(r.is_anomaly),
            "image_url": f"/uploads/{r.image_path}",
            "created_at": r.created_at.isoformat(),
        }
        for r in records
    ]
