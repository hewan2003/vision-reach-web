import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ChevronDown, CheckCircle } from "lucide-react-native";
import { colors } from "../theme";
import { submitFeedback } from "../api";
import { ScanType } from "../types";

const DR_FEEDBACK_OPTIONS = ["No DR", "Mild DR", "Moderate DR", "Severe DR", "Proliferative DR"];
const GLAUCOMA_FEEDBACK_OPTIONS = ["No Glaucoma", "Glaucoma"];

// Optional clinician feedback -- hidden by default, never shown to regular
// users unless they tap to reveal it. Used later to evaluate/retrain the
// model, not part of the normal user flow. Shared between AnalysisFlow
// (right after a fresh scan) and ReportDetail (reopened from History).
export function ClinicianFeedback({ predictionId, scanType }: { predictionId: string; scanType: ScanType }) {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const options = scanType === "dr" ? DR_FEEDBACK_OPTIONS : GLAUCOMA_FEEDBACK_OPTIONS;

  return (
    <View style={styles.section}>
      {!open && !submitted && (
        <Pressable onPress={() => setOpen(true)} style={styles.toggle}>
          <Text style={styles.toggleText}>Are you a clinician? Help improve this model</Text>
          <ChevronDown color={colors.mutedForeground} width={13} height={13} />
        </Pressable>
      )}

      {submitted && (
        <View style={styles.done}>
          <CheckCircle color={colors.cyan} strokeWidth={2} width={15} height={15} />
          <Text style={styles.doneText}>Thanks — recorded for model improvement.</Text>
        </View>
      )}

      {open && !submitted && (
        <View style={styles.card}>
          <Text style={styles.title}>What was the actual diagnosis?</Text>
          <Text style={styles.subtitle}>
            Optional — for clinicians confirming this scan against a real diagnosis, to help improve the model.
            Regular users can skip this.
          </Text>

          <View style={{ gap: 8 }}>
            {options.map((label, index) => {
              const isSelected = selected === index;
              return (
                <Pressable
                  key={label}
                  onPress={() => setSelected(index)}
                  style={[styles.option, isSelected && styles.optionSelected]}
                >
                  <View style={[styles.radio, isSelected && styles.radioSelected]} />
                  <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{label}</Text>
                </Pressable>
              );
            })}
          </View>

          {!!error && <Text style={styles.error}>{error}</Text>}

          <View style={{ flexDirection: "row", gap: 10 }}>
            <Pressable
              onPress={() => {
                setOpen(false);
                setSelected(null);
                setError(null);
              }}
              style={styles.cancelBtn}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={async () => {
                if (selected === null) return;
                setSubmitting(true);
                setError(null);
                try {
                  await submitFeedback(predictionId, selected);
                  setSubmitted(true);
                  setOpen(false);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Could not submit feedback.");
                } finally {
                  setSubmitting(false);
                }
              }}
              disabled={selected === null || submitting}
              style={[styles.submitBtn, selected === null && { opacity: 0.5 }]}
            >
              <Text style={styles.submitText}>{submitting ? "Submitting…" : "Submit feedback"}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 4, alignItems: "center" },
  toggle: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 8, paddingHorizontal: 4 },
  toggleText: { fontSize: 11, color: colors.mutedForeground, fontWeight: "600" },
  done: {
    flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: "#5cc8f01a", borderWidth: 1, borderColor: "#5cc8f040",
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, alignSelf: "stretch",
  },
  doneText: { fontSize: 12, color: colors.foreground, fontWeight: "600" },
  card: {
    alignSelf: "stretch", gap: 12, borderRadius: 14, borderWidth: 1, borderColor: colors.border,
    backgroundColor: "#f3f4f680", padding: 14,
  },
  title: { fontSize: 13, fontWeight: "700", color: colors.foreground },
  subtitle: { fontSize: 11, color: colors.mutedForeground, lineHeight: 16, marginTop: -6 },
  option: {
    flexDirection: "row", alignItems: "center", gap: 10,
    borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10, backgroundColor: colors.white,
  },
  optionSelected: { borderColor: colors.cyan, backgroundColor: "#5cc8f01a" },
  radio: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: colors.border },
  radioSelected: { borderColor: colors.cyan, backgroundColor: colors.cyan },
  optionText: { fontSize: 12, color: colors.foreground, fontWeight: "500" },
  optionTextSelected: { fontWeight: "700" },
  error: { fontSize: 11, color: colors.red, backgroundColor: colors.redBg, borderWidth: 1, borderColor: colors.redBorder, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  cancelBtn: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  cancelText: { fontSize: 12, fontWeight: "700", color: colors.mutedForeground },
  submitBtn: { flex: 1, backgroundColor: colors.cyan, borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  submitText: { fontSize: 12, fontWeight: "700", color: "#fff" },
});
