import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { api, Delivery } from "@/src/lib/api";
import { colors, fontWeights, radii, spacing } from "@/src/lib/theme";

export default function MotoboyHistory() {
  const router = useRouter();
  const [items, setItems] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await api.listDeliveries();
      setItems(list);
    } catch (e: any) {
      Alert.alert("Erro", e?.message || "Falha ao carregar histórico");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const openMaps = (d: Delivery) => {
    const url =
      d.maps_url ||
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(d.address)}`;
    Linking.openURL(url).catch(() => null);
  };

  return (
    <SafeAreaView style={styles.container} testID="motoboy-history-screen">
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} testID="moto-history-back">
          <Ionicons name="chevron-back" size={28} color={colors.motoboy.foreground} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>ENTREGAS</Text>
        <View style={styles.iconBtn} />
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={items.length === 0 ? styles.emptyWrap : styles.list}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyBox} testID="empty-deliveries">
              <Image
                source={{ uri: "https://static.prod-images.emergentagent.com/jobs/87d7ea89-b8f1-49de-a160-1030fa9edfbb/images/0df882d7a3a4c144f5ab9775119ea5b8da700ba2b033dfc1377139d62c2dac3d.png" }}
                style={styles.emptyImg}
                resizeMode="contain"
              />
              <Text style={styles.emptyTitle}>Nenhuma entrega ainda</Text>
              <Text style={styles.emptySub}>Os QRs lidos aparecem aqui.</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => openMaps(item)}
            testID={`delivery-${item.id}`}
          >
            <View style={styles.cardLeft}>
              <Ionicons name="location" size={26} color={colors.primary} />
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardAddr} numberOfLines={2}>{item.address}</Text>
              <Text style={styles.cardDate}>{new Date(item.scanned_at).toLocaleString("pt-BR")}</Text>
            </View>
            <Ionicons name="navigate" size={20} color={colors.primary} />
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.motoboy.background },
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.motoboy.border,
  },
  iconBtn: { padding: spacing.xs, minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  topTitle: { fontSize: 16, fontWeight: fontWeights.black, letterSpacing: 2, color: colors.motoboy.foreground },
  list: { padding: spacing.md },
  emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  emptyBox: { alignItems: "center" },
  emptyImg: { width: 180, height: 180, marginBottom: spacing.md, tintColor: colors.motoboy.mutedText, opacity: 0.85 },
  emptyTitle: { fontSize: 20, fontWeight: fontWeights.black, color: colors.motoboy.foreground },
  emptySub: { fontSize: 14, color: colors.motoboy.mutedText, marginTop: 4 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.motoboy.card,
    borderWidth: 2,
    borderColor: colors.motoboy.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    minHeight: 88,
  },
  cardLeft: {
    width: 48,
    height: 48,
    backgroundColor: colors.motoboy.muted,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  cardBody: { flex: 1 },
  cardAddr: { fontSize: 16, fontWeight: fontWeights.bold, color: colors.motoboy.foreground },
  cardDate: { fontSize: 11, color: colors.motoboy.mutedText, marginTop: 4 },
});
