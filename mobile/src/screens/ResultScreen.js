/**
 * ResultScreen.js
 * ----------------
 * Es la pantalla "Clasificación de la Calidad del Café" + "Resultado" del
 * diagrama. Recibe el JSON que devolvió el backend y lo muestra de forma
 * clara: si es bueno, si tiene una plaga/anomalía, y con qué confianza.
 */

import React from "react";
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity } from "react-native";

export default function ResultScreen({ route, navigation }) {
  const { result, photoUri } = route.params;

  const porcentaje = Math.round(result.confidence * 100);

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: photoUri }} style={styles.image} />

      {!result.model_entrenado && (
        <View style={styles.warning}>
          <Text style={styles.warningText}>
            ⚠️ Este resultado usa un modelo SIN ENTRENAR todavía (placeholder).
            Entrena el modelo con tus fotos (ver train.py) para resultados reales.
          </Text>
        </View>
      )}

      <View style={[styles.card, result.is_anomaly ? styles.cardBad : styles.cardGood]}>
        <Text style={styles.label}>Resultado:</Text>
        <Text style={styles.className}>{result.predicted_class.toUpperCase()}</Text>
        <Text style={styles.confidence}>Confianza: {porcentaje}%</Text>
        <Text style={styles.status}>
          {result.is_anomaly ? "⚠️ Posible anomalía / plaga detectada" : "✅ Sin anomalías detectadas"}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Probabilidades por clase:</Text>
        {Object.entries(result.all_probabilities).map(([clase, prob]) => (
          <Text key={clase} style={styles.probLine}>
            {clase}: {Math.round(prob * 100)}%
          </Text>
        ))}
      </View>

      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("Camara")}>
        <Text style={styles.buttonText}>Analizar otra foto</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fdf7f0" },
  image: { width: "100%", height: 260 },
  warning: { backgroundColor: "#fff3cd", margin: 12, padding: 10, borderRadius: 8 },
  warningText: { color: "#856404", fontSize: 13 },
  card: { margin: 12, padding: 16, borderRadius: 12, backgroundColor: "#fff", elevation: 2 },
  cardGood: { borderLeftWidth: 6, borderLeftColor: "#4caf50" },
  cardBad: { borderLeftWidth: 6, borderLeftColor: "#e53935" },
  label: { color: "#777", fontSize: 13 },
  className: { fontSize: 26, fontWeight: "800", color: "#3a2a1a", marginVertical: 4 },
  confidence: { fontSize: 15, color: "#555" },
  status: { marginTop: 8, fontSize: 15, fontWeight: "600" },
  probLine: { fontSize: 14, color: "#444", marginTop: 4 },
  button: { backgroundColor: "#8B5E34", margin: 16, padding: 14, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
