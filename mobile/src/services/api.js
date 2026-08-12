/**
 * api.js
 * ------
 * Aquí se define CÓMO la app habla con el backend.
 *
 * IMPORTANTE: cambia API_BASE_URL por la IP de tu computadora en tu red WiFi
 * (donde corre el backend). NO uses "localhost" porque el celular es un
 * dispositivo distinto y no entendería "localhost" como tu computadora.
 *
 * Cómo saber tu IP local:
 *  - Windows: abre cmd -> escribe "ipconfig" -> busca "Dirección IPv4"
 *  - Mac/Linux: abre terminal -> escribe "ifconfig" o "ip a"
 *
 * Ejemplo: si tu compu tiene la IP 192.168.1.50, deja:
 *   const API_BASE_URL = "http://192.168.1.50:8000";
 */

import axios from "axios";

export const API_BASE_URL = "http://10.35.188.178:8000";

export async function analyzeImage(photoUri, sampleType = "grano") {
  const formData = new FormData();
  formData.append("file", {
    uri: photoUri,
    name: "foto.jpg",
    type: "image/jpeg",
  });
  formData.append("sample_type", sampleType);

  const response = await axios.post(`${API_BASE_URL}/api/analyze`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function getHistory() {
  const response = await axios.get(`${API_BASE_URL}/api/history`);
  return response.data;
}
