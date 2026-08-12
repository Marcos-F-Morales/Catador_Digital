# Sistema de Análisis de Calidad del Café (Fase 1: Visión por Computadora)

Proyecto completo con **app móvil**, **backend**, **base de datos** y **modelo de IA propio (CNN)**, para analizar fotos de granos y hojas de café y detectar anomalías (plagas, defectos, mala calidad).

Corresponde a la parte **superior izquierda** de tu diagrama:
`Usuario → Interfaz del Sistema → Captura de Imagen → Preprocesamiento → Extracción de Características → Agente Inteligente (CNN) → Clasificación de la Calidad → Resultado`

La parte de "Nariz Electrónica / Sensores de Gases" (Fase 2 del diagrama) es hardware físico (sensores conectados a un microcontrolador tipo ESP32/Arduino) y queda como siguiente etapa; el backend ya está preparado para agregar ese endpoint después sin rehacer nada.

---

## 1. ¿Por qué esta arquitectura y estas tecnologías?

| Parte | Tecnología | Por qué |
|---|---|---|
| App móvil | **React Native + Expo** | Un solo código sirve para Android e iOS. Con **Expo Go** puedes probar la app en tu celular en minutos sin instalar Android Studio. Cuando quieras el `.apk` real, se genera gratis con `eas build`. Es la opción más accesible y barata para no tener experiencia previa en apps. |
| Backend | **Python + FastAPI** | Es el lenguaje natural para IA/Machine Learning (mismo lenguaje que usarás para entrenar el modelo). FastAPI genera documentación interactiva automática y es muy ligero. |
| Base de datos | **SQLite** (vía SQLAlchemy) | Es un solo archivo (`coffee.db`), no necesitas instalar ni configurar un servidor de base de datos. Cuando el proyecto crezca, se cambia a PostgreSQL cambiando una sola línea. |
| Modelo de IA | **TensorFlow/Keras — CNN con Transfer Learning (MobileNetV2)** | No se usa ninguna API externa de IA (ni ChatGPT ni similares): el modelo es 100% propio, se entrena con tus fotos. MobileNetV2 ya "sabe ver" formas/texturas generales, así que necesitas muchas menos fotos de café para que aprenda bien, y el modelo es lo bastante ligero para correr incluso en una laptop modesta o para convertirse después a TensorFlow Lite y correr directo en el celular. |

Todo el hosting (backend + BD) puede correr gratis en tu propia laptop para pruebas, y luego moverse a un servicio gratuito/barato como Railway o Render para que funcione fuera de tu WiFi.

---

## 2. Estructura del proyecto

```
coffee-quality-app/
├── backend/                     <- servidor + IA + base de datos
│   ├── app/
│   │   ├── main.py              <- arranca la API
│   │   ├── database.py          <- conexión SQLite
│   │   ├── models.py            <- tabla "analyses" (historial)
│   │   ├── schemas.py           <- formato de las respuestas
│   │   ├── routers/
│   │   │   ├── analysis.py      <- POST /api/analyze (recibe foto, responde clasificación)
│   │   │   └── history.py       <- GET /api/history (historial)
│   │   └── ml/
│   │       ├── model_architecture.py  <- define la red CNN
│   │       ├── train.py               <- entrena el modelo con tus fotos
│   │       ├── inference.py           <- usa el modelo entrenado para clasificar
│   │       └── saved_model/           <- aquí se guarda coffee_model.h5 al entrenar
│   ├── uploads/                 <- fotos recibidas se guardan aquí
│   └── requirements.txt
│
├── mobile/                      <- app para el celular (Expo/React Native)
│   ├── App.js                   <- navegación entre pantallas
│   ├── app.json                 <- config de la app (nombre, permisos de cámara)
│   ├── package.json
│   └── src/
│       ├── services/api.js      <- conexión con el backend
│       └── screens/
│           ├── CameraScreen.js  <- toma la foto y la envía
│           ├── ResultScreen.js  <- muestra el resultado
│           └── HistoryScreen.js <- historial
│
└── dataset_ejemplo/             <- estructura de ejemplo para tus fotos de entrenamiento
    ├── train/{bueno, broca, roya}/
    └── val/{bueno, broca, roya}/
```

---

## 3. Cómo correr el backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # en Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Abre `http://localhost:8000/docs` en tu navegador: ahí puedes subir una foto de prueba directamente y ver la respuesta JSON, sin necesidad de tener la app móvil lista todavía.

**Nota:** mientras no hayas entrenado el modelo con tus propias fotos, el sistema usa automáticamente un modelo "placeholder" (sin entrenar) solo para que puedas comprobar que todo el flujo funciona (cámara → backend → base de datos → respuesta). El JSON de respuesta incluirá `"model_entrenado": false` en ese caso.

---

## 4. Cómo entrenar el modelo con tus fotos reales

1. Toma fotos de granos y hojas de café con tu celular (buena luz, distintos ángulos).
2. Organízalas en carpetas según la clase (usa `dataset_ejemplo/` como plantilla):
   ```
   dataset/train/bueno/...    dataset/train/broca/...    dataset/train/roya/...
   dataset/val/bueno/...      dataset/val/broca/...      dataset/val/roya/...
   ```
   Puedes crear tantas clases como necesites (ej. "manchado", "verde", "quemado").
3. Entrena:
   ```bash
   cd backend
   python -m app.ml.train --data_dir ../dataset --epochs 15
   ```
4. Esto genera `app/ml/saved_model/coffee_model.h5` y `class_names.json`.
5. Reinicia el backend (`uvicorn ...`) y ahora usará tu modelo real entrenado.

Entre más fotos variadas tengas por clase (mínimo ~80-100), mejor aprenderá el modelo.

---

## 5. Cómo correr la app en tu celular (sin compilar nada aún)

```bash
cd mobile
npm install
npx expo start
```

1. Instala la app **"Expo Go"** desde Play Store en tu celular.
2. Asegúrate de que tu celular esté en la **misma red WiFi** que tu computadora.
3. Escanea el código QR que aparece en la terminal con la app Expo Go.
4. Antes de esto, edita `mobile/src/services/api.js` y pon la IP local de tu computadora (no "localhost") en `API_BASE_URL`.

Con esto ya puedes usar la app real, tomar fotos y ver los resultados, sin necesidad de generar un APK todavía.

---

## 6. Cómo generar el archivo .APK real (para instalar sin Expo Go)

Cuando quieras un instalador `.apk` para compartir con tus compañeros o instalar directamente:

```bash
cd mobile
npm install -g eas-cli
eas login          # crea una cuenta gratuita en expo.dev si no tienes
eas build -p android --profile preview
```

Esto compila la app en los servidores de Expo (gratis, con límite mensual de builds) y al final te da un link para **descargar el .apk directamente desde tu celular**.

---

## 7. Flujo completo explicado (para tu presentación)

1. **Usuario** abre la app y ve la pantalla de cámara.
2. **Captura de Imagen**: toma la foto del grano u hoja.
3. La foto se envía por HTTP al **backend** (`POST /api/analyze`).
4. **Preprocesamiento**: el backend redimensiona la imagen a 224x224 px y normaliza los colores.
5. **Extracción de Características**: las capas convolucionales de MobileNetV2 convierten la imagen en un vector numérico que representa texturas, bordes, manchas, formas.
6. **Agente Inteligente (Modelo CNN)**: la capa final clasifica ese vector en una de las clases entrenadas (bueno / broca / roya / etc.) y da un porcentaje de confianza.
7. El resultado se **guarda en la base de datos** (tabla `analyses`) junto con la foto.
8. **Clasificación de la Calidad / Resultado**: la app muestra la clase detectada, el porcentaje de confianza, y si se considera una anomalía.
9. El usuario puede consultar el **Historial** de todos sus análisis previos.

---

## 8. Siguientes pasos (Fase 2 de tu diagrama)

- Integrar sensores de gas / nariz electrónica vía un microcontrolador (ESP32) que envíe sus lecturas a un nuevo endpoint `POST /api/sensor-data`.
- En el backend, combinar (fusionar) esas lecturas con la predicción de la imagen antes de la clasificación final ("Fusión de Datos" + "Integración" en tu diagrama).
- Convertir el modelo a **TensorFlow Lite** para que la clasificación corra directo en el celular sin necesidad de internet.
