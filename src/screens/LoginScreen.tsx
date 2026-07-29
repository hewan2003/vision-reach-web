import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Mail, Lock, ChevronRight, MailCheck } from "lucide-react-native";
import { colors } from "../theme";
import { LogoMark } from "../components/LogoMark";
import { InputField } from "../components/InputField";
import { BrandGradientBtn } from "../components/BrandGradientBtn";
import { FadeInView } from "../components/anim";
import { supabase } from "../supabase";

export function LoginScreen({ onGoSignup }: { onGoSignup: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [resetSent, setResetSent] = useState(false);

  const submit = async () => {
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setSubmitting(true);
    // On success, App.tsx's supabase.auth.onAuthStateChange listener picks up
    // the SIGNED_IN event and transitions into the main app -- no callback needed here.
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (signInError) {
      setError(signInError.message);
    }
  };

  const sendResetLink = async () => {
    if (!email) {
      setError("Enter your email above first.");
      return;
    }
    setError("");
    setSubmitting(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email);
    setSubmitting(false);
    if (resetError) {
      setError(resetError.message);
      return;
    }
    setResetSent(true);
  };

  const backToLogin = () => {
    setMode("login");
    setResetSent(false);
    setError("");
  };

  if (mode === "forgot") {
    return (
      <FadeInView style={{ flex: 1 }}>
        <View style={styles.hero}>
          <LogoMark size={14} />
          <Text style={styles.title}>Reset your password</Text>
          <Text style={styles.subtitle}>
            {resetSent
              ? "Check your email for a link to reset your password."
              : "Enter your account email and we'll send you a reset link."}
          </Text>
        </View>

        {resetSent ? (
          <View style={{ gap: 20, alignItems: "center" }}>
            <MailCheck color={colors.cyan} strokeWidth={1.75} width={40} height={40} />
            <Pressable onPress={backToLogin} style={styles.outlineBtn}>
              <Text style={styles.outlineLabel}>Back to sign in</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: 16 }}>
            <InputField label="Email" value={email} onChangeText={setEmail} icon={Mail} placeholder="you@email.com" keyboardType="email-address" />

            {!!error && <Text style={styles.error}>{error}</Text>}

            <BrandGradientBtn
              label={submitting ? "Sending…" : "Send reset link"}
              onPress={sendResetLink}
              icon={<ChevronRight color="#fff" width={16} height={16} />}
            />

            <Pressable onPress={backToLogin} style={{ alignSelf: "center" }}>
              <Text style={styles.link}>Back to sign in</Text>
            </Pressable>
          </View>
        )}
      </FadeInView>
    );
  }

  return (
    <FadeInView style={{ flex: 1 }}>
      {/* Hero */}
      <View style={styles.hero}>
        <LogoMark size={14} />
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to your VisionReach account</Text>
      </View>

      <View style={{ gap: 16 }}>
        <InputField label="Email" value={email} onChangeText={setEmail} icon={Mail} placeholder="you@email.com" keyboardType="email-address" />
        <InputField label="Password" value={password} onChangeText={setPassword} icon={Lock} placeholder="••••••••" secure showToggle />

        <Pressable
          onPress={() => {
            setError("");
            setMode("forgot");
          }}
          style={{ alignSelf: "flex-end" }}
        >
          <Text style={styles.link}>Forgot password?</Text>
        </Pressable>

        {!!error && <Text style={styles.error}>{error}</Text>}

        <BrandGradientBtn
          label={submitting ? "Signing in…" : "Sign In"}
          onPress={submit}
          icon={<ChevronRight color="#fff" width={16} height={16} />}
        />

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.or}>or</Text>
          <View style={styles.line} />
        </View>

        <Pressable onPress={onGoSignup} style={styles.outlineBtn}>
          <Text style={styles.outlineLabel}>Create an account</Text>
        </Pressable>
      </View>

      <Text style={styles.terms}>By signing in you agree to our Terms of Service and Privacy Policy.</Text>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", paddingTop: 16, paddingBottom: 24 },
  title: { fontSize: 24, fontWeight: "800", color: colors.foreground, marginTop: 16 },
  subtitle: { fontSize: 14, color: colors.mutedForeground, marginTop: 4, textAlign: "center" },
  link: { fontSize: 12, color: colors.cyan, fontWeight: "700" },
  error: { fontSize: 12, color: colors.red, backgroundColor: colors.redBg, borderWidth: 1, borderColor: colors.redBorder, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  divider: { flexDirection: "row", alignItems: "center", gap: 12 },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  or: { fontSize: 12, color: colors.mutedForeground },
  outlineBtn: { borderWidth: 2, borderColor: colors.border, borderRadius: 16, paddingVertical: 14, alignItems: "center" },
  outlineLabel: { fontSize: 14, fontWeight: "700", color: colors.foreground },
  terms: { textAlign: "center", fontSize: 10, color: colors.mutedForeground, paddingHorizontal: 24, marginTop: 28 },
});
