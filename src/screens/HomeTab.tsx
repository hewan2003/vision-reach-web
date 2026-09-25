import { useState } from "react";
import { View, Text, StyleSheet, Pressable, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Upload, Eye, Shield, ArrowLeft, Clock, ChevronRight, LucideIcon } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, brandGradient, severityConfig } from "../theme";
import { FadeInView } from "../components/anim";
import { LogoMark } from "../components/LogoMark";
import { usePredictions } from "../hooks/usePredictions";
import { ScanType } from "../types";



const SCAN_TYPES: { id: ScanType; label: string; desc: string; screenDesc: string; icon: LucideIcon; color: string }[] = [
  { id: "dr", label: "Diabetic Retinopathy", desc: "5-level severity classification (0–4)", screenDesc: "diabetic retinopathy severity", icon: Eye, color: colors.cyan },
  { id: "glaucoma", label: "Glaucoma", desc: "Binary risk detection from optic disc", screenDesc: "glaucoma risk", icon: Shield, color: colors.orange },
];

function stepsFor(active: (typeof SCAN_TYPES)[number]) {
  return [
    { step: "1", title: "Upload a retinal scan", desc: "Choose a retinal scan image from your device.", color: colors.cyan },
    { step: "2", title: "AI screens it", desc: `Our model checks for ${active.screenDesc}.`, color: colors.orange },
    { step: "3", title: "Review your results", desc: "See your screening result — easy to share with your doctor.", color: colors.cyan },
  ];
}

export function ScanView({ onImagePicked, onBack }: { onImagePicked: (uri: string, scanType: ScanType) => void; onBack: () => void }) {
  const [scanType, setScanType] = useState<ScanType | null>(null);

  const pickImage = async () => {
    if (!scanType) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission needed", "Please allow photo library access to upload an image.");
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 1 });
    if (!res.canceled && res.assets.length > 0) onImagePicked(res.assets[0].uri, scanType);
  };

  if (!scanType) {
    return (
      <FadeInView style={{ gap: 20 }}>
        <Pressable onPress={onBack} style={styles.backRow}>
          <ArrowLeft color={colors.cyan} strokeWidth={2.5} width={16} height={16} />
          <Text style={styles.backText}>Home</Text>
        </Pressable>

        <View>
          <Text style={styles.h1}>What would you like to screen for?</Text>
          <Text style={styles.lead}>Choose one condition to analyze. Each scan checks for a single condition at a time.</Text>
        </View>

        <View style={{ gap: 12 }}>
          {SCAN_TYPES.map(({ id, label, desc, icon: Icon, color }) => (
            <Pressable key={id} onPress={() => setScanType(id)} style={[styles.typeCard, { borderColor: `${color}40` }]}>
              <View style={[styles.typeIcon, { backgroundColor: `${color}12` }]}>
                <Icon color={color} strokeWidth={1.75} width={22} height={22} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.typeTitle}>{label}</Text>
                <Text style={styles.typeDesc}>{desc}</Text>
              </View>
              <ChevronRight color={colors.mutedForeground} width={16} height={16} />
            </Pressable>
          ))}
        </View>
      </FadeInView>
    );
  }

  const active = SCAN_TYPES.find((t) => t.id === scanType)!;

  return (
    <FadeInView style={{ gap: 20 }}>
      <Pressable onPress={() => setScanType(null)} style={styles.backRow}>
        <ArrowLeft color={colors.cyan} strokeWidth={2.5} width={16} height={16} />
        <Text style={styles.backText}>Change screening type</Text>
      </Pressable>

      <View>
        <Text style={styles.h1}>Analyze your retinal scan</Text>
        <Text style={styles.lead}>Upload a retinal scan for AI-enabled {active.label} screening.</Text>
      </View>

      <Pressable onPress={pickImage} style={styles.dropzone}>
        <View style={[styles.iconTile, { borderColor: `${active.color}40` }]}>
          <Upload color={colors.mutedForeground} strokeWidth={1.5} width={28} height={28} />
        </View>
        <View style={{ alignItems: "center" }}>
          <Text style={styles.dzTitle}>Tap to upload a retinal scan</Text>
          <Text style={styles.dzSub}>Retinal scan · JPG, PNG or TIFF</Text>
        </View>
      </Pressable>

      <View style={{ gap: 8 }}>
        <Text style={styles.sectionLabel}>How it works</Text>
        {stepsFor(active).map((item) => (
          <View key={item.step} style={styles.stepRow}>
            <View style={[styles.stepBadge, { backgroundColor: `${item.color}18`, borderColor: `${item.color}40` }]}>
              <Text style={[styles.stepNum, { color: item.color }]}>{item.step}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>{item.title}</Text>
              <Text style={styles.stepDesc}>{item.desc}</Text>
            </View>
          </View>
        ))}
      </View>
    </FadeInView>
  );
}

export function HomeTab({ firstName, onGoHistory }: {
  firstName: string;
  onGoHistory: () => void;
}) {
  const { items } = usePredictions();
  const recentScans = items.slice(0, 2);

  return (
    <FadeInView style={{ gap: 20 }}>
      {/* Dark wrapper — curved header + hero card share one dark background */}
      <View style={styles.darkBlock}>
        {/* Curved gradient header */}
        <LinearGradient
          colors={brandGradient.colors}
          start={brandGradient.start}
          end={brandGradient.end}
          style={styles.curvedHeader}
        >
          <Eye color="rgba(255,255,255,0.1)" strokeWidth={0.6} width={140} height={140} style={styles.headerEyeBg} />
          <View style={styles.headerTop}>
            <LogoMark size={10} />
            <View style={{ flex: 1 }}>
              <Text style={styles.headerLabel}>VisionReach</Text>
              <Text style={styles.greeting}>Hi, {firstName}.</Text>
              <Text style={styles.greetingSub}>Ready for your eye check?</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Hero section */}
        <View style={styles.heroCard}>
          <Eye color="rgba(255,255,255,0.04)" strokeWidth={0.5} width={140} height={140} style={styles.heroEyeBg} />
          <Text style={styles.heroLabel}>Your AI screening tool</Text>
          <Text style={styles.heroTitle}>Detect DR & Glaucoma{"\n"}in seconds</Text>
          <View style={styles.heroChips}>
            <View style={styles.heroChipCyan}>
              <Eye color={colors.cyan} strokeWidth={2} width={11} height={11} />
              <Text style={[styles.heroChipText, { color: colors.cyan }]}>Diabetic Retinopathy</Text>
            </View>
            <View style={styles.heroChipOrange}>
              <Shield color={colors.orange} strokeWidth={2} width={11} height={11} />
              <Text style={[styles.heroChipText, { color: colors.orange }]}>Glaucoma</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {[
          { value: "95%+", label: "DR Accuracy", color: colors.cyan },
          { value: "< 5s", label: "Results", color: colors.orange },
          { value: "2", label: "Diseases", color: colors.cyan },
        ].map((s) => (
          <View key={s.label} style={[styles.statCard, { borderColor: `${s.color}30`, backgroundColor: `${s.color}08` }]}>
            <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* What we detect */}
      <View style={{ gap: 8 }}>
        <Text style={styles.sectionLabel}>What we screen for</Text>
        <View style={styles.detectRow}>
          <View style={[styles.detectCard, { borderColor: `${colors.cyan}30` }]}>
            <View style={[styles.detectIcon, { backgroundColor: `${colors.cyan}12` }]}>
              <Eye color={colors.cyan} strokeWidth={1.75} width={18} height={18} />
            </View>
            <Text style={styles.detectTitle}>Diabetic Retinopathy</Text>
            <Text style={styles.detectDesc}>5-level severity classification (0–4)</Text>
          </View>
          <View style={[styles.detectCard, { borderColor: `${colors.orange}30` }]}>
            <View style={[styles.detectIcon, { backgroundColor: `${colors.orange}12` }]}>
              <Shield color={colors.orange} strokeWidth={1.75} width={18} height={18} />
            </View>
            <Text style={styles.detectTitle}>Glaucoma</Text>
            <Text style={styles.detectDesc}>Binary risk detection from optic disc</Text>
          </View>
        </View>
      </View>

      {/* Recent scans */}
      <View style={{ gap: 8 }}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>Recent Scans</Text>
          <Pressable onPress={onGoHistory}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>
        {recentScans.map((item) => {
          const cfg = severityConfig[item.tone];
          return (
            <Pressable key={item.id} style={styles.scanRow} onPress={onGoHistory}>
              <View style={styles.scanThumb}>
                <Eye color={colors.cyan} strokeWidth={1.75} width={16} height={16} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.scanLabel}>{item.label}</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Clock color={colors.mutedForeground} width={11} height={11} />
                  <Text style={styles.scanDate}>{item.date}</Text>
                </View>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={[styles.scanBadge, { backgroundColor: cfg.badgeBg }]}>
                  <Text style={[styles.scanBadgeText, { color: cfg.badgeText }]}>{item.status}</Text>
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
  // Scan view
  backRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  backText: { fontSize: 14, fontWeight: "700", color: colors.cyan },
  h1: { fontSize: 20, fontWeight: "800", color: colors.foreground },
  lead: { fontSize: 14, color: colors.mutedForeground, marginTop: 4, lineHeight: 20 },
  dropzone: {
    borderWidth: 2, borderColor: colors.border, borderStyle: "dashed",
    borderRadius: 16, paddingVertical: 32, paddingHorizontal: 16,
    alignItems: "center", gap: 16, backgroundColor: "#f3f4f666",
  },
  iconTile: {
    width: 64, height: 64, borderRadius: 16, borderWidth: 2,
    borderColor: colors.border, backgroundColor: colors.white,
    alignItems: "center", justifyContent: "center",
  },
  dzTitle: { fontSize: 14, fontWeight: "700", color: colors.foreground },
  dzSub: { fontSize: 12, color: colors.mutedForeground, marginTop: 4 },
  typeCard: {
    flexDirection: "row", alignItems: "center", gap: 14,
    borderWidth: 1.5, borderRadius: 16, backgroundColor: colors.white,
    paddingHorizontal: 16, paddingVertical: 16,
  },
  typeIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  typeTitle: { fontSize: 14, fontWeight: "700", color: colors.foreground },
  typeDesc: { fontSize: 12, color: colors.mutedForeground, marginTop: 2 },
  sectionLabel: { fontSize: 11, fontWeight: "700", color: colors.mutedForeground, textTransform: "uppercase", letterSpacing: 0.8 },
  stepRow: {
    flexDirection: "row", alignItems: "flex-start", gap: 12,
    borderRadius: 12, backgroundColor: "#f3f4f680",
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: 12, paddingVertical: 12,
  },
  stepBadge: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, alignItems: "center", justifyContent: "center", marginTop: 2 },
  stepNum: { fontSize: 10, fontWeight: "800" },
  stepTitle: { fontSize: 14, fontWeight: "700", color: colors.foreground },
  stepDesc: { fontSize: 12, color: colors.mutedForeground, marginTop: 2 },

  // Dashboard view
  darkBlock: {
    marginHorizontal: -16,
    marginTop: -20,
    backgroundColor: colors.foreground,
  },
  curvedHeader: {
    paddingTop: 40,
    paddingBottom: 48,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 44,
    borderBottomRightRadius: 44,
    overflow: "hidden",
    gap: 6,
  },
  headerEyeBg: { position: "absolute", right: -20, bottom: -30 },
  headerTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  headerLabel: { fontSize: 10, fontWeight: "700", color: "rgba(255,255,255,0.65)", textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 2 },
  greeting: { fontSize: 24, fontWeight: "800", color: "#fff", letterSpacing: -0.5 },
  greetingSub: { fontSize: 13, color: "rgba(255,255,255,0.75)", marginTop: 1 },
  heroCard: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    paddingBottom: 32,
    gap: 12,
    overflow: "hidden",
  },
  heroEyeBg: { position: "absolute", right: -20, bottom: -20 },
  heroLabel: { fontSize: 10, fontWeight: "700", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: 1.2 },
  heroTitle: { fontSize: 20, fontWeight: "800", color: "#fff", lineHeight: 27 },
  heroChips: { flexDirection: "row", gap: 8 },
  heroChipCyan: { flexDirection: "row", alignItems: "center", gap: 5, borderWidth: 1, borderColor: `${colors.cyan}40`, backgroundColor: `${colors.cyan}15`, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  heroChipOrange: { flexDirection: "row", alignItems: "center", gap: 5, borderWidth: 1, borderColor: `${colors.orange}40`, backgroundColor: `${colors.orange}15`, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  heroChipText: { fontSize: 11, fontWeight: "700" },
  startBtn: { borderRadius: 14, marginTop: 4, backgroundColor: colors.orange, paddingVertical: 13, alignItems: "center" },
  startBtnText: { fontSize: 14, fontWeight: "800", color: "#fff" },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1, borderRadius: 14, borderWidth: 1,
    paddingVertical: 14, alignItems: "center", gap: 4,
  },
  statValue: { fontSize: 18, fontWeight: "800" },
  statLabel: { fontSize: 10, color: colors.mutedForeground, fontWeight: "600" },
  detectRow: { flexDirection: "row", gap: 10 },
  detectCard: {
    flex: 1, borderRadius: 14, borderWidth: 1,
    backgroundColor: colors.white, padding: 14, gap: 8,
  },
  detectIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  detectTitle: { fontSize: 13, fontWeight: "700", color: colors.foreground },
  detectDesc: { fontSize: 11, color: colors.mutedForeground, lineHeight: 16 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  seeAll: { fontSize: 12, fontWeight: "700", color: colors.cyan },
  scanRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    borderRadius: 12, backgroundColor: "#f3f4f680",
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: 16, paddingVertical: 12, gap: 12,
  },
  scanThumb: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: `${colors.cyan}12`, borderWidth: 1.5,
    borderColor: `${colors.cyan}20`, alignItems: "center", justifyContent: "center",
  },
  scanLabel: { fontSize: 13, fontWeight: "700", color: colors.foreground },
  scanDate: { fontSize: 11, color: colors.mutedForeground },
  scanBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  scanBadgeText: { fontSize: 10, fontWeight: "800" },
});
