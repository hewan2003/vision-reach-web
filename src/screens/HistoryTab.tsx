import { useState } from "react";
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { Eye, Clock, ChevronRight, FileText } from "lucide-react-native";
import { colors, severityConfig } from "../theme";
import { usePredictions } from "../hooks/usePredictions";
import { AnalysisResult } from "../types";
import { FadeInView } from "../components/anim";
import { ReportDetail } from "./ReportDetail";

type SelectedReport = { result: AnalysisResult; date: string } | null;

export function HistoryTab() {
  const [selected, setSelected] = useState<SelectedReport>(null);
  const { items, loading, error } = usePredictions();

  if (selected) {
    return (
      <ReportDetail
        result={selected.result}
        date={selected.date}
        onBack={() => setSelected(null)}
      />
    );
  }

  return (
    <FadeInView style={{ gap: 16 }}>
      <View>
        <Text style={styles.h1}>Past Retinal Scans</Text>
        <Text style={styles.lead}>Your recent retinal scan uploads and pre-screening results.</Text>
      </View>

      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerText}>
          Pre-screening only — not a clinical diagnosis. Results must be reviewed by a qualified eye-care professional.
        </Text>
      </View>

      {loading && <ActivityIndicator color={colors.cyan} />}
      {!!error && <Text style={styles.error}>{error}</Text>}
      {!loading && !error && items.length === 0 && (
        <Text style={styles.lead}>No scans yet — run one from the Scan tab.</Text>
      )}

      <View style={{ gap: 8 }}>
        {items.map((item) => {
          const cfg = severityConfig[item.tone];
          return (
            <Pressable
              key={item.id}
              style={styles.row}
              onPress={() => setSelected({ result: item.result, date: item.date })}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1 }}>
                <View style={styles.thumb}>
                  <Eye color={colors.cyan} strokeWidth={1.75} width={16} height={16} />
                </View>
                <View style={{ gap: 2 }}>
                  <Text style={styles.label}>{item.label}</Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <Clock color={colors.mutedForeground} width={11} height={11} />
                    <Text style={styles.date}>{item.date}</Text>
                  </View>
                  {item.hasReport && (
                    <View style={styles.reportPill}>
                      <FileText color={colors.cyan} strokeWidth={2} width={10} height={10} />
                      <Text style={styles.reportText}>Tap to view report</Text>
                    </View>
                  )}
                </View>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={[styles.badge, { backgroundColor: cfg.badgeBg }]}>
                  <Text style={[styles.badgeText, { color: cfg.badgeText }]}>{item.status}</Text>
                </View>
                <ChevronRight color={colors.mutedForeground} width={14} height={14} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 20, fontWeight: "800", color: colors.foreground },
  lead: { fontSize: 14, color: colors.mutedForeground, marginTop: 4 },
  disclaimer: {
    backgroundColor: colors.orangeBg, borderWidth: 1,
    borderColor: colors.orangeBorder, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  disclaimerText: { fontSize: 11, color: colors.orangeText, lineHeight: 16 },
  error: { fontSize: 12, color: colors.red, backgroundColor: colors.redBg, borderWidth: 1, borderColor: colors.redBorder, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  row: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    borderRadius: 12, backgroundColor: "#f3f4f680",
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: 16, paddingVertical: 12,
  },
  thumb: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: `${colors.cyan}12`, borderWidth: 1.5,
    borderColor: `${colors.cyan}20`, alignItems: "center", justifyContent: "center",
  },
  label: { fontSize: 13, fontWeight: "700", color: colors.foreground },
  date: { fontSize: 11, color: colors.mutedForeground },
  reportPill: { flexDirection: "row", alignItems: "center", gap: 4 },
  reportText: { fontSize: 10, color: colors.cyan, fontWeight: "600" },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  badgeText: { fontSize: 10, fontWeight: "800" },
});
