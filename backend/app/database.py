"""
database.py
------------
Aquí se configura la conexión a la base de datos.

Usamos SQLite porque:
- No necesita instalar un servidor de base de datos (viene como un solo archivo: coffee.db)
- Es gratis y perfecto para un proyecto escolar / prototipo
- Si el proyecto crece, se puede cambiar a PostgreSQL cambiando solo esta línea (DATABASE_URL)

"Base" es la clase de la que heredan todos nuestros modelos (tablas) en models.py.
"SessionLocal" es la fábrica de sesiones que usamos en cada request para hablar con la BD.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DATABASE_URL = "sqlite:///./coffee.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},  # necesario para SQLite + FastAPI
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """
    Dependencia de FastAPI: abre una sesión de base de datos por cada petición
    y la cierra automáticamente al terminar (aunque haya un error).
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
