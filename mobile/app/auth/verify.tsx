import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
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

export default function VerifyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const { loginWithPhone } = useAuth();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [step, setStep] = useState<"code" | "name">("code");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const codeRef = useRef<TextInput>(null);
  const nameRef = useRef<TextInput>(null);

  useEffect(() => {
    setTimeout(() => codeRef.current?.focus(), 300);
  }, []);

  const handleVerifyCode = async () => {
    if (code.length < 4) {
      setError("Введите 4-значный код");
      return;
    }
    setError("");
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep("name");
    setTimeout(() => nameRef.current?.focus(), 300);
  };

  const handleFinish = async () => {
    if (name.trim().length < 2) {
      setError("Введите ваше имя");
      return;
    }
    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await loginWithPhone(phone || "", name.trim());
    router.replace("/(tabs)/");
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.inner, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 }]}>
        <Pressable onPress={() => router.back()} style={[styles.back, { opacity: 1 }]}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>

        {step === "code" ? (
          <>
            <View style={styles.top}>
              <View style={[styles.iconBg, { backgroundColor: colors.accent }]}>
                <Ionicons name="chatbubble-ellipses-outline" size={32} color={colors.primary} />
              </View>
              <Text style={[styles.title, { color: colors.foreground }]}>Подтверждение</Text>
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                Введите код из СМС{"\n"}отправленного на {phone}
              </Text>
              <Text style={[styles.hint, { color: colors.statusAccepted }]}>
                Для тестирования: введите любые 4 цифры
              </Text>
            </View>

            <View style={styles.form}>
              <TextInput
                ref={codeRef}
                style={[styles.codeInput, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card, fontFamily: "Inter_700Bold" }]}
                value={code}
                onChangeText={(t) => { setCode(t.replace(/\D/g, "").slice(0, 4)); setError(""); }}
                placeholder="• • • •"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="number-pad"
                maxLength={4}
                textAlign="center"
                onSubmitEditing={handleVerifyCode}
              />
              {!!error && <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text>}
              <Pressable
                onPress={handleVerifyCode}
                style={({ pressed }) => [styles.btn, { backgroundColor: code.length === 4 ? colors.primary : colors.muted, opacity: pressed ? 0.85 : 1 }]}
              >
                <Text style={[styles.btnText, { color: code.length === 4 ? colors.primaryForeground : colors.mutedForeground }]}>Подтвердить</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <View style={styles.top}>
              <View style={[styles.iconBg, { backgroundColor: colors.accent }]}>
                <Ionicons name="person-outline" size={32} color={colors.primary} />
              </View>
              <Text style={[styles.title, { color: colors.foreground }]}>Как вас зовут?</Text>
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                Укажите имя для профиля
              </Text>
            </View>

            <View style={styles.form}>
              <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.card }]}>
                <Ionicons name="person-outline" size={18} color={colors.mutedForeground} />
                <TextInput
                  ref={nameRef}
                  style={[styles.input, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}
                  value={name}
                  onChangeText={(t) => { setName(t); setError(""); }}
                  placeholder="Имя и фамилия"
                  placeholderTextColor={colors.mutedForeground}
                  returnKeyType="done"
                  onSubmitEditing={handleFinish}
                />
              </View>
              {!!error && <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text>}
              <Pressable
                onPress={handleFinish}
                disabled={loading}
                style={({ pressed }) => [styles.btn, { backgroundColor: name.trim().length >= 2 ? colors.primary : colors.muted, opacity: pressed || loading ? 0.85 : 1 }]}
              >
                <Text style={[styles.btnText, { color: name.trim().length >= 2 ? colors.primaryForeground : colors.mutedForeground }]}>
                  {loading ? "Входим..." : "Войти"}
                </Text>
              </Pressable>
            </View>
          </>
        )}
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
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  hint: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  form: { gap: 12 },
  codeInput: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 18,
    fontSize: 28,
    letterSpacing: 12,
  },
  inputWrap: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13 },
  input: { flex: 1, fontSize: 16 },
  btn: { paddingVertical: 15, borderRadius: 12, alignItems: "center", marginTop: 4 },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  error: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
});
