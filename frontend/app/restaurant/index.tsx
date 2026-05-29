import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";

import { api } from "@/src/lib/api";
import { colors, fontWeights, radii, spacing } from "@/src/lib/theme";

const EXAMPLE = `Cliente: Maria Silva
Rua das Flores, 123, Apto 42
Bairro Jardim, CEP 04567-890
Telefone: (11) 98765-4321
Obs: Tocar a campainha duas vezes`;

export default function RestaurantHome() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const handlePaste = useCallback(async () => {
    const clip = await Clipboard.getStringAsync();
    if (clip && clip.trim()) {
      setText(clip);
    } else {
      Alert.alert("Área de transferência vazia", "Copie o texto do pedido primeiro.");
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!text.trim()) {
      Alert.alert("Texto vazio", "Cole ou digite o texto do pedido.");
      return;
    }
    setBusy(true);
    try {
      const parsed = await api.parseAddress(text);
      const order = await api.createOrder({
        customer_name: parsed.customer_name,
        address: parsed.address,
        observations: parsed.observations,
        phone: parsed.phone,
        raw_text: parsed.raw_text,
      });
      router.push({ pathname: "/restaurant/preview", params: { id: order.id } });
      setText("");
    } catch (e: any) {
      Alert.alert("Erro", e?.message || "Falha ao processar o pedido");
    } finally {
      setBusy(false);
    }
  }, [text, router]);

  return (
    <SafeAreaView style={styles.container} testID="restaurant-home-screen">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.topbar}>
          <TouchableOpacity
            onPress={() => router.replace("/")}
            style={styles.iconBtn}
            testID="back-button"
          >
            <Ionicons name="chevron-back" size={28} color={colors.restaurant.foreground} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>RESTAURANTE</Text>
          <TouchableOpacity
            onPress={() => router.push("/restaurant/settings")}
            style={styles.iconBtn}
            testID="settings-button"
          >
            <Ionicons name="settings-outline" size={26} color={colors.restaurant.foreground} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.h1}>Novo Pedido</Text>
          <Text style={styles.sub}>
            Cole o texto do pedido (iFood, WhatsApp). Vamos extrair o endereço automaticamente.
          </Text>

          <View style={styles.inputWrap}>
            <TextInput
              value={text}
              onChangeText={setText}
              multiline
              placeholder={EXAMPLE}
              placeholderTextColor={colors.restaurant.mutedText}
              style={styles.input}
              testID="order-text-input"
            />
          </View>

          <TouchableOpacity
            style={styles.pasteBtn}
            onPress={handlePaste}
            testID="paste-button"
          >
            <Ionicons name="clipboard-outline" size={22} color={colors.restaurant.foreground} />
            <Text style={styles.pasteText}>COLAR DA ÁREA DE TRANSFERÊNCIA</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.primaryBtn, (!text.trim() || busy) && styles.btnDisabled]}
            onPress={handleGenerate}
            disabled={!text.trim() || busy}
            testID="generate-qr-button"
          >
            {busy ? (
              <ActivityIndicator color="#000" />
            ) : (
              <>
                <Ionicons name="qr-code" size={24} color="#000" />
                <Text style={styles.primaryText}>GERAR NOTA + QR</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.historyBtn}
            onPress={() => router.push("/restaurant/history")}
            testID="history-button"
          >
            <Ionicons name="time-outline" size={22} color={colors.restaurant.foreground} />
            <Text style={styles.historyText}>VER HISTÓRICO</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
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
  topTitle: {
    fontSize: 16,
    fontWeight: fontWeights.black,
    letterSpacing: 2,
    color: colors.restaurant.foreground,
  },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  h1: {
    fontSize: 34,
    fontWeight: fontWeights.black,
    color: colors.restaurant.foreground,
    letterSpacing: -1,
  },
  sub: {
    fontSize: 15,
    color: colors.restaurant.mutedText,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    fontWeight: fontWeights.medium,
  },
  inputWrap: {
    backgroundColor: colors.restaurant.card,
    borderWidth: 2,
    borderColor: colors.restaurant.border,
    borderRadius: radii.lg,
    marginBottom: spacing.md,
  },
  input: {
    minHeight: 180,
    padding: spacing.md,
    fontSize: 16,
    color: colors.restaurant.foreground,
    textAlignVertical: "top",
    fontWeight: fontWeights.medium,
  },
  pasteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.restaurant.foreground,
    backgroundColor: "transparent",
    marginBottom: spacing.md,
    minHeight: 56,
  },
  pasteText: {
    fontSize: 14,
    fontWeight: fontWeights.bold,
    color: colors.restaurant.foreground,
    letterSpacing: 1,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    minHeight: 72,
    marginBottom: spacing.md,
  },
  primaryText: {
    fontSize: 20,
    fontWeight: fontWeights.black,
    color: "#000",
    letterSpacing: 1,
  },
  btnDisabled: { opacity: 0.4 },
  historyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.restaurant.muted,
    minHeight: 56,
  },
  historyText: {
    fontSize: 14,
    fontWeight: fontWeights.bold,
    color: colors.restaurant.foreground,
    letterSpacing: 1,
  },
});
