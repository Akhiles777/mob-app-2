import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

export default function PhoneScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState("");
  const inputRef = useRef<TextInput>(null);

  const formatPhone = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 11);
    if (digits.length === 0) return "";
    let result = "+7";
    if (digits.length > 1) result += " (" + digits.slice(1, 4);
    if (digits.length > 4) result += ") " + digits.slice(4, 7);
    if (digits.length > 7) result += "-" + digits.slice(7, 9);
    if (digits.length > 9) result += "-" + digits.slice(9, 11);
    return result;
  };

  const handleChange = (text: string) => setPhone(formatPhone(text));
  const digits = phone.replace(/\D/g, "");
  const isValid = digits.length === 11;

  const handleNext = async () => {
    if (!isValid) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/auth/verify", params: { phone } });
  };

  const isWeb = Platform.OS === "web";

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.inner, { paddingTop: isWeb ? 80 : insets.top + 40, paddingBottom: insets.bottom + 24 }]}>

        {/* App Logo */}
        <View style={styles.logoWrap}>
          <View style={[styles.logoBg, { backgroundColor: colors.primary }]}>
            <Ionicons name="shield-checkmark" size={44} color="#FFFFFF" />
          </View>
          <View style={[styles.logoRing, { borderColor: colors.accent }]} />
        </View>

        <Text style={[styles.appName, { color: colors.primary }]}>Безопасный</Text>
        <Text style={[styles.appNameBold, { color: colors.foreground }]}>Артёмовский</Text>

        {/* Feature icons row */}
        <View style={styles.featuresRow}>
          <View style={styles.feature}>
            <View style={[styles.featureIcon, { backgroundColor: "#DBEAFE" }]}>
              <Ionicons name="location" size={16} color={colors.primary} />
            </View>
            <Text style={[styles.featureText, { color: colors.mutedForeground }]}>Район</Text>
          </View>
          <View style={styles.feature}>
            <View style={[styles.featureIcon, { backgroundColor: "#DCFCE7" }]}>
              <Ionicons name="camera" size={16} color="#22C55E" />
            </View>
            <Text style={[styles.featureText, { color: colors.mutedForeground }]}>Фото</Text>
          </View>
          <View style={styles.feature}>
            <View style={[styles.featureIcon, { backgroundColor: "#FEF3C7" }]}>
              <Ionicons name="notifications" size={16} color="#F59E0B" />
            </View>
            <Text style={[styles.featureText, { color: colors.mutedForeground }]}>Статус</Text>
          </View>
          <View style={styles.feature}>
            <View style={[styles.featureIcon, { backgroundColor: "#F3E8FF" }]}>
              <Ionicons name="people" size={16} color="#A855F7" />
            </View>
            <Text style={[styles.featureText, { color: colors.mutedForeground }]}>Граждане</Text>
          </View>
        </View>

        {/* Phone form */}
        <View style={styles.form}>
          <View style={[styles.labelRow]}>
            <Ionicons name="call" size={14} color={colors.primary} />
            <Text style={[styles.label, { color: colors.foreground }]}>Номер телефона</Text>
          </View>
          <Pressable
            onPress={() => inputRef.current?.focus()}
            style={[styles.inputWrap, { borderColor: isValid ? colors.primary : colors.border, backgroundColor: colors.card }]}
          >
            <Ionicons name="phone-portrait-outline" size={18} color={isValid ? colors.primary : colors.mutedForeground} />
            <TextInput
              ref={inputRef}
              style={[styles.input, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}
              value={phone}
              onChangeText={handleChange}
              placeholder="+7 (___) ___-__-__"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="phone-pad"
              returnKeyType="next"
              onSubmitEditing={handleNext}
              autoFocus
            />
            {isValid && <Ionicons name="checkmark-circle" size={20} color={colors.statusResolved} />}
          </Pressable>

          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              styles.btn,
              { backgroundColor: isValid ? colors.primary : colors.muted, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Ionicons name="arrow-forward-circle" size={20} color={isValid ? "#FFF" : colors.mutedForeground} />
            <Text style={[styles.btnText, { color: isValid ? "#FFF" : colors.mutedForeground }]}>
              Продолжить
            </Text>
          </Pressable>
        </View>

        <View style={styles.dividerRow}>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Text style={[styles.orText, { color: colors.mutedForeground }]}>или</Text>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
        </View>

        <Pressable
          onPress={() => router.push("/auth/admin")}
          style={({ pressed }) => [styles.adminLink, { backgroundColor: colors.muted, opacity: pressed ? 0.7 : 1 }]}
        >
          <View style={[styles.adminIconWrap, { backgroundColor: "#FEF3C7" }]}>
            <Ionicons name="shield-half" size={16} color="#F59E0B" />
          </View>
          <Text style={[styles.adminText, { color: colors.foreground }]}>Вход для администратора</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, paddingHorizontal: 24, justifyContent: "center", gap: 0 },
  logoWrap: { alignItems: "center", marginBottom: 16, position: "relative" },
  logoBg: {
    width: 88,
    height: 88,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1C4ED8",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  logoRing: {
    position: "absolute",
    width: 104,
    height: 104,
    borderRadius: 32,
    borderWidth: 2,
    top: -8,
    left: "50%",
    marginLeft: -52,
  },
  appName: { fontSize: 26, fontFamily: "Inter_400Regular", textAlign: "center", marginTop: 8 },
  appNameBold: { fontSize: 26, fontFamily: "Inter_700Bold", textAlign: "center", marginBottom: 20 },
  featuresRow: { flexDirection: "row", justifyContent: "center", gap: 14, marginBottom: 28 },
  feature: { alignItems: "center", gap: 5 },
  featureIcon: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  featureText: { fontSize: 10, fontFamily: "Inter_500Medium" },
  form: { gap: 10 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  input: { flex: 1, fontSize: 16 },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 13,
    marginTop: 4,
  },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 16 },
  divider: { flex: 1, height: 1 },
  orText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  adminLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 13,
  },
  adminIconWrap: { width: 30, height: 30, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  adminText: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
});
