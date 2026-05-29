import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { colors, fontWeights, radii, spacing } from "@/src/lib/theme";

export default function MotoboyHome() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container} testID="motoboy-home-screen">
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.replace("/")} style={styles.iconBtn} testID="motoboy-back">
          <Ionicons name="chevron-back" size={28} color={colors.motoboy.foreground} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>MOTOBOY</Text>
        <View style={styles.iconBtn} />
      </View>

      <View style={styles.content}>
        <Image
          source={{ uri: "https://static.prod-images.emergentagent.com/jobs/87d7ea89-b8f1-49de-a160-1030fa9edfbb/images/0df882d7a3a4c144f5ab9775119ea5b8da700ba2b033dfc1377139d62c2dac3d.png" }}
          style={styles.hero}
          resizeMode="contain"
        />
        <Text style={styles.title}>Pronto para entregar?</Text>
        <Text style={styles.subtitle}>Aponte a câmera para o QR Code da nota.</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => router.push("/motoboy/scan")}
          testID="scan-qr-button"
        >
          <Ionicons name="qr-code" size={32} color="#000" />
          <Text style={styles.primaryText}>ESCANEAR QR</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => router.push("/motoboy/history")}
          testID="motoboy-history-button"
        >
          <Ionicons name="time-outline" size={22} color={colors.motoboy.foreground} />
          <Text style={styles.secondaryText}>HISTÓRICO DE ENTREGAS</Text>
        </TouchableOpacity>
      </View>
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
  content: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  hero: { width: 200, height: 200, marginBottom: spacing.lg },
  title: { fontSize: 28, fontWeight: fontWeights.black, color: colors.motoboy.foreground, textAlign: "center" },
  subtitle: { fontSize: 16, color: colors.motoboy.mutedText, textAlign: "center", marginTop: spacing.xs },
  actions: { padding: spacing.lg, gap: spacing.md },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    minHeight: 88,
  },
  primaryText: { fontSize: 24, fontWeight: fontWeights.black, color: "#000", letterSpacing: 2 },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.motoboy.border,
    backgroundColor: colors.motoboy.card,
    minHeight: 64,
  },
  secondaryText: { fontSize: 14, fontWeight: fontWeights.bold, color: colors.motoboy.foreground, letterSpacing: 1 },
});
