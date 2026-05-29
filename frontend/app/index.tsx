import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { colors, fontWeights, radii, spacing } from "@/src/lib/theme";

export default function ModeSelector() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} testID="mode-selector-screen">
      <View style={styles.header}>
        <View style={styles.logoBox}>
          <Text style={styles.logoSymbol}>▣</Text>
        </View>
        <Text style={styles.brand}>RotaQR</Text>
        <Text style={styles.tagline}>
          Compartilhe • Imprima • Entregue
        </Text>
      </View>

      <View style={styles.hero}>
        <Image
          source={{
            uri: "https://static.prod-images.emergentagent.com/jobs/87d7ea89-b8f1-49de-a160-1030fa9edfbb/images/6f82751b6324754b31bfa752b7e6822a1a5d9ee42afc0197c46ee7fcd532d9a5.png",
          }}
          style={styles.heroImage}
          resizeMode="contain"
        />
      </View>

      <View style={styles.modes}>
        <Text style={styles.chooseLabel}>ESCOLHA SEU MODO</Text>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.modeBtn, styles.restaurantBtn]}
          onPress={() => router.push("/restaurant")}
          testID="mode-restaurant-button"
        >
          <View style={styles.modeIconBox}>
            <Ionicons name="restaurant" size={32} color="#000" />
          </View>
          <View style={styles.modeText}>
            <Text style={styles.modeTitle}>RESTAURANTE</Text>
            <Text style={styles.modeSub}>Imprimir nota com QR</Text>
          </View>
          <Ionicons name="chevron-forward" size={28} color="#000" />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.modeBtn, styles.motoboyBtn]}
          onPress={() => router.push("/motoboy")}
          testID="mode-motoboy-button"
        >
          <View style={[styles.modeIconBox, styles.modeIconBoxDark]}>
            <Ionicons name="bicycle" size={32} color={colors.primary} />
          </View>
          <View style={styles.modeText}>
            <Text style={[styles.modeTitle, styles.modeTitleDark]}>MOTOBOY</Text>
            <Text style={[styles.modeSub, styles.modeSubDark]}>
              Escanear e abrir rota
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={28} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>v1.0 • MVP</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.restaurant.background,
    paddingHorizontal: spacing.lg,
  },
  header: { alignItems: "center", marginTop: spacing.lg },
  logoBox: {
    width: 64,
    height: 64,
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  logoSymbol: { fontSize: 36, fontWeight: fontWeights.black, color: "#000" },
  brand: {
    fontSize: 36,
    fontWeight: fontWeights.black,
    color: colors.restaurant.foreground,
    letterSpacing: -1,
  },
  tagline: {
    marginTop: spacing.xs,
    fontSize: 14,
    fontWeight: fontWeights.semibold,
    color: colors.restaurant.mutedText,
    letterSpacing: 1,
  },
  hero: { flex: 1, alignItems: "center", justifyContent: "center" },
  heroImage: { width: 240, height: 240 },
  modes: { paddingBottom: spacing.lg },
  chooseLabel: {
    fontSize: 12,
    fontWeight: fontWeights.bold,
    color: colors.restaurant.mutedText,
    letterSpacing: 2,
    marginBottom: spacing.md,
    textAlign: "center",
  },
  modeBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: radii.xl,
    marginBottom: spacing.md,
    minHeight: 88,
  },
  restaurantBtn: { backgroundColor: colors.primary },
  motoboyBtn: { backgroundColor: colors.motoboy.background },
  modeIconBox: {
    width: 56,
    height: 56,
    backgroundColor: "rgba(0,0,0,0.08)",
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  modeIconBoxDark: { backgroundColor: colors.motoboy.card },
  modeText: { flex: 1 },
  modeTitle: {
    fontSize: 20,
    fontWeight: fontWeights.black,
    color: "#000",
    letterSpacing: 1,
  },
  modeTitleDark: { color: colors.motoboy.foreground },
  modeSub: {
    fontSize: 14,
    color: "rgba(0,0,0,0.6)",
    fontWeight: fontWeights.medium,
    marginTop: 2,
  },
  modeSubDark: { color: colors.motoboy.mutedText },
  footer: {
    textAlign: "center",
    fontSize: 11,
    color: colors.restaurant.mutedText,
    paddingBottom: spacing.sm,
    letterSpacing: 1,
  },
});
