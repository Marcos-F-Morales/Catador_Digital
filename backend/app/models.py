"""
models.py
---------
Define las TABLAS de la base de datos usando SQLAlchemy (ORM).
Cada clase = una tabla. Cada atributo = una columna.

Tabla "analyses": guarda el historial de cada análisis que hace un usuario
(cada vez que se sube una foto de grano/hoja de café y el modelo la clasifica).
"""

from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from datetime import datetime
from .database import Base


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, index=True)

    # Tipo de muestra analizada: "grano" u "hoja"
    sample_type = Column(String, default="grano")

    # Ruta donde se guardó la imagen enviada por el usuario
    image_path = Column(String, nullable=False)

    # Clase predicha por el modelo, ej: "bueno", "broca", "roya"
    predicted_class = Column(String, nullable=False)

    # Confianza del modelo en esa predicción (0.0 a 1.0)
    confidence = Column(Float, nullable=False)

    # Guardamos TODAS las probabilidades por clase en formato JSON (texto)
    # ej: {"bueno": 0.81, "broca": 0.12, "roya": 0.07}
    all_probabilities = Column(Text, nullable=True)

    # Si el modelo considera que hay una anomalía (plaga/defecto) o no
    is_anomaly = Column(Integer, default=0)  # 0 = no, 1 = sí

    created_at = Column(DateTime, default=datetime.utcnow)
