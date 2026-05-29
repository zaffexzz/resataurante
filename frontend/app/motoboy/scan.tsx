import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { colors, fontWeights, radii, spacing } from "@/src/lib/theme";

export default function Scanner() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const lock = useRef(false);

  const handleScanned = useCallback(
    ({ data }: { data: string }) => {
      if (lock.current) return;
      lock.current = true;
      setScanned(true);
      // Encode the scanned content and navigate to route screen
      router.replace({ pathname: "/motoboy/route", params: { value: data } });
    },
    [router],
  );

  if (!permission) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permWrap} testID="scanner-perm-screen">
        <View style={styles.permIcon}>
          <Ionicons name="camera-outline" size={64} color={colors.primary} />
        </View>
        <Text style={styles.permTitle}>Acesso à câmera</Text>
        <Text style={styles.permSub}>
          Precisamos da câmera para escanear o QR Code da nota e abrir a rota instantaneamente.
        </Text>
        {permission.canAskAgain ? (
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={requestPermission}
            testID="grant-permission-button"
          >
            <Text style={styles.primaryText}>PERMITIR CÂMERA</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => Linking.openSettings()}
            testID="open-settings-button"
          >
            <Text style={styles.primaryText}>ABRIR CONFIGURAÇÕES</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.secondaryBtn}
          testID="scanner-back-no-perm"
        >
          <Text style={styles.secondaryText}>VOLTAR</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container} testID="scanner-screen">
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={scanned ? undefined : handleScanned}
      />

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <View style={styles.top}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn} testID="scanner-close">
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.topText}>ESCANEAR QR</Text>
          <View style={styles.closeBtn} />
        </View>

        <View style={styles.reticleWrap}>
          <View style={styles.reticle}>
            <View style={[styles.corner, styles.tl]} />
            <View style={[styles.corner, styles.tr]} />
            <View style={[styles.corner, styles.bl]} />
            <View style={[styles.corner, styles.br]} />
          </View>
        </View>

        <View style={styles.bottom}>
          <Text style={styles.hint}>Aponte a câmera para o QR Code da nota</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const RETICLE = 280;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#000" },
  overlay: { flex: 1, justifyContent: "space-between" },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  closeBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  topText: { color: "#fff", fontWeight: fontWeights.black, letterSpacing: 2, fontSize: 16 },
  reticleWrap: { alignItems: "center", justifyContent: "center" },
  reticle: { width: RETICLE, height: RETICLE, position: "relative" },
  corner: { position: "absolute", width: 36, height: 36, borderColor: colors.primary, borderWidth: 0 },
  tl: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 8 },
  tr: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 8 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 8 },
  br: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 8 },
  bottom: { padding: spacing.lg, backgroundColor: "rgba(0,0,0,0.55)" },
  hint: { color: "#fff", textAlign: "center", fontSize: 16, fontWeight: fontWeights.semibold },

  permWrap: { flex: 1, backgroundColor: colors.motoboy.background, padding: spacing.lg, alignItems: "center", justifyContent: "center" },
  permIcon: { width: 120, height: 120, borderRadius: 60, backgroundColor: colors.motoboy.card, alignItems: "center", justifyContent: "center", marginBottom: spacing.lg },
  permTitle: { fontSize: 26, fontWeight: fontWeights.black, color: colors.motoboy.foreground, textAlign: "center" },
  permSub: { fontSize: 15, color: colors.motoboy.mutedText, textAlign: "center", marginTop: spacing.sm, marginBottom: spacing.lg, paddingHorizontal: spacing.md },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    minHeight: 64,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  primaryText: { fontSize: 18, fontWeight: fontWeights.black, color: "#000", letterSpacing: 1 },
  secondaryBtn: { marginTop: spacing.md, padding: spacing.md },
  secondaryText: { color: colors.motoboy.mutedText, fontWeight: fontWeights.bold, letterSpacing: 1 },
});
