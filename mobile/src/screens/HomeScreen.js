/**
 * HomeScreen.js
 * -------------
 * Pantalla única (como en tu mockup de referencia): encabezado, cámara con
 * marco de enfoque, botón de captura, tarjeta de resultado, e historial
 * abajo, todo en una sola vista con scroll.
 */

import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, ActivityIndicator,
  Alert, ScrollView, Image, RefreshControl,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { analyzeImage, getHistory, API_BASE_URL } from "../services/api";

const TEAL = "#0F6E56";
const TEAL_DARK = "#085041";

export default function HomeScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [sampleType, setSampleType] = useState("grano");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const cameraRef = useRef(null);

  const loadHistory = useCallback(async () => {
    try {
      const data = await getHistory();
      setHistory(data);
    } catch (err) {
      console.log("No se pudo cargar historial:", err.message);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const takeAndAnalyze = async () => {
    if (!cameraRef.current) return;
    try {
      setLoading(true);
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      const data = await analyzeImage(photo.uri, sampleType);
      setResult({ ...data, photoUri: photo.uri });
      loadHistory();
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "No se pudo analizar la imagen. Revisa la conexión con el backend.");
    } finally {
      setLoading(false);
    }
  };

  if (!permission) return <View style={{ flex: 1, backgroundColor: TEAL }} />;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={TEAL} />}
    >
      {/* Encabezado */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Análisis de Café</Text>
      </View>

      <View style={styles.body}>
        {/* Instrucción */}
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            Usa la cámara para tomar una foto de granos o hojas de café y detectar anomalías.
          </Text>
        </View>

        {/* Selector grano / hoja */}
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleBtn, sampleType === "grano" && styles.toggleActive]}
            onPress={() => setSampleType("grano")}
          >
            <Text style={[styles.toggleText, sampleType === "grano" && styles.toggleTextActive]}>Grano</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, sampleType === "hoja" && styles.toggleActive]}
            onPress={() => setSampleType("hoja")}
          >
            <Text style={[styles.toggleText, sampleType === "hoja" && styles.toggleTextActive]}>Hoja</Text>
          </TouchableOpacity>
        </View>

        {/* Cámara */}
        {!permission.granted ? (
          <View style={styles.cameraBox}>
            <Text style={{ color: "#fff", marginBottom: 10 }}>Necesitamos permiso de cámara</Text>
            <TouchableOpacity style={styles.smallBtn} onPress={requestPermission}>
              <Text style={styles.smallBtnText}>Dar permiso</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.cameraBox}>
            <CameraView ref={cameraRef} style={styles.camera} facing="back" />
            <View style={styles.corner} />
          </View>
        )}

        <TouchableOpacity style={styles.captureBtn} onPress={takeAndAnalyze} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.captureText}>Capturar foto</Text>}
        </TouchableOpacity>

        {/* Resultado */}
        <Text style={styles.sectionTitle}>Resultados del análisis</Text>
        {result ? (
          <View style={styles.resultCard}>
            <View style={styles.resultRow}>
              <View style={[styles.dot, result.is_anomaly ? styles.dotBad : styles.dotGood]} />
              <Text style={styles.resultLabel}>
                {!result.es_cafe
                  ? "No parece ser café"
                  : result.is_anomaly
                  ? `Anomalía: ${result.predicted_class}`
                  : "Calidad: Buena"}
              </Text>
            </View>
            <Text style={styles.resultMeta}>Confianza: {Math.round(result.confidence * 100)}%</Text>
            {!result.model_entrenado && (
              <Text style={styles.warningText}>⚠️ Modelo aún sin entrenar (resultado de referencia)</Text>
            )}
          </View>
        ) : (
          <View style={styles.resultCard}>
            <Text style={styles.resultMeta}>Aún no hay análisis. Captura una foto para comenzar.</Text>
          </View>
        )}

        {/* Historial */}
        <Text style={styles.sectionTitle}>Historial de análisis</Text>
        {history.length === 0 ? (
          <Text style={styles.resultMeta}>Sin análisis previos todavía.</Text>
        ) : (
          history.map((item) => (
            <View key={item.id} style={styles.historyRow}>
              <Image source={{ uri: `${API_BASE_URL}${item.image_url}` }} style={styles.thumb} />
              <View style={{ flex: 1 }}>
                <Text style={styles.historyClass}>
                  {item.predicted_class} ({Math.round(item.confidence * 100)}%)
                </Text>
                <Text style={styles.historyMeta}>
                  {item.sample_type} · {new Date(item.created_at).toLocaleString()}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fdf7f0" },
  header: { backgroundColor: TEAL, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 20 },
  headerTitle: { color: "#fff", fontSize: 22, fontWeight: "700" },
  body: { padding: 16 },
  banner: { backgroundColor: "#FDECD8", borderRadius: 10, padding: 12, marginBottom: 14 },
  bannerText: { color: "#7A4A12", fontSize: 13 },
  toggleRow: { flexDirection: "row", marginBottom: 12 },
  toggleBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: "#eee", marginRight: 8, alignItems: "center" },
  toggleActive: { backgroundColor: TEAL },
  toggleText: { color: "#555", fontWeight: "600" },
  toggleTextActive: { color: "#fff" },
  cameraBox: { height: 260, borderRadius: 12, overflow: "hidden", backgroundColor: "#1c1006", justifyContent: "center", alignItems: "center", marginBottom: 12 },
  camera: { width: "100%", height: "100%" },
  corner: { position: "absolute", top: 20, left: 20, right: 20, bottom: 20, borderColor: "rgba(255,255,255,0.6)", borderWidth: 2, borderRadius: 8 },
  smallBtn: { backgroundColor: TEAL, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 },
  smallBtnText: { color: "#fff" },
  captureBtn: { backgroundColor: "#3B6EC8", padding: 15, borderRadius: 10, alignItems: "center", marginBottom: 20 },
  captureText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  sectionTitle: { fontSize: 17, fontWeight: "700", color: "#333", marginBottom: 10 },
  resultCard: { backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 20, elevation: 1 },
  resultRow: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  dotGood: { backgroundColor: "#2e7d32" },
  dotBad: { backgroundColor: "#c62828" },
  resultLabel: { fontSize: 16, fontWeight: "700", color: TEAL_DARK },
  resultMeta: { fontSize: 13, color: "#777" },
  warningText: { fontSize: 12, color: "#a15c00", marginTop: 6 },
  historyRow: { flexDirection: "row", backgroundColor: "#fff", borderRadius: 10, padding: 10, marginBottom: 8, alignItems: "center" },
  thumb: { width: 48, height: 48, borderRadius: 8, marginRight: 10, backgroundColor: "#ddd" },
  historyClass: { fontWeight: "700", color: "#333" },
  historyMeta: { fontSize: 12, color: "#888", marginTop: 2 },
});