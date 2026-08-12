/**
 * App.js
 * ------
 * Punto de entrada de la app móvil. Ahora usa una sola pantalla (HomeScreen)
 * que combina cámara, resultado e historial, al estilo del mockup de
 * referencia. Las pantallas de navegación por pasos (CameraScreen,
 * ResultScreen, HistoryScreen) se conservan en src/screens/ por si luego
 * prefieres volver al flujo de varias pantallas.
 */

import React from "react";
import { StatusBar } from "expo-status-bar";
import HomeScreen from "./src/screens/HomeScreen";

export default function App() {
  return (
    <>
      <StatusBar style="light" />
      <HomeScreen />
    </>
  );
}