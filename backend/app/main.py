"""
main.py
-------
Punto de entrada del backend. Aquí se:
- Crea la app FastAPI
- Habilita CORS (para que la app móvil pueda llamar a esta API desde otro origen)
- Crea las tablas de la base de datos si no existen
- Registra las rutas (routers) de análisis e historial
- Expone la carpeta /uploads para poder ver las fotos guardadas

CÓMO EJECUTAR (desde la carpeta backend/):
    pip install -r requirements.txt
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

Luego abre en tu navegador: http://localhost:8000/docs
Ahí verás la documentación interactiva (Swagger) generada automáticamente,
donde puedes probar el endpoint /api/analyze subiendo una foto sin necesidad
de tener la app móvil lista todavía.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .database import engine, Base
from .routers import analysis, history

# Crea las tablas definidas en models.py si aún no existen en coffee.db
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="API - Análisis de Calidad del Café",
    description="Backend que recibe fotos de granos/hojas de café y las clasifica con un modelo CNN propio.",
    version="1.0.0",
)

# Permite que la app móvil (que corre en otro "origen") pueda llamar a esta API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(analysis.router)
app.include_router(history.router)


@app.get("/")
def root():
    return {"status": "ok", "mensaje": "API de análisis de calidad del café funcionando"}
