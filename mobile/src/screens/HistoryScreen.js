/**
 * HistoryScreen.js
 * -----------------
 * Muestra el historial de análisis guardados en la base de datos del
 * backend (tabla "analyses"). Útil para ver el progreso de un lote de café,
 * o para mostrarle a tus compañeros/profesor los resultados acumulados.
 */

import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, Image, StyleSheet, RefreshControl } from "react-native";
import { getHistory, API_BASE_URL } from "../services/api";

export default function HistoryScreen() {
  const [items, setItems] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getHistory();
      setItems(data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <FlatList
      style={styles.container}
      data={items}
      keyExtractor={(item) => String(item.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Image source={{ uri: `${API_BASE_URL}${item.image_url}` }} style={styles.thumb} />
          <View style={{ flex: 1 }}>
            <Text style={styles.className}>{item.predicted_class} ({Math.round(item.confidence * 100)}%)</Text>
            <Text style={styles.meta}>{item.sample_type} · {new Date(item.created_at).toLocaleString()}</Text>
            <Text style={item.is_anomaly ? styles.bad : styles.good}>
              {item.is_anomaly ? "Anomalía detectada" : "Sin anomalías"}
            </Text>
          </View>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>Aún no hay análisis guardados.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fdf7f0" },
  row: { flexDirection: "row", padding: 12, borderBottomWidth: 1, borderColor: "#eee" },
  thumb: { width: 60, height: 60, borderRadius: 8, marginRight: 12, backgroundColor: "#ddd" },
  className: { fontWeight: "700", color: "#3a2a1a" },
  meta: { color: "#888", fontSize: 12, marginTop: 2 },
  good: { color: "#2e7d32", marginTop: 2, fontSize: 13 },
  bad: { color: "#c62828", marginTop: 2, fontSize: 13 },
  empty: { textAlign: "center", marginTop: 40, color: "#999" },
});
