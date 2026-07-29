import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { ArrowLeft, User, Mail, Phone, Lock, ChevronRight, MailCheck, Check } from "lucide-react-native";
import { colors } from "../theme";
import { InputField } from "../components/InputField";
import { SelectField } from "../components/SelectField";
import { BrandGradientBtn } from "../components/BrandGradientBtn";
import { FadeInView } from "../components/anim";
import { supabase } from "../supabase";
import { COUNTRY_CODES, DEFAULT_DIAL_CODE, joinPhone } from "../data/countryCodes";

const DIAL_CODE_OPTIONS = COUNTRY_CODES.map((c) => ({ value: c.dialCode, label: `${c.dialCode} ${c.name}` }));

const PASSWORD_REQUIREMENTS: { label: string; test: (pw: string) => boolean }[] = [
  { label: "At least 8 characters", test: (pw) => pw.length >= 8 },
  { label: "One uppercase letter", test: (pw) => /[A-Z]/.test(pw) },
  { label: "One number", test: (pw) => /[0-9]/.test(pw) },
  { label: "One special character", test: (pw) => /[^A-Za-z0-9]/.test(pw) },
];

function isPasswordStrongEnough(password: string) {
  return PASSWORD_REQUIREMENTS.every((req) => req.test(password));
}

export function SignupScreen({ onGoLogin }: { onGoLogin: () => void }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [dialCode, setDialCode] = useState(DEFAULT_DIAL_CODE);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  const submit = async () => {
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!isPasswordStrongEnough(password)) {
      setError("Password doesn't meet all the requirements below.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setSubmitting(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { first_name: firstName, last_name: lastName, phone: joinPhone(dialCode, phoneNumber) } },
    });
    setSubmitting(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    // If email confirmation is required, signUp() succeeds but returns no
    // session yet -- the account exists but can't sign in until confirmed.
    // If a session *was* returned, App.tsx's onAuthStateChange listener picks
    // up the SIGNED_IN event and transitions into the main app on its own.
    if (!data.session) {
      setCheckEmail(true);
    }
  };

  if (checkEmail) {
    return (
      <FadeInView style={{ flex: 1, gap: 20 }}>
        <View style={styles.checkEmail}>
          <MailCheck color={colors.cyan} strokeWidth={1.75} width={40} height={40} />
          <Text style={styles.title}>Check your email</Text>
          <Text style={styles.subtitle}>
            We sent a confirmation link to {email}. Confirm your email, then sign in.
          </Text>
        </View>
        <Pressable onPress={onGoLogin} style={styles.outlineBtn}>
          <Text style={styles.link}>Back to sign in</Text>
        </Pressable>
      </FadeInView>
    );
  }

  return (
    <FadeInView style={{ flex: 1 }}>
      <View style={styles.header}>
        <Pressable onPress={onGoLogin} style={styles.backBtn}>
          <ArrowLeft color={colors.mutedForeground} strokeWidth={2} width={16} height={16} />
        </Pressable>
        <View>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Join VisionReach today</Text>
        </View>
      </View>

      <View style={{ gap: 14 }}>
        <InputField label="First Name *" value={firstName} onChangeText={setFirstName} icon={User} placeholder="Sarah" />
        <InputField label="Last Name *" value={lastName} onChangeText={setLastName} icon={User} placeholder="Mitchell" />
        <InputField label="Email *" value={email} onChangeText={setEmail} icon={Mail} placeholder="you@email.com" keyboardType="email-address" />
        <View style={{ gap: 6 }}>
          <Text style={styles.phoneLabel}>Phone</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <View style={{ width: 132 }}>
              <SelectField value={dialCode} options={DIAL_CODE_OPTIONS} onChange={setDialCode} placeholder="Code" />
            </View>
            <View style={{ flex: 1 }}>
              <InputField value={phoneNumber} onChangeText={setPhoneNumber} icon={Phone} placeholder="50 123 4567" keyboardType="phone-pad" />
            </View>
          </View>
        </View>
        <InputField label="Password *" value={password} onChangeText={setPassword} icon={Lock} placeholder="Create a password" secure showToggle />
        <InputField label="Confirm Password *" value={confirmPassword} onChangeText={setConfirmPassword} icon={Lock} placeholder="Re-enter your password" secure showToggle />

        {password.length > 0 && (
          <View style={{ gap: 6 }}>
            {PASSWORD_REQUIREMENTS.map((req) => {
              const met = req.test(password);
              return (
                <View key={req.label} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <View style={[styles.reqDot, met && styles.reqDotMet]}>
                    {met && <Check color="#fff" strokeWidth={3} width={9} height={9} />}
                  </View>
                  <Text style={[styles.reqLabel, met && styles.reqLabelMet]}>{req.label}</Text>
                </View>
              );
            })}
            {confirmPassword.length > 0 && (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={[styles.reqDot, password === confirmPassword && styles.reqDotMet]}>
                  {password === confirmPassword && <Check color="#fff" strokeWidth={3} width={9} height={9} />}
                </View>
                <Text style={[styles.reqLabel, password === confirmPassword && styles.reqLabelMet]}>
                  Passwords match
                </Text>
              </View>
            )}
          </View>
        )}

        {!!error && <Text style={styles.error}>{error}</Text>}

        <BrandGradientBtn
          label={submitting ? "Creating account…" : "Create Account"}
          onPress={submit}
          icon={<ChevronRight color="#fff" width={16} height={16} />}
        />

        <Text style={styles.bottom}>
          Already have an account?{" "}
          <Text style={styles.link} onPress={onGoLogin}>
            Sign in
          </Text>
        </Text>
      </View>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingBottom: 16 },
  backBtn: { width: 32, height: 32, borderRadius: 12, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 18, fontWeight: "800", color: colors.foreground },
  subtitle: { fontSize: 12, color: colors.mutedForeground, textAlign: "center" },
  hint: { fontSize: 10, color: colors.mutedForeground },
  phoneLabel: { fontSize: 11, fontWeight: "700", color: colors.mutedForeground, textTransform: "uppercase", letterSpacing: 0.8 },
  reqDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  reqDotMet: { backgroundColor: colors.cyan, borderColor: colors.cyan },
  reqLabel: { fontSize: 11, color: colors.mutedForeground },
  reqLabelMet: { color: colors.foreground, fontWeight: "600" },
  error: { fontSize: 12, color: colors.red, backgroundColor: colors.redBg, borderWidth: 1, borderColor: colors.redBorder, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  bottom: { textAlign: "center", fontSize: 12, color: colors.mutedForeground },
  link: { color: colors.cyan, fontWeight: "700" },
  checkEmail: { alignItems: "center", gap: 12, paddingTop: 32, paddingHorizontal: 16 },
  outlineBtn: { borderWidth: 2, borderColor: colors.border, borderRadius: 16, paddingVertical: 14, alignItems: "center" },
});
