/**
 * CameraScreen.js
 * ----------------
 * Esta es la pantalla "Interfaz del Sistema" + "Captura de Imagen" de tu
 * diagrama. Muestra la cámara, deja tomar la foto, y la envía al backend
 * para que la analice.
 */

import React, { useRef, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { analyzeImage } from "../services/api";

export default function CameraScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [sampleType, setSampleType] = useState("grano");
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef(null);

  if (!permission) return <View />;

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Necesitamos permiso de cámara</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Dar permiso</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takeAndAnalyze = async () => {
    if (!cameraRef.current) return;
    try {
      setLoading(true);
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      const result = await analyzeImage(photo.uri, sampleType);
      navigation.navigate("Resultado", { result, photoUri: photo.uri });
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "No se pudo analizar la imagen. Revisa que el backend esté corriendo y la IP en api.js sea correcta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back" />

      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleBtn, sampleType === "grano" && styles.toggleActive]}
          onPress={() => setSampleType("grano")}
        >
          <Text style={styles.toggleText}>Grano</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, sampleType === "hoja" && styles.toggleActive]}
          onPress={() => setSampleType("hoja")}
        >
          <Text style={styles.toggleText}>Hoja</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.captureBtn} onPress={takeAndAnalyze} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.captureText}>Analizar</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Historial")}>
        <Text style={styles.link}>Ver historial</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1c1006" },
  camera: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  text: { color: "#fff", marginBottom: 12, fontSize: 16 },
  toggleRow: { flexDirection: "row", justifyContent: "center", padding: 10 },
  toggleBtn: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20, backgroundColor: "#3a2a1a", marginHorizontal: 5 },
  toggleActive: { backgroundColor: "#8B5E34" },
  toggleText: { color: "#fff", fontWeight: "600" },
  captureBtn: { backgroundColor: "#8B5E34", margin: 16, padding: 16, borderRadius: 12, alignItems: "center" },
  captureText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  button: { backgroundColor: "#8B5E34", padding: 12, borderRadius: 8 },
  buttonText: { color: "#fff" },
  link: { color: "#d8b48c", textAlign: "center", marginBottom: 16 },
});
