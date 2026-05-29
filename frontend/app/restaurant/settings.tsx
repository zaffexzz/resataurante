import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { colors, fontWeights, radii, spacing } from "@/src/lib/theme";

export default function Settings() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container} testID="settings-screen">
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} testID="settings-back">
          <Ionicons name="chevron-back" size={28} color={colors.restaurant.foreground} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>CONFIGURAÇÕES</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.h1}>Impressora</Text>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Ionicons name="print" size={26} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Impressão via Sistema</Text>
              <Text style={styles.rowSub}>
                Usa a impressora padrão do dispositivo (PDF / AirPrint / Cloud Print).
              </Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>ATIVO</Text>
            </View>
          </View>
        </View>

        <View style={[styles.card, styles.cardMuted]}>
          <View style={styles.row}>
            <View style={[styles.iconBox, { backgroundColor: "rgba(0,0,0,0.08)" }]}>
              <Ionicons name="bluetooth" size={26} color={colors.restaurant.mutedText} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Impressora ESC/POS (Bluetooth)</Text>
              <Text style={styles.rowSub}>
                Conexão direta com impressora térmica via Bluetooth.
              </Text>
            </View>
            <View style={[styles.badge, styles.badgeSoon]}>
              <Text style={[styles.badgeText, { color: "#000" }]}>BUILD</Text>
            </View>
          </View>
          <Text style={styles.note}>
            ⚠ Esta funcionalidade requer um build nativo (não funciona no Expo Go).
            Após publicar o app, será possível parear impressoras 58mm/80mm.
          </Text>
        </View>

        <View style={[styles.card, styles.cardMuted]}>
          <View style={styles.row}>
            <View style={[styles.iconBox, { backgroundColor: "rgba(0,0,0,0.08)" }]}>
              <Ionicons name="wifi" size={26} color={colors.restaurant.mutedText} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Impressora ESC/POS (Wi-Fi)</Text>
              <Text style={styles.rowSub}>Conexão por IP local na mesma rede.</Text>
            </View>
            <View style={[styles.badge, styles.badgeSoon]}>
              <Text style={[styles.badgeText, { color: "#000" }]}>BUILD</Text>
            </View>
          </View>
        </View>

        <Text style={[styles.h1, { marginTop: spacing.xl }]}>Sobre</Text>
        <View style={styles.card}>
          <Text style={styles.rowTitle}>RotaQR</Text>
          <Text style={styles.rowSub}>
            Hub inteligente que transforma endereços em QR Codes de navegação
            impressos automaticamente junto da nota de entrega.
          </Text>
          <Text style={[styles.rowSub, { marginTop: spacing.xs }]}>Versão 1.0 • MVP</Text>
        </View>
      </ScrollView>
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
  content: { padding: spacing.lg, gap: spacing.md },
  h1: { fontSize: 24, fontWeight: fontWeights.black, color: colors.restaurant.foreground, marginBottom: spacing.sm },
  card: {
    backgroundColor: colors.restaurant.card,
    borderWidth: 2,
    borderColor: colors.restaurant.border,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  cardMuted: { opacity: 0.85 },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  iconBox: {
    width: 48,
    height: 48,
    backgroundColor: "rgba(255,184,0,0.15)",
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { fontSize: 16, fontWeight: fontWeights.bold, color: colors.restaurant.foreground },
  rowSub: { fontSize: 13, color: colors.restaurant.mutedText, marginTop: 2 },
  badge: { backgroundColor: colors.success, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.sm },
  badgeSoon: { backgroundColor: colors.primary },
  badgeText: { fontSize: 10, fontWeight: fontWeights.black, color: "#fff", letterSpacing: 1 },
  note: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.restaurant.muted,
    borderRadius: radii.md,
    fontSize: 12,
    color: colors.restaurant.mutedText,
    fontWeight: fontWeights.medium,
  },
});
