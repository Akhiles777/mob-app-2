import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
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
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function AdminLoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { loginAsAdmin } = useAuth();
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!password) return;
    setLoading(true);
    setError("");
    const success = await loginAsAdmin(password);
    if (success) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      router.replace("/(admin)/");
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError("Неверный пароль");
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.inner, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 }]}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>

        <View style={styles.top}>
          <View style={[styles.iconBg, { backgroundColor: "#FEF3C7" }]}>
            <Ionicons name="shield-half-outline" size={32} color="#F59E0B" />
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>Панель администратора</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Только для сотрудников{"\n"}Артёмовской администрации
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={[styles.label, { color: colors.foreground }]}>Пароль</Text>
          <View style={[styles.inputWrap, { borderColor: error ? colors.destructive : colors.border, backgroundColor: colors.card }]}>
            <Ionicons name="lock-closed-outline" size={18} color={colors.mutedForeground} />
            <TextInput
              style={[styles.input, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}
              value={password}
              onChangeText={(t) => { setPassword(t); setError(""); }}
              placeholder="Введите пароль"
              placeholderTextColor={colors.mutedForeground}
              secureTextEntry={!showPass}
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              autoFocus
            />
            <Pressable onPress={() => setShowPass((v) => !v)}>
              <Ionicons name={showPass ? "eye-off-outline" : "eye-outline"} size={18} color={colors.mutedForeground} />
            </Pressable>
          </View>
          {!!error && (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle-outline" size={14} color={colors.destructive} />
              <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text>
            </View>
          )}
          <Pressable
            onPress={handleLogin}
            disabled={loading || !password}
            style={({ pressed }) => [
              styles.btn,
              { backgroundColor: password ? "#F59E0B" : colors.muted, opacity: pressed || loading ? 0.85 : 1 },
            ]}
          >
            <Ionicons name="shield-checkmark-outline" size={18} color={password ? "#FFFFFF" : colors.mutedForeground} />
            <Text style={[styles.btnText, { color: password ? "#FFFFFF" : colors.mutedForeground }]}>
              {loading ? "Входим..." : "Войти как администратор"}
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.hintText, { color: colors.mutedForeground }]}>
          Пароль по умолчанию: admin2024
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, paddingHorizontal: 24 },
  back: { marginBottom: 32, width: 40, height: 40, justifyContent: "center" },
  top: { alignItems: "center", marginBottom: 40, gap: 10 },
  iconBg: { width: 72, height: 72, borderRadius: 22, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  form: { gap: 12 },
  label: { fontSize: 14, fontFamily: "Inter_500Medium" },
  inputWrap: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13 },
  input: { flex: 1, fontSize: 16 },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  error: { fontSize: 13, fontFamily: "Inter_400Regular" },
  btn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 15, borderRadius: 12, marginTop: 4 },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  hintText: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center", marginTop: 24 },
});
