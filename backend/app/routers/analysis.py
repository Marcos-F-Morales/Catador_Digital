"""
routers/analysis.py
--------------------
Este es el endpoint más importante: POST /api/analyze

Flujo (coincide con tu diagrama):
1. La app del celular envía la foto (Captura de Imagen)
2. Aquí la guardamos en disco
3. Llamamos a inference.py -> preprocesa + pasa por la CNN (Extracción de
   Características + Agente Inteligente Modelo CNN)
4. Guardamos el resultado en la base de datos (historial)
5. Regresamos el resultado (Clasificación de la Calidad del Café) a la app
"""

import os
import uuid
from datetime import datetime

from fastapi import APIRouter, UploadFile, File, Form, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models
from ..ml.inference import classifier
import json

router = APIRouter(prefix="/api", tags=["analysis"])

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/analyze")
async def analyze_image(
    file: UploadFile = File(...),
    sample_type: str = Form("grano"),  # "grano" u "hoja"
    db: Session = Depends(get_db),
):
    # 1. Guardar la imagen recibida con un nombre único
    ext = os.path.splitext(file.filename)[1] or ".jpg"
    filename = f"{uuid.uuid4().hex}{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)

    contents = await file.read()
    with open(filepath, "wb") as f:
        f.write(contents)

    # 2. Clasificar con el modelo (CNN)
    predicted_class, confidence, all_probs, is_anomaly, es_cafe = classifier.predict(filepath)

    # 3. Guardar el resultado en la base de datos
    record = models.Analysis(
        sample_type=sample_type,
        image_path=filename,
        predicted_class=predicted_class,
        confidence=confidence,
        all_probabilities=json.dumps(all_probs),
        is_anomaly=1 if is_anomaly else 0,
        created_at=datetime.utcnow(),
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    # 4. Responder a la app
    return {
        "id": record.id,
        "sample_type": sample_type,
        "predicted_class": predicted_class,
        "confidence": round(confidence, 4),
        "all_probabilities": all_probs,
        "is_anomaly": is_anomaly,
        "es_cafe": es_cafe,
        "image_url": f"/uploads/{filename}",
        "model_entrenado": classifier.ready,  # avisa si es el modelo real o el placeholder
        "created_at": record.created_at.isoformat(),
    }