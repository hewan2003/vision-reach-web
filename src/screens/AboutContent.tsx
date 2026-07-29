import { useState } from "react";
import { View, Text, StyleSheet, Pressable, LayoutAnimation, Platform, UIManager } from "react-native";
import { Eye, Shield, Zap, Heart, ChevronDown, LucideIcon } from "lucide-react-native";
import { colors } from "../theme";
import { LogoMark } from "../components/LogoMark";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const STATS = [
  { value: "95%+", label: "Accuracy" },
  { value: "< 5s", label: "Analysis time" },
  { value: "10k+", label: "Scans reviewed" },
];

const FEATURES: { icon: LucideIcon; color: string; title: string; desc: string }[] = [
  { icon: Eye, color: colors.cyan, title: "Diabetic retinopathy screening", desc: "Our AI classifies DR severity across 5 levels (0–4) — from no DR to proliferative — using the APTOS 2019 dataset." },
  { icon: Shield, color: colors.orange, title: "Glaucoma detection", desc: "A binary EfficientNet-B0 model trained on ACRIMA identifies glaucoma risk from the optic disc region." },
  { icon: Zap, color: colors.cyan, title: "Results in seconds", desc: "No waiting rooms. Upload a retinal scan and get a full screening report in under 5 seconds." },
  { icon: Heart, color: colors.orange, title: "Built to support clinicians", desc: "Clear severity levels and risk scores — designed to assist doctors, not replace them." },
];

const FAQS = [
  { q: "What diseases does VisionReach screen for?", a: "VisionReach screens for diabetic retinopathy (5-class severity: 0–4) and glaucoma (binary: positive/negative) from retinal scans." },
  { q: "How accurate are the results?", a: "Models are trained on APTOS 2019 (DR) and ACRIMA (glaucoma) with EfficientNet-B0, achieving over 95% sensitivity. Results support, not replace, a clinician's diagnosis." },
  { q: "What image format is required?", a: "Upload a retinal scan in JPG, PNG, or TIFF format. Chest X-rays, skin images, and other modalities are not supported." },
  { q: "Who reviews the results?", a: "Results are generated instantly by our AI models. For any warning or critical finding, always follow up with your ophthalmologist or physician." },
];

export function AboutContent() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggle = (i: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenFaq(openFaq === i ? null : i);
  };

  return (
    <View style={{ gap: 20 }}>
      {/* Hero */}
      <View style={styles.hero}>
        <View style={{ alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 16 }}>
          <LogoMark size={14} />
          <View style={{ alignItems: "center" }}>
            <Text style={styles.brand}>VisionReach</Text>
            <Text style={styles.tagline}>AI Retinal Disease Detection</Text>
          </View>
          <Text style={styles.heroText}>
            VisionReach screens retinal scans for diabetic retinopathy and glaucoma using EfficientNet-B0 — delivering clinical-grade AI analysis in seconds.
          </Text>
        </View>
        <View style={styles.statRow}>
          {STATS.map((s, i) => (
            <View key={s.label} style={[styles.stat, i > 0 && styles.statBorder]}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Features */}
      <View>
        <Text style={styles.sectionLabel}>What VisionReach does</Text>
        <View style={{ gap: 8 }}>
          {FEATURES.map((item) => (
            <View key={item.title} style={styles.featureRow}>
              <View style={[styles.featureIcon, { backgroundColor: `${item.color}15`, borderColor: `${item.color}30` }]}>
                <item.icon color={item.color} strokeWidth={1.75} width={16} height={16} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.featureTitle}>{item.title}</Text>
                <Text style={styles.featureDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* FAQ */}
      <View>
        <Text style={styles.sectionLabel}>Frequently asked questions</Text>
        <View style={{ gap: 6 }}>
          {FAQS.map((faq, i) => (
            <View key={i} style={styles.faq}>
              <Pressable onPress={() => toggle(i)} style={styles.faqHead}>
                <Text style={styles.faqQ}>{faq.q}</Text>
                <ChevronDown
                  color={colors.mutedForeground}
                  width={16}
                  height={16}
                  style={{ transform: [{ rotate: openFaq === i ? "180deg" : "0deg" }] }}
                />
              </Pressable>
              {openFaq === i && <Text style={styles.faqA}>{faq.a}</Text>}
            </View>
          ))}
        </View>
      </View>

      <Text style={styles.footer}>VisionReach v2.1 · Not a substitute for medical advice</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: colors.border, backgroundColor: "#5cc8f008" },
  brand: { fontSize: 20, fontWeight: "800", color: colors.foreground },
  tagline: { fontSize: 12, color: colors.mutedForeground, marginTop: 2, letterSpacing: 0.5 },
  heroText: { fontSize: 14, color: "#374151", lineHeight: 20, textAlign: "center", maxWidth: 280 },
  statRow: { flexDirection: "row", borderTopWidth: 1, borderTopColor: colors.border },
  stat: { flex: 1, alignItems: "center", paddingVertical: 12 },
  statBorder: { borderLeftWidth: 1, borderLeftColor: colors.border },
  statValue: { fontSize: 16, fontWeight: "800", color: colors.foreground },
  statLabel: { fontSize: 10, color: colors.mutedForeground, marginTop: 2 },
  sectionLabel: { fontSize: 11, fontWeight: "700", color: colors.mutedForeground, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8 },
  featureRow: { flexDirection: "row", gap: 12, borderRadius: 12, backgroundColor: "#f3f4f680", borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 12 },
  featureIcon: { width: 32, height: 32, borderRadius: 12, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  featureTitle: { fontSize: 14, fontWeight: "700", color: colors.foreground },
  featureDesc: { fontSize: 12, color: colors.mutedForeground, marginTop: 2, lineHeight: 18 },
  faq: { borderRadius: 12, borderWidth: 1, borderColor: colors.border, overflow: "hidden" },
  faqHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 12 },
  faqQ: { fontSize: 14, fontWeight: "500", color: colors.foreground, flex: 1, paddingRight: 8 },
  faqA: { paddingHorizontal: 16, paddingBottom: 12, paddingTop: 8, fontSize: 12, color: colors.mutedForeground, lineHeight: 18, borderTopWidth: 1, borderTopColor: colors.border },
  footer: { textAlign: "center", fontSize: 10, color: colors.mutedForeground },
});
