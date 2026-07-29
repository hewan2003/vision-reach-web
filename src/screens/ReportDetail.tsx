import { View, Text, StyleSheet, Pressable, ScrollView, Alert, Platform } from "react-native";
import { ArrowLeft, FileText, AlertTriangle, CheckCircle, Info } from "lucide-react-native";
import { colors } from "../theme";
import { AnalysisResult } from "../types";
import { BrandGradientBtn } from "../components/BrandGradientBtn";
import { ClinicianFeedback } from "../components/ClinicianFeedback";
import { downloadReport } from "../downloadReport";
import { fetchReport } from "../api";

const DR_LABELS = ["No DR", "Mild", "Moderate", "Severe", "Proliferative"];
const DR_COLORS = [colors.cyan, "#38bdf8", colors.orange, "#f97316", colors.red];

function ConfidenceBar({ value, color }: { value: number; color: string }) {
  return (
    <View style={bar.track}>
      <View style={[bar.fill, { width: `${Math.round(value * 100)}%` as any, backgroundColor: color }]} />
    </View>
  );
}

export function ReportDetail({
  result,
  date,
  onBack,
}: {
  result: AnalysisResult;
  date: string;
  onBack: () => void;
}) {
  const hasDr = result.dr !== undefined;
  const hasGlc = result.glc !== undefined;
  const drPositive = hasDr && result.dr!.score > 0;
  const glcPositive = hasGlc && result.glc!.score === 1;
  const isCritical = drPositive && glcPositive;
  const isWarning = drPositive || glcPositive;

  const outcomeColor = isCritical ? colors.red : isWarning ? colors.orange : colors.cyan;
  const outcomeBg = isCritical ? colors.redBg : isWarning ? colors.orangeBg : "#5cc8f01a";
  const outcomeBorder = isCritical ? colors.redBorder : isWarning ? colors.orangeBorder : "#5cc8f040";
  const OutcomeIcon = isWarning ? AlertTriangle : CheckCircle;

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
      {/* Back */}
      <Pressable onPress={onBack} style={styles.backRow}>
        <ArrowLeft color={colors.cyan} strokeWidth={2.5} width={16} height={16} />
        <Text style={styles.backText}>Past Scans</Text>
      </Pressable>

      {/* Report header */}
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <FileText color={colors.cyan} strokeWidth={1.75} width={20} height={20} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.reportTitle}>VisionReach Screening Report</Text>
          <Text style={styles.reportSub}>AI-assisted pre-screening · not a clinical diagnosis</Text>
        </View>
      </View>

      {/* Patient info */}
      <View style={styles.infoGrid}>
        <View style={styles.infoCell}>
          <Text style={styles.infoLabel}>Patient ID</Text>
          <Text style={styles.infoValue}>{result.patientId}</Text>
        </View>
        <View style={styles.infoCell}>
          <Text style={styles.infoLabel}>Exam Date</Text>
          <Text style={styles.infoValue}>{result.examDate}</Text>
        </View>
        <View style={styles.infoCell}>
          <Text style={styles.infoLabel}>Processing Date</Text>
          <Text style={styles.infoValue}>{date}</Text>
        </View>
        <View style={styles.infoCell}>
          <Text style={styles.infoLabel}>Exam Quality</Text>
          <Text style={[styles.infoValue, { color: result.examQuality === "good" ? colors.cyan : colors.orange, textTransform: "capitalize" }]}>
            {result.examQuality}
          </Text>
        </View>
      </View>

      {/* Outcome */}
      <View style={[styles.outcomeBanner, { backgroundColor: outcomeBg, borderColor: outcomeBorder }]}>
        <OutcomeIcon color={outcomeColor} strokeWidth={1.75} width={18} height={18} style={{ marginTop: 1 }} />
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={[styles.outcomeLabel, { color: outcomeColor }]}>Outcome</Text>
          <Text style={[styles.outcomeText, { color: outcomeColor }]}>{result.outcome}</Text>
          <Text style={[styles.outcomeRec, { color: outcomeColor }]}>{result.recommendation}</Text>
        </View>
      </View>

      {/* DR + GLC cards */}
      <Text style={styles.sectionLabel}>Screening Assessment</Text>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {/* DR */}
        {hasDr && (
          <View style={[styles.assessCard, { borderColor: `${DR_COLORS[result.dr!.score]}40` }]}>
            <Text style={styles.assessLabel}>Diabetic Retinopathy</Text>
            <Text style={[styles.assessPrediction, { color: drPositive ? colors.orange : colors.cyan }]}>
              {result.dr!.prediction}
            </Text>
            {/* Score segments */}
            <View style={{ flexDirection: "row", gap: 3 }}>
              {DR_LABELS.map((_, i) => (
                <View key={i} style={[bar.segment, { backgroundColor: i <= result.dr!.score ? DR_COLORS[result.dr!.score] : colors.border }]} />
              ))}
            </View>
            <Text style={styles.assessScore}>Score: {result.dr!.score} / 4</Text>
            <ConfidenceBar value={result.dr!.confidence} color={drPositive ? colors.orange : colors.cyan} />
            <Text style={styles.assessConf}>{(result.dr!.confidence * 100).toFixed(1)}% confidence</Text>
          </View>
        )}

        {/* GLC */}
        {hasGlc && (
          <View style={[styles.assessCard, { borderColor: glcPositive ? `${colors.red}40` : `${colors.cyan}40` }]}>
            <Text style={styles.assessLabel}>Glaucoma</Text>
            <Text style={[styles.assessPrediction, { color: glcPositive ? colors.red : colors.cyan }]}>
              {result.glc!.prediction}
            </Text>
            <View style={{ flexDirection: "row", gap: 3 }}>
              {[0, 1].map((i) => (
                <View key={i} style={[bar.segment, { flex: 1, backgroundColor: i <= result.glc!.score ? (glcPositive ? colors.red : colors.cyan) : colors.border }]} />
              ))}
            </View>
            <Text style={styles.assessScore}>Score: {result.glc!.score} / 1</Text>
            <ConfidenceBar value={result.glc!.confidence} color={glcPositive ? colors.red : colors.cyan} />
            <Text style={styles.assessConf}>{(result.glc!.confidence * 100).toFixed(1)}% confidence</Text>
          </View>
        )}
      </View>

      {/* AI Results table */}
      <Text style={styles.sectionLabel}>AI Results</Text>
      <View style={styles.table}>
        <View style={[styles.tableRow, styles.tableHead]}>
          <Text style={[styles.tableCell, styles.tableHeadText]}>Condition</Text>
          <Text style={[styles.tableCell, styles.tableHeadText]}>Prediction</Text>
          <Text style={[styles.tableCell, styles.tableHeadText, { textAlign: "right" }]}>Confidence</Text>
        </View>
        {[
          ...(hasDr ? [{ label: "DR", prediction: result.dr!.prediction, confidence: result.dr!.confidence, positive: drPositive }] : []),
          ...(hasGlc ? [{ label: "GLC", prediction: result.glc!.prediction, confidence: result.glc!.confidence, positive: glcPositive }] : []),
        ].map((row) => (
          <View key={row.label} style={styles.tableRow}>
            <Text style={[styles.tableCell, styles.tableCellText]}>{row.label}</Text>
            <Text style={[styles.tableCell, styles.tableCellText, { color: row.positive ? colors.red : colors.cyan, fontWeight: "700" }]}>
              {row.prediction}
            </Text>
            <Text style={[styles.tableCell, styles.tableCellText, { textAlign: "right" }]}>
              {row.confidence.toFixed(4)}
            </Text>
          </View>
        ))}
      </View>

      {/* Score key */}
      <View style={styles.keyCard}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 10 }}>
          <Info color={colors.mutedForeground} strokeWidth={1.75} width={13} height={13} />
          <Text style={styles.keyTitle}>Score Explanation</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 20 }}>
          {hasDr && (
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.keyHead}>DR (0–4)</Text>
              {DR_LABELS.map((l, i) => (
                <Text key={i} style={[styles.keyRow, result.dr!.score === i && { fontWeight: "700", color: DR_COLORS[i] }]}>
                  {i}: {l}
                </Text>
              ))}
            </View>
          )}
          {hasGlc && (
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.keyHead}>GLC (0–1)</Text>
              {["Not suspicious", "Suspicious"].map((l, i) => (
                <Text key={i} style={[styles.keyRow, result.glc!.score === i && { fontWeight: "700", color: i === 0 ? colors.cyan : colors.red }]}>
                  {i}: {l}
                </Text>
              ))}
            </View>
          )}
        </View>
      </View>

      {/* Clinical note / disclaimer */}
      <View style={styles.disclaimer}>
        <AlertTriangle color={colors.orange} strokeWidth={2} width={14} height={14} style={{ marginTop: 1 }} />
        <Text style={styles.disclaimerText}>
          This report is generated by the VisionReach prototype system. It is intended for AI-assisted screening support only and is not a final clinical diagnosis. All positive or suspicious results should be reviewed by a qualified eye-care professional.
        </Text>
      </View>

      <BrandGradientBtn
        label="Download Report (PDF)"
        icon={<FileText color="#fff" width={15} height={15} />}
        onPress={async () => {
          try {
            // reportUrl is only populated immediately after a fresh scan; for
            // past scans loaded from History, the PDF is regenerated on
            // demand from the persisted prediction row + image.
            const reportUrl = result.reportUrl ?? (result.predictionId ? await fetchReport(result.predictionId) : undefined);
            if (!reportUrl) {
              const message = "No PDF report was saved for this scan.";
              if (Platform.OS === "web") window.alert(message);
              else Alert.alert("No report available", message);
              return;
            }
            await downloadReport(reportUrl, `VisionReach_Report_${result.patientId}.pdf`);
          } catch (err) {
            const message = err instanceof Error ? err.message : "Could not download the report.";
            if (Platform.OS === "web") window.alert(message);
            else Alert.alert("Download failed", message);
          }
        }}
      />

      {!!result.predictionId && (
        <ClinicianFeedback predictionId={result.predictionId} scanType={hasDr ? "dr" : "glaucoma"} />
      )}
    </ScrollView>
  );
}

const bar = StyleSheet.create({
  track: { height: 5, borderRadius: 99, backgroundColor: colors.border, overflow: "hidden", marginTop: 2 },
  fill: { height: "100%", borderRadius: 99 },
  segment: { flex: 1, height: 5, borderRadius: 3 },
});

const styles = StyleSheet.create({
  container: { gap: 14, paddingBottom: 32 },
  backRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  backText: { fontSize: 14, fontWeight: "700", color: colors.cyan },

  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingBottom: 4 },
  headerIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: `${colors.cyan}12`, borderWidth: 1.5, borderColor: `${colors.cyan}30`, alignItems: "center", justifyContent: "center" },
  reportTitle: { fontSize: 15, fontWeight: "800", color: colors.foreground },
  reportSub: { fontSize: 11, color: colors.mutedForeground, marginTop: 2 },

  infoGrid: { flexDirection: "row", flexWrap: "wrap", borderRadius: 14, borderWidth: 1, borderColor: colors.border, overflow: "hidden" },
  infoCell: { width: "50%", padding: 12, borderRightWidth: 1, borderBottomWidth: 1, borderColor: colors.border },
  infoLabel: { fontSize: 10, color: colors.mutedForeground, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.6 },
  infoValue: { fontSize: 13, fontWeight: "600", color: colors.foreground, marginTop: 2 },

  outcomeBanner: { flexDirection: "row", gap: 10, alignItems: "flex-start", borderRadius: 14, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 12 },
  outcomeLabel: { fontSize: 10, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.6 },
  outcomeText: { fontSize: 13, fontWeight: "700", lineHeight: 18 },
  outcomeRec: { fontSize: 12, fontWeight: "500", opacity: 0.85 },

  sectionLabel: { fontSize: 11, fontWeight: "700", color: colors.mutedForeground, textTransform: "uppercase", letterSpacing: 0.8 },

  assessCard: { flex: 1, borderRadius: 14, borderWidth: 1.5, backgroundColor: colors.white, padding: 12, gap: 6 },
  assessLabel: { fontSize: 10, fontWeight: "700", color: colors.mutedForeground, textTransform: "uppercase", letterSpacing: 0.7 },
  assessPrediction: { fontSize: 15, fontWeight: "800" },
  assessScore: { fontSize: 10, color: colors.mutedForeground },
  assessConf: { fontSize: 10, color: colors.mutedForeground, marginTop: 1 },

  table: { borderRadius: 14, borderWidth: 1, borderColor: colors.border, overflow: "hidden" },
  tableRow: { flexDirection: "row", paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  tableHead: { backgroundColor: "#f3f4f680" },
  tableCell: { flex: 1 },
  tableHeadText: { fontSize: 11, fontWeight: "700", color: colors.mutedForeground, textTransform: "uppercase", letterSpacing: 0.6 },
  tableCellText: { fontSize: 13, color: colors.foreground },

  keyCard: { borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: "#f3f4f680", padding: 14 },
  keyTitle: { fontSize: 11, fontWeight: "700", color: colors.mutedForeground, textTransform: "uppercase", letterSpacing: 0.7 },
  keyHead: { fontSize: 11, fontWeight: "700", color: colors.foreground, marginBottom: 2 },
  keyRow: { fontSize: 11, color: colors.mutedForeground, lineHeight: 17 },

  disclaimer: { flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: colors.orangeBg, borderWidth: 1, borderColor: colors.orangeBorder, borderRadius: 12, padding: 12 },
  disclaimerText: { flex: 1, fontSize: 11, color: colors.orangeText, lineHeight: 17 },
});
