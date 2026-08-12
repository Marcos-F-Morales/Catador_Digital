"""
schemas.py
----------
Estos son los "contratos" de datos que la API expone hacia afuera (a la app móvil).
Pydantic valida automáticamente que los datos tengan el tipo correcto,
y FastAPI genera documentación automática (Swagger) a partir de esto.
"""

from pydantic import BaseModel
from datetime import datetime
from typing import Dict


class AnalysisResult(BaseModel):
    id: int
    sample_type: str
    predicted_class: str
    confidence: float
    all_probabilities: Dict[str, float]
    is_anomaly: bool
    image_url: str
    created_at: datetime

    class Config:
        from_attributes = True
