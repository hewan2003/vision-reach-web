import { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, Platform, useWindowDimensions } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { RotateCcw, Home, Clock, User, ScanSearch, LucideIcon } from "lucide-react-native";
import type { Session } from "@supabase/supabase-js";

import { colors } from "./src/theme";
import { AuthScreen, Tab, AppState, AnalysisResult, ScanType, UserProfile } from "./src/types";
import { predictImage } from "./src/api";
import { supabase } from "./src/supabase";
import { LogoMark } from "./src/components/LogoMark";
import { Spinner } from "./src/components/anim";
import { LoginScreen } from "./src/screens/LoginScreen";
import { SignupScreen } from "./src/screens/SignupScreen";
import { HomeTab, ScanView } from "./src/screens/HomeTab";
import { HistoryTab } from "./src/screens/HistoryTab";
import { ProfileTab } from "./src/screens/ProfileTab";
import { AnalysisFlow } from "./src/screens/AnalysisFlow";

const NAV_TABS: { id: Tab; icon: LucideIcon; label: string }[] = [
  { id: "home", icon: Home, label: "Home" },
  { id: "scan", icon: ScanSearch, label: "Scan" },
  { id: "history", icon: Clock, label: "History" },
  { id: "profile", icon: User, label: "Profile" },
];

// Below this window width, web falls back to the same bottom-tab phone
// chrome as native (a sidebar wouldn't have room to breathe).
const WIDE_WEB_BREAKPOINT = 900;

async function fetchProfile(session: Session): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", session.user.id)
    .single();

  if (error || !data) {
    console.error("Failed to load profile row for user", session.user.id, error);
    return null;
  }

  return {
    firstName: data.first_name ?? "",
    lastName: data.last_name ?? "",
    email: data.email ?? session.user.email ?? "",
    phone: data.phone ?? "",
    dob: data.dob ?? "",
    avatar: data.avatar ?? "",
  };
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [authScreen, setAuthScreen] = useState<AuthScreen>("login");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tab, setTab] = useState<Tab>("home");
  const [appState, setAppState] = useState<AppState>("idle");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [scanType, setScanType] = useState<ScanType | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const { width } = useWindowDimensions();
  const isWideWeb = Platform.OS === "web" && width >= WIDE_WEB_BREAKPOINT;

  const enterApp = useCallback(async (session: Session) => {
    const loadedProfile = await fetchProfile(session);
    setProfile(loadedProfile);
    setAuthScreen("app");
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      (session ? enterApp(session) : Promise.resolve()).finally(() => setAuthReady(true));
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        setProfile(null);
        setAuthScreen("login");
        setTab("home");
      } else if (session && event === "SIGNED_IN") {
        enterApp(session);
      }
    });

    return () => subscription.subscription.unsubscribe();
  }, [enterApp]);

  const processImage = useCallback(async (uri: string, type: ScanType) => {
    setImageUri(uri);
    setScanType(type);
    setResult(null);
    setAppState("uploading");

    try {
      const apiPromise = predictImage(uri, type);

      await new Promise((r) => setTimeout(r, 800));
      setAppState("analyzing");

      const [apiResult] = await Promise.all([
        apiPromise,
        new Promise((r) => setTimeout(r, 1500)),
      ]);

      setResult(apiResult);
      setAppState("result");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not reach the server. Make sure the backend is running.";
      console.error("Analysis failed:", err);
      // react-native-web's Alert.alert() is a no-op, so fall back to window.alert on web.
      if (Platform.OS === "web") {
        window.alert(`Analysis failed\n\n${message}`);
      } else {
        Alert.alert("Analysis failed", message);
      }
      setAppState("idle");
      setImageUri(null);
      setScanType(null);
    }
  }, []);

  const resetAnalysis = () => {
    setAppState("idle");
    setImageUri(null);
    setScanType(null);
    setResult(null);
  };

  const isAnalyzing = appState !== "idle";

  const brand = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <LogoMark size={isWideWeb ? 10 : 8} />
      <Text style={styles.brand}>
        <Text style={{ color: colors.orange }}>Vision</Text>
        <Text style={{ color: colors.cyan }}>Reach</Text>
      </Text>
    </View>
  );

  const mainContent = !profile ? (
    <View style={{ gap: 16, paddingTop: 40, alignItems: "center" }}>
      <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, textAlign: "center" }}>
        Couldn't load your profile
      </Text>
      <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: "center", paddingHorizontal: 16 }}>
        You're signed in, but no matching row was found in the `profiles` table (or it couldn't be read). Check
        Supabase's Table Editor for a `profiles` row with your user id, and check the console for the underlying
        error.
      </Text>
      <Pressable onPress={() => supabase.auth.signOut()} style={styles.errorSignOutBtn}>
        <Text style={{ fontSize: 13, fontWeight: "700", color: colors.cyan }}>Sign out</Text>
      </Pressable>
    </View>
  ) : isAnalyzing ? (
    <AnalysisFlow imageUri={imageUri!} appState={appState} result={result} scanType={scanType!} />
  ) : (
    <>
      {tab === "home" && <HomeTab firstName={profile.firstName} onGoHistory={() => setTab("history")} />}
      {tab === "scan" && <ScanView onImagePicked={processImage} onBack={() => setTab("home")} />}
      {tab === "history" && <HistoryTab />}
      {tab === "profile" && (
        <ProfileTab
          user={profile}
          onLogout={async () => {
            await supabase.auth.signOut();
          }}
        />
      )}
    </>
  );

  if (!authReady) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={[styles.safe, { alignItems: "center", justifyContent: "center" }]}>
          <Spinner />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  // Login / signup: a proper centered web card on web, unchanged mobile
  // header+scroll presentation on native.
  if (authScreen !== "app") {
    return (
      <SafeAreaProvider>
        <StatusBar style="dark" />
        {Platform.OS === "web" ? (
          <View style={styles.authWebOuter}>
            <View style={styles.authWebCard}>
              <ScrollView
                contentContainerStyle={styles.authWebBody}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {authScreen === "login" && <LoginScreen onGoSignup={() => setAuthScreen("signup")} />}
                {authScreen === "signup" && <SignupScreen onGoLogin={() => setAuthScreen("login")} />}
              </ScrollView>
            </View>
          </View>
        ) : (
          <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
            <View style={styles.header}>{brand}</View>
            <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {authScreen === "login" && <LoginScreen onGoSignup={() => setAuthScreen("signup")} />}
              {authScreen === "signup" && <SignupScreen onGoLogin={() => setAuthScreen("login")} />}
            </ScrollView>
          </SafeAreaView>
        )}
      </SafeAreaProvider>
    );
  }

  // Main app, wide web: sidebar nav + wider content column -- a proper web
  // app shell, distinct from the phone bottom-tab chrome below.
  if (isWideWeb) {
    return (
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <View style={styles.wideShell}>
          <View style={styles.sidebar}>
            <View style={styles.sidebarBrand}>{brand}</View>
            <View style={{ gap: 4 }}>
              {NAV_TABS.map(({ id, icon: Icon, label }) => {
                const active = tab === id;
                return (
                  <Pressable
                    key={id}
                    onPress={() => setTab(id)}
                    style={[styles.sidebarItem, active && styles.sidebarItemActive]}
                  >
                    <Icon color={active ? colors.cyan : colors.mutedForeground} strokeWidth={active ? 2 : 1.5} width={18} height={18} />
                    <Text style={[styles.sidebarLabel, active && styles.sidebarLabelActive]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.wideBody} showsVerticalScrollIndicator={false}>
            <View style={styles.wideContent}>
              {isAnalyzing && (
                <Pressable onPress={resetAnalysis} style={styles.wideResetBtn}>
                  <RotateCcw color={colors.mutedForeground} strokeWidth={2} width={14} height={14} />
                  <Text style={styles.wideResetText}>Cancel</Text>
                </Pressable>
              )}
              {mainContent}
            </View>
          </ScrollView>
        </View>
      </SafeAreaProvider>
    );
  }

  // Native, or web at phone width: original bottom-tab chrome, unchanged.
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        {/* Header — hidden on home dashboard (curved header takes over) */}
        {!(tab === "home" && !isAnalyzing) && (
          <View style={styles.header}>
            {brand}
            {isAnalyzing && (
              <Pressable onPress={resetAnalysis} style={styles.resetBtn}>
                <RotateCcw color={colors.mutedForeground} strokeWidth={2} width={14} height={14} />
              </Pressable>
            )}
          </View>
        )}

        <ScrollView
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {mainContent}
        </ScrollView>

        {!isAnalyzing && (
          <View style={styles.nav}>
            {NAV_TABS.map(({ id, icon: Icon, label }) => {
              const active = tab === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => setTab(id)}
                  style={[styles.navItem, active && { backgroundColor: "#5cc8f010" }]}
                >
                  <Icon color={active ? colors.cyan : "#7a8499"} strokeWidth={active ? 2 : 1.5} width={20} height={20} />
                  <Text style={[styles.navLabel, { color: active ? colors.cyan : "#7a8499" }]}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  brand: { fontSize: 15, fontWeight: "800", letterSpacing: -0.3 },
  resetBtn: {
    width: 32,
    height: 32,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  errorSignOutBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  body: { paddingHorizontal: 16, paddingVertical: 20, paddingBottom: 32 },
  nav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: colors.white,
  },
  navItem: { alignItems: "center", gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  navLabel: { fontSize: 9, fontWeight: "700" },

  // --- Web: login/signup card ---
  authWebOuter: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.screenBg, padding: 24 },
  authWebCard: {
    width: "100%",
    maxWidth: 440,
    maxHeight: "90%",
    backgroundColor: colors.white,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 32,
  },
  authWebBody: { paddingHorizontal: 28, paddingVertical: 32 },

  // --- Web: wide sidebar shell ---
  wideShell: { flex: 1, flexDirection: "row", backgroundColor: colors.screenBg },
  sidebar: {
    width: 240,
    paddingVertical: 24,
    paddingHorizontal: 16,
    backgroundColor: colors.white,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  sidebarBrand: { paddingHorizontal: 8, paddingBottom: 24 },
  sidebarItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  sidebarItemActive: { backgroundColor: "#5cc8f014" },
  sidebarLabel: { fontSize: 13, fontWeight: "600", color: colors.mutedForeground },
  sidebarLabelActive: { color: colors.cyan },
  wideBody: { flexGrow: 1, alignItems: "center", paddingVertical: 32, paddingHorizontal: 24 },
  wideContent: { width: "100%", maxWidth: 720 },
  wideResetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  wideResetText: { fontSize: 12, fontWeight: "700", color: colors.mutedForeground },
});
