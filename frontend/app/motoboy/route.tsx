import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { api } from "@/src/lib/api";
import { colors, fontWeights, radii, spacing } from "@/src/lib/theme";

function decodeScanned(raw: string): { address: string; mapsUrl: string } {
  const trimmed = (raw || "").trim();
  // If the QR contains a Google Maps URL, extract the destination
  const mapsMatch = trimmed.match(/destination=([^&\s]+)/i);
  if (mapsMatch) {
    const address = decodeURIComponent(mapsMatch[1]).replace(/\+/g, " ");
    return { address, mapsUrl: trimmed };
  }
  // Waze URL ?q=
  const wazeMatch = trimmed.match(/[?&]q=([^&\s]+)/i);
  if (wazeMatch) {
    const address = decodeURIComponent(wazeMatch[1]).replace(/\+/g, " ");
    return { address, mapsUrl: trimmed };
  }
  // Geo URI
  if (trimmed.startsWith("geo:")) {
    return { address: trimmed, mapsUrl: trimmed };
  }
  // Fallback: treat as plain address
  const address = trimmed;
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
  return { address, mapsUrl };
}

export default function Route() {
  const router = useRouter();
  const { value } = useLocalSearchParams<{ value: string }>();
  const [saved, setSaved] = useState(false);

  const { address, mapsUrl } = useMemo(
    () => decodeScanned(String(value || "")),
    [value],
  );

  const wazeUrl = useMemo(
    () => `https://waze.com/ul?q=${encodeURIComponent(address)}&navigate=yes`,
    [address],
  );

  useEffect(() => {
    if (!address) return;
    (async () => {
      try {
        await api.createDelivery({
          address,
          maps_url: mapsUrl,
          navigation_app: null,
        });
        setSaved(true);
      } catch {
        // silently ignore — do not block the rider
      }
    })();
  }, [address, mapsUrl]);

  const open = async (url: string, label: string) => {
    try {
      const can = await Linking.canOpenURL(url);
      if (!can) throw new Error("Não foi possível abrir " + label);
      await Linking.openURL(url);
    } catch (e: any) {
      Alert.alert("Erro", e?.message || "Falha ao abrir " + label);
    }
  };

  return (
    <SafeAreaView style={styles.container} testID="route-screen">
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.replace("/motoboy")} style={styles.iconBtn} testID="route-back">
          <Ionicons name="chevron-back" size={28} color={colors.motoboy.foreground} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>ROTA</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.successBadge}>
          <Ionicons name="checkmark-circle" size={22} color="#000" />
          <Text style={styles.successText}>QR LIDO COM SUCESSO</Text>
        </View>

        <Text style={styles.label}>ENDEREÇO DE ENTREGA</Text>
        <View style={styles.addressBox} testID="scanned-address-box">
          <Text style={styles.address}>{address}</Text>
        </View>

        {saved ? (
          <Text style={styles.savedText}>Entrega registrada no histórico.</Text>
        ) : null}

        <TouchableOpacity
          style={[styles.primaryBtn, { backgroundColor: "#33CCFF" }]}
          onPress={() => open(wazeUrl, "Waze")}
          testID="open-waze-button"
        >
          <Ionicons name="navigate" size={28} color="#000" />
          <Text style={styles.primaryText}>ABRIR NO WAZE</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => open(mapsUrl, "Google Maps")}
          testID="open-maps-button"
        >
          <Ionicons name="map" size={28} color="#000" />
          <Text style={styles.primaryText}>ABRIR NO GOOGLE MAPS</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => router.replace("/motoboy/scan")}
          testID="scan-again-button"
        >
          <Ionicons name="qr-code" size={22} color={colors.motoboy.foreground} />
          <Text style={styles.secondaryText}>ESCANEAR OUTRO QR</Text>
        </TouchableOpacity>
      </ScrollView>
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
  content: { padding: spacing.lg, gap: spacing.md },
  successBadge: {
    flexDirection: "row",
    alignSelf: "flex-start",
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    alignItems: "center",
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  successText: { fontSize: 12, fontWeight: fontWeights.black, color: "#000", letterSpacing: 1 },
  label: {
    fontSize: 12,
    fontWeight: fontWeights.bold,
    letterSpacing: 2,
    color: colors.motoboy.mutedText,
  },
  addressBox: {
    backgroundColor: colors.motoboy.card,
    borderWidth: 2,
    borderColor: colors.motoboy.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  address: {
    fontSize: 24,
    fontWeight: fontWeights.black,
    color: colors.motoboy.foreground,
    lineHeight: 30,
  },
  savedText: {
    fontSize: 12,
    color: colors.motoboy.mutedText,
    marginBottom: spacing.sm,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    minHeight: 80,
  },
  primaryText: { fontSize: 20, fontWeight: fontWeights.black, color: "#000", letterSpacing: 1 },
  secondaryBtn: {
    marginTop: spacing.sm,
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
