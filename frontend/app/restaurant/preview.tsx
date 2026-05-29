import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import QRCode from "react-native-qrcode-svg";
import * as Print from "expo-print";

import { api, Order } from "@/src/lib/api";
import { colors, fontWeights, radii, spacing } from "@/src/lib/theme";

export default function Preview() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [printing, setPrinting] = useState(false);
  const qrRef = useRef<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const list = await api.listOrders();
        const found = list.find((o) => o.id === id);
        if (!found) {
          Alert.alert("Não encontrado", "Pedido não encontrado.");
          router.back();
          return;
        }
        setOrder(found);
      } catch (e: any) {
        Alert.alert("Erro", e?.message || "Falha ao carregar pedido");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, router]);

  const qrValue = useMemo(() => (order ? order.maps_url : ""), [order]);

  const printedAt = useMemo(() => {
    if (!order) return "";
    const d = new Date(order.created_at);
    return d.toLocaleString("pt-BR");
  }, [order]);

  const handlePrint = async () => {
    if (!order) return;
    setPrinting(true);
    try {
      const qrPng: string = await new Promise((resolve, reject) => {
        if (!qrRef.current) return reject(new Error("QR não disponível"));
        qrRef.current.toDataURL((data: string) => resolve(data));
      });

      const html = `
<!DOCTYPE html>
<html><head><meta charset="utf-8" />
<style>
  @page { size: 80mm auto; margin: 4mm; }
  body { font-family: 'Courier New', monospace; color: #000; }
  .center { text-align: center; }
  .h1 { font-size: 18px; font-weight: 900; letter-spacing: 2px; }
  .h2 { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
  .sep { border-top: 2px dashed #000; margin: 8px 0; }
  .row { font-size: 12px; margin: 3px 0; }
  .addr { font-size: 16px; font-weight: 900; line-height: 1.3; }
  .qr { display: flex; justify-content: center; margin: 10px 0; }
  .qr img { width: 220px; height: 220px; }
  .small { font-size: 10px; color: #333; }
</style></head>
<body>
  <div class="center h1">ROTAQR</div>
  <div class="center small">${printedAt}</div>
  <div class="sep"></div>
  ${order.customer_name ? `<div class="h2">Cliente</div><div class="row">${escapeHtml(order.customer_name)}</div>` : ""}
  <div class="h2">Endereço</div>
  <div class="addr">${escapeHtml(order.address)}</div>
  ${order.phone ? `<div class="h2" style="margin-top:6px">Telefone</div><div class="row">${escapeHtml(order.phone)}</div>` : ""}
  ${order.observations ? `<div class="h2" style="margin-top:6px">Observações</div><div class="row">${escapeHtml(order.observations)}</div>` : ""}
  <div class="sep"></div>
  <div class="center h2">Escaneie e abra a rota</div>
  <div class="qr"><img src="data:image/png;base64,${qrPng}" /></div>
  <div class="center small">Google Maps / Waze</div>
  <div class="sep"></div>
  <div class="center small">RotaQR • #${order.id.slice(0, 8)}</div>
</body></html>`;

      await Print.printAsync({ html });
    } catch (e: any) {
      if (!String(e?.message || "").includes("cancel")) {
        Alert.alert("Erro de impressão", e?.message || "Falha ao imprimir");
      }
    } finally {
      setPrinting(false);
    }
  };

  if (loading || !order) {
    return (
      <SafeAreaView style={styles.containerLoading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} testID="preview-screen">
      <View style={styles.topbar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} testID="preview-back-button">
          <Ionicons name="chevron-back" size={28} color={colors.restaurant.foreground} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>PRÉVIA DA NOTA</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.receipt} testID="receipt-preview">
          <Text style={styles.receiptBrand}>ROTAQR</Text>
          <Text style={styles.receiptDate}>{printedAt}</Text>

          <View style={styles.dashed} />

          {order.customer_name ? (
            <>
              <Text style={styles.label}>CLIENTE</Text>
              <Text style={styles.value} testID="receipt-customer">{order.customer_name}</Text>
            </>
          ) : null}

          <Text style={styles.label}>ENDEREÇO</Text>
          <Text style={styles.address} testID="receipt-address">{order.address}</Text>

          {order.phone ? (
            <>
              <Text style={styles.label}>TELEFONE</Text>
              <Text style={styles.value}>{order.phone}</Text>
            </>
          ) : null}

          {order.observations ? (
            <>
              <Text style={styles.label}>OBSERVAÇÕES</Text>
              <Text style={styles.value}>{order.observations}</Text>
            </>
          ) : null}

          <View style={styles.dashed} />

          <Text style={styles.qrTitle}>ESCANEIE E ABRA A ROTA</Text>
          <View style={styles.qrBox}>
            <QRCode
              value={qrValue}
              size={220}
              getRef={(c) => (qrRef.current = c)}
            />
          </View>
          <Text style={styles.qrFooter}>Google Maps / Waze</Text>

          <View style={styles.dashed} />
          <Text style={styles.receiptId}>#{order.id.slice(0, 8)}</Text>
        </View>
      </ScrollView>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.primaryBtn, printing && styles.btnDisabled]}
          onPress={handlePrint}
          disabled={printing}
          testID="print-button"
        >
          {printing ? (
            <ActivityIndicator color="#000" />
          ) : (
            <>
              <Ionicons name="print" size={26} color="#000" />
              <Text style={styles.primaryText}>IMPRIMIR</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.restaurant.background },
  containerLoading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.restaurant.background },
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
  content: { padding: spacing.lg },
  receipt: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: colors.restaurant.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
  receiptBrand: {
    fontSize: 24,
    fontWeight: fontWeights.black,
    textAlign: "center",
    letterSpacing: 3,
    color: "#000",
  },
  receiptDate: {
    fontSize: 11,
    color: colors.restaurant.mutedText,
    textAlign: "center",
    marginTop: 2,
  },
  dashed: {
    borderTopWidth: 2,
    borderColor: "#000",
    borderStyle: "dashed",
    marginVertical: spacing.md,
  },
  label: {
    fontSize: 11,
    fontWeight: fontWeights.bold,
    letterSpacing: 2,
    color: colors.restaurant.mutedText,
    marginTop: spacing.sm,
  },
  value: {
    fontSize: 15,
    color: "#000",
    fontWeight: fontWeights.semibold,
    marginTop: 2,
  },
  address: {
    fontSize: 22,
    fontWeight: fontWeights.black,
    color: "#000",
    lineHeight: 28,
    marginTop: 4,
  },
  qrTitle: {
    fontSize: 12,
    fontWeight: fontWeights.bold,
    textAlign: "center",
    letterSpacing: 1,
    color: "#000",
  },
  qrBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.md,
  },
  qrFooter: {
    fontSize: 11,
    color: colors.restaurant.mutedText,
    textAlign: "center",
  },
  receiptId: {
    fontSize: 11,
    color: colors.restaurant.mutedText,
    textAlign: "center",
    letterSpacing: 1,
  },
  actions: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.restaurant.border,
    backgroundColor: colors.restaurant.card,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    minHeight: 72,
  },
  primaryText: {
    fontSize: 22,
    fontWeight: fontWeights.black,
    color: "#000",
    letterSpacing: 2,
  },
  btnDisabled: { opacity: 0.5 },
});
