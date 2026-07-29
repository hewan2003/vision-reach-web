import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  Camera, Check, X, Pencil, User, Mail, Phone, Calendar, BookOpen, ChevronRight, ArrowLeft, LucideIcon,
} from "lucide-react-native";
import { colors, brandGradient } from "../theme";
import { UserProfile, ProfileView } from "../types";
import { InputField } from "../components/InputField";
import { SelectField } from "../components/SelectField";
import { FadeInView } from "../components/anim";
import { AboutContent } from "./AboutContent";
import { COUNTRY_CODES, splitPhone, joinPhone } from "../data/countryCodes";

const DIAL_CODE_OPTIONS = COUNTRY_CODES.map((c) => ({ value: c.dialCode, label: `${c.dialCode} ${c.name}` }));
const DAY_OPTIONS = Array.from({ length: 31 }, (_, i) => {
  const day = String(i + 1).padStart(2, "0");
  return { value: day, label: day };
});
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTH_OPTIONS = MONTH_NAMES.map((name, i) => ({ value: String(i + 1).padStart(2, "0"), label: name }));
const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 100 }, (_, i) => {
  const year = String(CURRENT_YEAR - i);
  return { value: year, label: year };
});

function formatDob(dob: string) {
  const d = new Date(dob);
  if (isNaN(d.getTime())) return dob;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function splitDob(dob: string): { year: string; month: string; day: string } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob ?? "");
  return match ? { year: match[1], month: match[2], day: match[3] } : { year: "", month: "", day: "" };
}

function joinDob(year: string, month: string, day: string): string {
  return year && month && day ? `${year}-${month}-${day}` : "";
}

export function ProfileTab({ user, onLogout }: { user: UserProfile; onLogout: () => void | Promise<void> }) {
  const [profile, setProfile] = useState<UserProfile>(user);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<UserProfile>(user);
  const [saved, setSaved] = useState(false);
  const [view, setView] = useState<ProfileView>("main");

  const startEdit = () => {
    setDraft(profile);
    setEditing(true);
  };
  const cancelEdit = () => setEditing(false);
  const saveEdit = () => {
    setProfile(draft);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const initials = `${profile.firstName[0] ?? ""}${profile.lastName[0] ?? ""}`.toUpperCase();

  if (view === "about") {
    return (
      <FadeInView style={{ gap: 20 }}>
        <Pressable onPress={() => setView("main")} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <ArrowLeft color={colors.cyan} strokeWidth={2.5} width={16} height={16} />
          <Text style={{ fontSize: 14, fontWeight: "700", color: colors.cyan }}>Back</Text>
        </Pressable>
        <AboutContent />
      </FadeInView>
    );
  }

  const infoRows: { icon: LucideIcon; label: string; value: string }[] = [
    { icon: User, label: "First Name", value: profile.firstName },
    { icon: User, label: "Last Name", value: profile.lastName },
    { icon: Mail, label: "Email", value: profile.email },
    { icon: Phone, label: "Phone", value: profile.phone },
    { icon: Calendar, label: "Date of Birth", value: formatDob(profile.dob) },
  ];

  const settingsRows: { icon: LucideIcon; label: string; color: string; onPress?: () => void }[] = [
    { icon: BookOpen, label: "About VisionReach", color: colors.cyan, onPress: () => setView("about") },
  ];

  const phoneParts = splitPhone(draft.phone);
  const dobParts = splitDob(draft.dob);

  return (
    <FadeInView style={{ gap: 16 }}>
      {/* Avatar */}
      <View style={{ alignItems: "center", gap: 12, paddingVertical: 8 }}>
        <View>
          <LinearGradient colors={brandGradient.colors} start={brandGradient.start} end={brandGradient.end} style={styles.avatar}>
            <Text style={styles.initials}>{initials}</Text>
          </LinearGradient>
          <Pressable style={styles.cameraBtn}>
            <Camera color={colors.mutedForeground} strokeWidth={2} width={14} height={14} />
          </Pressable>
        </View>
        <View style={{ alignItems: "center" }}>
          <Text style={styles.name}>{profile.firstName} {profile.lastName}</Text>
          <Text style={styles.email}>{profile.email}</Text>
        </View>
        {saved && (
          <View style={styles.savedPill}>
            <Check color={colors.cyan} strokeWidth={2.5} width={12} height={12} />
            <Text style={styles.savedText}>Changes saved</Text>
          </View>
        )}
      </View>

      {/* Info card */}
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>Personal Information</Text>
          {!editing ? (
            <Pressable onPress={startEdit} style={styles.headAction}>
              <Pencil color={colors.cyan} strokeWidth={2.5} width={12} height={12} />
              <Text style={styles.headActionText}>Edit</Text>
            </Pressable>
          ) : (
            <View style={{ flexDirection: "row", gap: 12 }}>
              <Pressable onPress={cancelEdit} style={styles.headAction}>
                <X color={colors.mutedForeground} strokeWidth={2.5} width={12} height={12} />
                <Text style={[styles.headActionText, { color: colors.mutedForeground }]}>Cancel</Text>
              </Pressable>
              <Pressable onPress={saveEdit} style={styles.headAction}>
                <Check color={colors.cyan} strokeWidth={2.5} width={12} height={12} />
                <Text style={styles.headActionText}>Save</Text>
              </Pressable>
            </View>
          )}
        </View>

        <View style={{ paddingHorizontal: 16, paddingVertical: 16, gap: 16 }}>
          {editing ? (
            <>
              <InputField label="First Name" value={draft.firstName} onChangeText={(v) => setDraft({ ...draft, firstName: v })} icon={User} />
              <InputField label="Last Name" value={draft.lastName} onChangeText={(v) => setDraft({ ...draft, lastName: v })} icon={User} />
              <InputField label="Email" value={draft.email} onChangeText={(v) => setDraft({ ...draft, email: v })} icon={Mail} keyboardType="email-address" />

              <View style={{ gap: 6 }}>
                <Text style={styles.fieldLabel}>Phone</Text>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <View style={{ width: 132 }}>
                    <SelectField
                      value={phoneParts.dialCode}
                      options={DIAL_CODE_OPTIONS}
                      onChange={(dialCode) => setDraft({ ...draft, phone: joinPhone(dialCode, phoneParts.number) })}
                      placeholder="Code"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <InputField
                      value={phoneParts.number}
                      onChangeText={(number) => setDraft({ ...draft, phone: joinPhone(phoneParts.dialCode, number) })}
                      icon={Phone}
                      placeholder="50 123 4567"
                      keyboardType="phone-pad"
                    />
                  </View>
                </View>
              </View>

              <View style={{ gap: 6 }}>
                <Text style={styles.fieldLabel}>Date of Birth</Text>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <SelectField
                      value={dobParts.day}
                      options={DAY_OPTIONS}
                      onChange={(day) => setDraft({ ...draft, dob: joinDob(dobParts.year, dobParts.month, day) })}
                      placeholder="Day"
                    />
                  </View>
                  <View style={{ flex: 1.6 }}>
                    <SelectField
                      value={dobParts.month}
                      options={MONTH_OPTIONS}
                      onChange={(month) => setDraft({ ...draft, dob: joinDob(dobParts.year, month, dobParts.day) })}
                      placeholder="Month"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <SelectField
                      value={dobParts.year}
                      options={YEAR_OPTIONS}
                      onChange={(year) => setDraft({ ...draft, dob: joinDob(year, dobParts.month, dobParts.day) })}
                      placeholder="Year"
                    />
                  </View>
                </View>
              </View>
            </>
          ) : (
            infoRows.map((row) => (
              <View key={row.label} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={styles.infoIcon}>
                  <row.icon color={colors.mutedForeground} strokeWidth={1.75} width={14} height={14} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>{row.label}</Text>
                  <Text style={styles.infoValue}>{row.value}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </View>

      {/* Settings rows */}
      <View style={styles.settingsCard}>
        {settingsRows.map((row, i) => (
          <Pressable key={row.label} onPress={row.onPress} style={[styles.settingRow, i > 0 && styles.settingBorder]}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={[styles.settingIcon, { backgroundColor: `${row.color}15` }]}>
                <row.icon color={row.color} strokeWidth={1.75} width={14} height={14} />
              </View>
              <Text style={styles.settingLabel}>{row.label}</Text>
            </View>
            <ChevronRight color={colors.mutedForeground} width={16} height={16} />
          </Pressable>
        ))}
      </View>

      {/* Sign out */}
      <Pressable onPress={onLogout} style={styles.signOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </Pressable>

      <Text style={styles.version}>VisionReach v2.1</Text>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  initials: { color: "#fff", fontSize: 20, fontWeight: "800" },
  cameraBtn: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 16, fontWeight: "800", color: colors.foreground },
  email: { fontSize: 12, color: colors.mutedForeground },
  savedPill: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#5cc8f01a", borderWidth: 1, borderColor: "#5cc8f040", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  savedText: { fontSize: 12, color: colors.cyan },
  card: { borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: "hidden" },
  cardHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: "#f3f4f64d" },
  cardTitle: { fontSize: 11, fontWeight: "800", color: colors.foreground, textTransform: "uppercase", letterSpacing: 0.8 },
  headAction: { flexDirection: "row", alignItems: "center", gap: 6 },
  headActionText: { fontSize: 12, fontWeight: "700", color: colors.cyan },
  infoIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: colors.muted, alignItems: "center", justifyContent: "center" },
  infoLabel: { fontSize: 10, fontWeight: "700", color: colors.mutedForeground, textTransform: "uppercase", letterSpacing: 0.8 },
  fieldLabel: { fontSize: 11, fontWeight: "700", color: colors.mutedForeground, textTransform: "uppercase", letterSpacing: 0.8 },
  infoValue: { fontSize: 14, color: colors.foreground, fontWeight: "500", marginTop: 1 },
  settingsCard: { borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: "hidden" },
  settingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 12 },
  settingBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  settingIcon: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  settingLabel: { fontSize: 14, fontWeight: "500", color: colors.foreground },
  signOut: { borderWidth: 1, borderColor: colors.redBorder, borderRadius: 16, paddingVertical: 12, alignItems: "center" },
  signOutText: { fontSize: 14, fontWeight: "700", color: colors.red },
  version: { textAlign: "center", fontSize: 10, color: colors.mutedForeground },
});
