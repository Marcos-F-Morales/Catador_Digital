"""
model_architecture.py
----------------------
Aquí se define la "forma" de la red neuronal (el "Agente Inteligente Modelo CNN"
de tu diagrama).

Usamos TRANSFER LEARNING con MobileNetV2:
- MobileNetV2 es una red ya entrenada por Google con millones de imágenes generales.
- Ya "sabe" reconocer bordes, texturas, colores, formas.
- Nosotros solo le agregamos una "cabeza" nueva (unas capas al final) para que
  aprenda a distinguir específicamente: grano bueno / grano con broca / hoja con roya / etc.

Ventajas de este enfoque para un proyecto escolar:
- Necesitas MUCHAS MENOS fotos para entrenar (cientos, no millones)
- Entrena rápido, incluso en una laptop sin tarjeta gráfica potente
- Es ligero, se puede convertir a TensorFlow Lite para correr en el celular después (Fase 2)

IMG_SIZE = tamaño al que se redimensiona toda imagen antes de entrar al modelo
(esto es el paso "Preprocesamiento de Imagen" de tu diagrama).
"""

import tensorflow as tf
from tensorflow.keras import layers, models

IMG_SIZE = (224, 224)


def build_model(num_classes: int) -> tf.keras.Model:
    # Base preentrenada (congelada al inicio para no destruir lo que ya aprendió)
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=IMG_SIZE + (3,),
        include_top=False,
        weights="imagenet",
    )
    base_model.trainable = False

    inputs = tf.keras.Input(shape=IMG_SIZE + (3,))

    # Normaliza los píxeles de 0-255 a un rango que el modelo espera
    x = tf.keras.applications.mobilenet_v2.preprocess_input(inputs)
    x = base_model(x, training=False)

    # "Extracción de Características": convierte el mapa de la imagen en un vector
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.3)(x)
    x = layers.Dense(128, activation="relu")(x)
    x = layers.Dropout(0.2)(x)

    # Capa final: una probabilidad por cada clase (bueno, broca, roya, etc.)
    outputs = layers.Dense(num_classes, activation="softmax")(x)

    model = models.Model(inputs, outputs)
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-4),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model
