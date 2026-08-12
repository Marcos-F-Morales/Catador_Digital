"""
inference.py
------------
Este módulo es el "Agente Inteligente" en tiempo real: carga el modelo YA
entrenado (coffee_model.h5) UNA sola vez cuando arranca el servidor, y lo usa
para clasificar cada foto nueva que llega desde la app móvil.

Si el modelo entrenado (coffee_model.h5) todavía no existe porque aún no has
entrenado con tus fotos, el sistema usa un modelo "de respaldo" sin entrenar
solo para que puedas probar que TODO el flujo (cámara -> backend -> base de
datos -> respuesta) funciona de punta a punta. Las predicciones de ese modelo
de respaldo NO son confiables todavía, es solo un cascarón (placeholder).
"""

import json
import os
from typing import Dict, Tuple

import numpy as np
from PIL import Image
import tensorflow as tf

MODEL_DIR = os.path.join(os.path.dirname(__file__), "saved_model")
MODEL_PATH = os.path.join(MODEL_DIR, "coffee_model.h5")
CLASS_NAMES_PATH = os.path.join(MODEL_DIR, "class_names.json")

IMG_SIZE = (224, 224)

# Clases que NO se consideran anomalía (ajusta según tus carpetas de dataset)
CLASES_SANAS = {"bueno", "buena_calidad", "sano"}

# Clases que significan "esto ni siquiera es café/hoja de café"
CLASES_NO_CAFE = {"no_cafe", "no_café", "otro"}


class CoffeeClassifier:
    def __init__(self):
        if os.path.exists(MODEL_PATH) and os.path.exists(CLASS_NAMES_PATH):
            self.model = tf.keras.models.load_model(MODEL_PATH)
            with open(CLASS_NAMES_PATH) as f:
                self.class_names = json.load(f)
            self.ready = True
        else:
            # Modelo de respaldo (sin entrenar) solo para que el sistema no truene
            # mientras todavía no entrenas con tus propias fotos.
            from .model_architecture import build_model
            self.class_names = ["bueno", "broca", "roya", "no_cafe"]
            self.model = build_model(num_classes=len(self.class_names))
            self.ready = False

    def predict(self, image_path: str) -> Tuple[str, float, Dict[str, float], bool, bool]:
        img = Image.open(image_path).convert("RGB").resize(IMG_SIZE)
        arr = np.array(img, dtype=np.float32)
        arr = np.expand_dims(arr, axis=0)  # (1, 224, 224, 3)

        probs = self.model.predict(arr, verbose=0)[0]

        all_probs = {name: float(p) for name, p in zip(self.class_names, probs)}
        best_idx = int(np.argmax(probs))
        best_class = self.class_names[best_idx]
        best_conf = float(probs[best_idx])

        es_cafe = best_class.lower() not in CLASES_NO_CAFE
        is_anomaly = es_cafe and (best_class.lower() not in CLASES_SANAS)

        return best_class, best_conf, all_probs, is_anomaly, es_cafe


# Instancia única (se carga una sola vez al iniciar el servidor)
classifier = CoffeeClassifier()