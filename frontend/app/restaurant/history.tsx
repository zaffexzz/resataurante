import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { api, Order } from "@/src/lib/api";
import { colors, fontWeights, radii, spacing } from "@/src/lib/theme";

export default function RestaurantHistory() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await api.listOrders();
      setOrders(list);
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

  const handleDelete = (order: Order) => {
    Alert.alert("Excluir pedido?", order.address, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await api.deleteOrder(order.id);
            setOrders((prev) => prev.filter((o) => o.id !== order.id));
          } catch (e: any) {
            Alert.alert("Erro", e?.message || "Falha ao excluir");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} testID="restaurant-history-screen">
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} testID="history-back-button">
          <Ionicons name="chevron-back" size={28} color={colors.restaurant.foreground} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>HISTÓRICO</Text>
        <View style={styles.iconBtn} />
      </View>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={orders.length === 0 ? styles.emptyWrap : styles.list}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyBox} testID="empty-history">
              <Image
                source={{ uri: "https://static.prod-images.emergentagent.com/jobs/87d7ea89-b8f1-49de-a160-1030fa9edfbb/images/3e64ae1af00292a3e8772e0390da99c299926b50fc1e94716a44b517a3a05fdb.png" }}
                style={styles.emptyImg}
                resizeMode="contain"
              />
              <Text style={styles.emptyTitle}>Nenhum pedido ainda</Text>
              <Text style={styles.emptySub}>Os pedidos impressos aparecem aqui.</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push({ pathname: "/restaurant/preview", params: { id: item.id } })}
            onLongPress={() => handleDelete(item)}
            testID={`history-item-${item.id}`}
          >
            <View style={styles.cardLeft}>
              <Ionicons name="receipt" size={28} color={colors.primary} />
            </View>
            <View style={styles.cardBody}>
              {item.customer_name ? (
                <Text style={styles.cardName} numberOfLines={1}>{item.customer_name}</Text>
              ) : null}
              <Text style={styles.cardAddr} numberOfLines={2}>{item.address}</Text>
              <Text style={styles.cardDate}>{new Date(item.created_at).toLocaleString("pt-BR")}</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={colors.restaurant.mutedText} />
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.restaurant.background },
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.restaurant.border,
  },
  iconBtn: { padding: spacing.xs, minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  topTitle: { fontSize: 16, fontWeight: fontWeights.black, letterSpacing: 2, color: colors.restaurant.foreground },
  list: { padding: spacing.md, gap: spacing.sm },
  emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  emptyBox: { alignItems: "center" },
  emptyImg: { width: 180, height: 180, marginBottom: spacing.md },
  emptyTitle: { fontSize: 20, fontWeight: fontWeights.black, color: colors.restaurant.foreground },
  emptySub: { fontSize: 14, color: colors.restaurant.mutedText, marginTop: 4, textAlign: "center" },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.restaurant.card,
    borderWidth: 2,
    borderColor: colors.restaurant.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    minHeight: 88,
  },
  cardLeft: {
    width: 48,
    height: 48,
    backgroundColor: colors.restaurant.muted,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  cardBody: { flex: 1 },
  cardName: { fontSize: 14, fontWeight: fontWeights.bold, color: colors.restaurant.foreground },
  cardAddr: { fontSize: 15, fontWeight: fontWeights.semibold, color: colors.restaurant.foreground, marginTop: 2 },
  cardDate: { fontSize: 11, color: colors.restaurant.mutedText, marginTop: 4 },
});
