import { useState } from "react";
import { View, Text, StyleSheet, Image, Alert, Platform } from "react-native";
import { AlertTriangle, CheckCircle, Info, FileText } from "lucide-react-native";
import { colors } from "../theme";
import { AppState, AnalysisResult, ScanType } from "../types";
import { BrandGradientBtn } from "../components/BrandGradientBtn";
import { ClinicianFeedback } from "../components/ClinicianFeedback";
import { FadeInView, Spinner, ScanningLine, PulseDot } from "../components/anim";
import { downloadReport } from "../downloadReport";

const DR_LABELS = ["No DR", "Mild", "Moderate", "Severe", "Proliferative"];
const DR_COLORS = [colors.cyan, "#38bdf8", colors.orange, "#f97316", colors.red];
const GLC_LABELS = ["Non Glaucoma", "Glaucoma"];

function ConfidenceBar({ value, color }: { value: number; color: string }) {
  return (
    <View style={barStyles.track}>
      <View style={[barStyles.fill, { width: `${Math.round(value * 100)}%` as any, backgroundColor: color }]} />
    </View>
  );
}

function DrScoreSegments({ score }: { score: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 3 }}>
      {DR_LABELS.map((_, i) => (
        <View
          key={i}
          style={[
            barStyles.segment,
            { backgroundColor: i <= score ? DR_COLORS[score] : colors.border },
          ]}
        />
      ))}
    </View>
  );
}

export function AnalysisFlow({
  imageUri,
  appState,
  result,
  scanType,
}: {
  imageUri: string;
  appState: AppState;
  result: AnalysisResult | null;
  scanType: ScanType;
}) {
  const [scanH, setScanH] = useState(0);
  const isDr = scanType === "dr";
  const conditionLabel = isDr ? "Diabetic Retinopathy" : "Glaucoma";

  if (appState === "uploading") {
    return (
      <FadeInView style={{ gap: 16 }}>
        <Text style={styles.heading}>Uploading your retinal image...</Text>
        <View style={styles.imageBox}>
          <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
          <View style={styles.uploadOverlay}>
            <Spinner />
          </View>
        </View>
      </FadeInView>
    );
  }

  if (appState === "analyzing") {
    return (
      <FadeInView style={{ gap: 16 }}>
        <View>
          <Text style={styles.heading}>Analyzing your retinal scan</Text>
          <Text style={styles.sub}>Running the {conditionLabel} model.</Text>
        </View>
        <View style={styles.imageBox} onLayout={(e) => setScanH(e.nativeEvent.layout.height)}>
          <Image source={{ uri: imageUri }} style={[styles.image, { opacity: 0.7 }]} resizeMode="cover" />
          {scanH > 0 && <ScanningLine height={scanH} />}
        </View>
        <View style={styles.stepCard}>
          {[
            "Reading your retinal scan",
            `Running ${conditionLabel} model`,
          ].map((step, i) => (
            <View key={step} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <PulseDot color={i % 2 === 0 ? colors.cyan : colors.orange} delay={i * 200} />
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      </FadeInView>
    );
  }

  if (appState === "result" && result) {
    const assessment = isDr ? result.dr : result.glc;
    if (!assessment) return null;

    const isPositive = isDr ? assessment.score > 0 : assessment.score === 1;
    const conditionColor = isPositive ? (isDr ? colors.orange : colors.red) : colors.cyan;

    const outcomeColor = conditionColor;
    const outcomeBg = !isPositive ? "#5cc8f01a" : isDr ? colors.orangeBg : colors.redBg;
    const outcomeBorder = !isPositive ? "#5cc8f040" : isDr ? colors.orangeBorder : colors.redBorder;
    const OutcomeIcon = isPositive ? AlertTriangle : CheckCircle;

    return (
      <FadeInView style={{ gap: 14 }}>

        {/* Outcome banner */}
        <View style={[styles.outcomeBanner, { backgroundColor: outcomeBg, borderColor: outcomeBorder }]}>
          <OutcomeIcon color={outcomeColor} strokeWidth={1.75} width={20} height={20} style={{ marginTop: 1 }} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.outcomeTitle, { color: outcomeColor }]}>{result.outcome}</Text>
            <Text style={[styles.outcomeRec, { color: outcomeColor }]}>Recommendation: {result.recommendation}</Text>
          </View>
        </View>

        {/* Image */}
        <View style={styles.imageBox}>
          <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
          <View style={styles.qualityChip}>
            <Text style={styles.qualityText}>Exam quality: {result.examQuality}</Text>
          </View>
        </View>

        {/* Single condition card */}
        <View style={{ flexDirection: "row" }}>
          <View style={[styles.assessCard, { borderColor: `${conditionColor}40` }]}>
            <Text style={styles.assessLabel}>{conditionLabel}</Text>
            <Text style={[styles.assessPrediction, { color: conditionColor }]}>
              {assessment.prediction}
            </Text>
            {isDr ? (
              <DrScoreSegments score={assessment.score} />
            ) : (
              <View style={{ flexDirection: "row", gap: 3 }}>
                {[0, 1].map((i) => (
                  <View
                    key={i}
                    style={[
                      barStyles.segment,
                      { flex: 1, backgroundColor: i <= assessment.score ? conditionColor : colors.border },
                    ]}
                  />
                ))}
              </View>
            )}
            <Text style={styles.assessScore}>Score: {assessment.score} / {isDr ? 4 : 1}</Text>
            <ConfidenceBar value={assessment.confidence} color={conditionColor} />
            <Text style={styles.assessConf}>{(assessment.confidence * 100).toFixed(1)}% confidence</Text>
          </View>
        </View>

        {/* Score key */}
        <View style={styles.keyCard}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
            <Info color={colors.mutedForeground} strokeWidth={1.75} width={13} height={13} />
            <Text style={styles.keyTitle}>Score explanation</Text>
          </View>
          <View style={{ gap: 2 }}>
            <Text style={styles.keyHead}>{isDr ? "DR (0–4)" : "GLC (0–1)"}</Text>
            {(isDr ? DR_LABELS : GLC_LABELS).map((l, i) => (
              <Text
                key={i}
                style={[
                  styles.keyRow,
                  assessment.score === i && { fontWeight: "700", color: isDr ? DR_COLORS[i] : i === 0 ? colors.cyan : colors.red },
                ]}
              >
                {i}: {l}
              </Text>
            ))}
          </View>
        </View>

        {/* Pre-screening disclaimer */}
        <View style={styles.disclaimer}>
          <AlertTriangle color={colors.orange} strokeWidth={2} width={14} height={14} style={{ marginTop: 1 }} />
          <Text style={styles.disclaimerText}>
            AI screening result only. Not a final clinical diagnosis.
          </Text>
        </View>

        {/* Report ID */}
        <View style={styles.idRow}>
          <FileText color={colors.mutedForeground} strokeWidth={1.5} width={13} height={13} />
          <Text style={styles.idText}>Report ID: {result.patientId} · {result.examDate}</Text>
        </View>

        <BrandGradientBtn
          label="Download Report (PDF)"
          icon={<FileText color="#fff" width={15} height={15} />}
          onPress={async () => {
            if (!result.reportUrl) return;
            try {
              await downloadReport(result.reportUrl, `VisionReach_Report_${result.patientId}.pdf`);
            } catch (err) {
              const message = err instanceof Error ? err.message : "Could not download the report.";
              if (Platform.OS === "web") {
                window.alert(message);
              } else {
                Alert.alert("Download failed", message);
              }
            }
          }}
        />

        {!!result.predictionId && (
          <ClinicianFeedback predictionId={result.predictionId} scanType={scanType} />
        )}
      </FadeInView>
    );
  }

  return null;
}

const barStyles = StyleSheet.create({
  track: { height: 5, borderRadius: 99, backgroundColor: colors.border, overflow: "hidden", marginTop: 2 },
  fill: { height: "100%", borderRadius: 99 },
  segment: { flex: 1, height: 5, borderRadius: 3 },
});

const styles = StyleSheet.create({
  heading: { fontSize: 14, fontWeight: "700", color: colors.foreground },
  sub: { fontSize: 12, color: colors.mutedForeground, marginTop: 4 },
  imageBox: { borderRadius: 16, overflow: "hidden", backgroundColor: colors.muted, aspectRatio: 4 / 3, position: "relative" },
  image: { width: "100%", height: "100%" },
  uploadOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "#ffffff80", alignItems: "center", justifyContent: "center" },
  stepCard: { borderRadius: 16, backgroundColor: "#f3f4f680", borderWidth: 1, borderColor: colors.border, padding: 16, gap: 12 },
  stepText: { fontSize: 13, color: "#374151" },

  // Result
  outcomeBanner: { flexDirection: "row", gap: 10, alignItems: "flex-start", borderRadius: 14, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 12 },
  outcomeTitle: { fontSize: 13, fontWeight: "700", lineHeight: 18 },
  outcomeRec: { fontSize: 12, fontWeight: "500", opacity: 0.85 },

  qualityChip: { position: "absolute", bottom: 8, left: 8, backgroundColor: "rgba(0,0,0,0.55)", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  qualityText: { fontSize: 11, color: "#fff", fontWeight: "600" },

  assessCard: { flex: 1, borderRadius: 14, borderWidth: 1.5, backgroundColor: colors.white, padding: 12, gap: 6 },
  assessLabel: { fontSize: 10, fontWeight: "700", color: colors.mutedForeground, textTransform: "uppercase", letterSpacing: 0.7 },
  assessPrediction: { fontSize: 15, fontWeight: "800" },
  assessScore: { fontSize: 10, color: colors.mutedForeground },
  assessConf: { fontSize: 10, color: colors.mutedForeground, marginTop: 1 },

  keyCard: { borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: "#f3f4f680", padding: 14 },
  keyTitle: { fontSize: 11, fontWeight: "700", color: colors.mutedForeground, textTransform: "uppercase", letterSpacing: 0.7 },
  keyHead: { fontSize: 11, fontWeight: "700", color: colors.foreground, marginBottom: 2 },
  keyRow: { fontSize: 11, color: colors.mutedForeground },

  disclaimer: { flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: colors.orangeBg, borderWidth: 1, borderColor: colors.orangeBorder, borderRadius: 12, padding: 12 },
  disclaimerText: { flex: 1, fontSize: 11, color: colors.orangeText, lineHeight: 17 },

  idRow: { flexDirection: "row", alignItems: "center", gap: 6, justifyContent: "center" },
  idText: { fontSize: 11, color: colors.mutedForeground },
});
