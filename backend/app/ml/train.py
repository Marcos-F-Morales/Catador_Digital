"""
train.py
--------
Este script ENTRENA el modelo con tus propias fotos de café.

CÓMO PREPARAR TUS FOTOS (muy importante):
Crea esta estructura de carpetas (ya te dejé un ejemplo en /dataset_ejemplo):

dataset/
  train/
    bueno/      <- fotos de granos/hojas sanas
    broca/      <- fotos con la plaga "broca del café"
    roya/       <- fotos con hojas con "roya" (hongo)
  val/
    bueno/
    broca/
    roya/

Puedes agregar tantas carpetas (clases) como necesites: "manchado", "verde",
"quemado_por_sol", etc. El nombre de la carpeta = el nombre de la clase.

Recomendación: al menos 80-100 fotos por clase para un resultado decente
(entre más, mejor). Tómalas con el mismo celular que usarás en la app final,
con buena luz, y varía el ángulo/fondo para que el modelo generalice bien.

CÓMO EJECUTARLO:
    cd backend
    python -m app.ml.train --data_dir ../dataset --epochs 15

Al terminar, genera:
    app/ml/saved_model/coffee_model.h5      <- el modelo entrenado
    app/ml/saved_model/class_names.json     <- el orden de las clases
"""

import argparse
import json
import os

import tensorflow as tf

from model_architecture import build_model, IMG_SIZE


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data_dir", type=str, required=True,
                         help="Carpeta que contiene las subcarpetas train/ y val/")
    parser.add_argument("--epochs", type=int, default=15)
    parser.add_argument("--batch_size", type=int, default=16)
    args = parser.parse_args()

    train_dir = os.path.join(args.data_dir, "train")
    val_dir = os.path.join(args.data_dir, "val")

    train_ds = tf.keras.utils.image_dataset_from_directory(
        train_dir, image_size=IMG_SIZE, batch_size=args.batch_size, label_mode="categorical"
    )
    val_ds = tf.keras.utils.image_dataset_from_directory(
        val_dir, image_size=IMG_SIZE, batch_size=args.batch_size, label_mode="categorical"
    )

    class_names = train_ds.class_names
    print(f"Clases detectadas: {class_names}")

    model = build_model(num_classes=len(class_names))

    model.fit(train_ds, validation_data=val_ds, epochs=args.epochs)

    os.makedirs("app/ml/saved_model", exist_ok=True)
    model.save("app/ml/saved_model/coffee_model.h5")

    with open("app/ml/saved_model/class_names.json", "w") as f:
        json.dump(class_names, f)

    print("Modelo guardado en app/ml/saved_model/coffee_model.h5")


if __name__ == "__main__":
    main()
