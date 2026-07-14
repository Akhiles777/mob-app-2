import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/components/CategoryIcon";
import { useAuth } from "@/context/AuthContext";
import { useIncidents, type IncidentCategory } from "@/context/IncidentsContext";
import { useColors } from "@/hooks/useColors";

const CATEGORIES: IncidentCategory[] = [
  "road", "utilities", "tree", "fire", "crime", "flood", "animals", "garbage", "other",
];

const CATEGORY_COLORS: Record<IncidentCategory, { icon: string; bg: string }> = {
  road: { icon: "#1C4ED8", bg: "#DBEAFE" },
  utilities: { icon: "#F59E0B", bg: "#FEF3C7" },
  tree: { icon: "#22C55E", bg: "#DCFCE7" },
  fire: { icon: "#EF4444", bg: "#FEE2E2" },
  crime: { icon: "#8B5CF6", bg: "#EDE9FE" },
  flood: { icon: "#06B6D4", bg: "#CFFAFE" },
  animals: { icon: "#F97316", bg: "#FFEDD5" },
  garbage: { icon: "#64748B", bg: "#F1F5F9" },
  other: { icon: "#EC4899", bg: "#FCE7F3" },
};

export default function ReportScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { addIncident } = useIncidents();
  const isWeb = Platform.OS === "web";

  const [category, setCategory] = useState<IncidentCategory | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locLoading, setLocLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = category && title.trim().length >= 3 && description.trim().length >= 10;

  const pickPhoto = async () => {
    if (photos.length >= 5) { Alert.alert("Лимит", "Можно прикрепить не более 5 файлов"); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      allowsMultipleSelection: true,
      quality: 0.7,
      selectionLimit: 5 - photos.length,
    });
    if (!result.canceled) setPhotos((prev) => [...prev, ...result.assets.map((a) => a.uri)].slice(0, 5));
  };

  const takePhoto = async () => {
    if (photos.length >= 5) return;
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) { Alert.alert("Нет доступа", "Разрешите доступ к камере в настройках"); return; }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!result.canceled) setPhotos((prev) => [...prev, result.assets[0].uri].slice(0, 5));
  };

  const getLocation = async () => {
    setLocLoading(true);
    try {
      if (Platform.OS !== "web") {
        const { granted } = await Location.requestForegroundPermissionsAsync();
        if (!granted) { Alert.alert("Нет доступа", "Разрешите доступ к местоположению"); setLocLoading(false); return; }
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
        const [geo] = await Location.reverseGeocodeAsync({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
        if (geo) setAddress([geo.street, geo.streetNumber].filter(Boolean).join(", ") || "Артёмовский район");
      } else {
        navigator.geolocation?.getCurrentPosition(
          (pos) => { setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }); setAddress("Артёмовский район"); },
          () => setAddress("Артёмовский район")
        );
      }
    } catch { Alert.alert("Ошибка", "Не удалось определить местоположение"); }
    setLocLoading(false);
  };

  const handleSubmit = async () => {
    if (!canSubmit || !user) return;
    setSubmitting(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await addIncident({
      userId: user.id, userPhone: user.phone, userName: user.name,
      category: category!, title: title.trim(), description: description.trim(),
      district: "Артёмовский", address: address.trim() || "Артёмовский район",
      location, photos,
    });
    setCategory(null); setTitle(""); setDescription(""); setAddress(""); setPhotos([]); setLocation(null);
    setSubmitting(false);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/(tabs)/");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border, paddingTop: isWeb ? 67 : insets.top + 12 }]}>
        <View style={styles.headerRow}>
          <View style={[styles.headerIcon, { backgroundColor: "#FEE2E2" }]}>
            <Ionicons name="warning" size={18} color="#EF4444" />
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>Новое сообщение</Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>Артёмовский район</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 + (isWeb ? 34 : 0) }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Category */}
        <View style={styles.section}>
          <View style={styles.sectionLabelRow}>
            <View style={[styles.sectionIconWrap, { backgroundColor: colors.accent }]}>
              <Ionicons name="grid" size={14} color={colors.primary} />
            </View>
            <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Категория</Text>
            {!category && <Text style={[styles.required, { color: colors.destructive }]}>*</Text>}
          </View>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              const cc = CATEGORY_COLORS[cat];
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[
                    styles.catItem,
                    {
                      backgroundColor: active ? cc.bg : colors.card,
                      borderColor: active ? cc.icon : colors.border,
                      borderWidth: active ? 2 : 1,
                    },
                  ]}
                >
                  <View style={[styles.catIconWrap, { backgroundColor: active ? cc.icon : colors.muted }]}>
                    <Ionicons name={CATEGORY_ICONS[cat]} size={18} color={active ? "#FFF" : colors.mutedForeground} />
                  </View>
                  <Text style={[styles.catLabel, { color: active ? cc.icon : colors.mutedForeground }]} numberOfLines={1}>
                    {CATEGORY_LABELS[cat]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Title */}
        <View style={styles.section}>
          <View style={styles.sectionLabelRow}>
            <View style={[styles.sectionIconWrap, { backgroundColor: "#DBEAFE" }]}>
              <Ionicons name="text" size={14} color={colors.primary} />
            </View>
            <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Заголовок</Text>
            {title.trim().length < 3 && <Text style={[styles.required, { color: colors.destructive }]}>*</Text>}
          </View>
          <View style={[styles.inputWrap, { borderColor: title.length > 0 ? colors.primary : colors.border, backgroundColor: colors.card }]}>
            <Ionicons name="create-outline" size={16} color={colors.mutedForeground} />
            <TextInput
              style={[styles.textInputInner, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
              value={title}
              onChangeText={setTitle}
              placeholder="Кратко опишите происшествие"
              placeholderTextColor={colors.mutedForeground}
              maxLength={80}
            />
            {title.length > 0 && <Text style={[styles.charMini, { color: colors.mutedForeground }]}>{title.length}/80</Text>}
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <View style={styles.sectionLabelRow}>
            <View style={[styles.sectionIconWrap, { backgroundColor: "#DCFCE7" }]}>
              <Ionicons name="document-text" size={14} color="#22C55E" />
            </View>
            <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Описание</Text>
            {description.trim().length < 10 && <Text style={[styles.required, { color: colors.destructive }]}>*</Text>}
          </View>
          <TextInput
            style={[styles.textArea, { borderColor: description.length > 0 ? colors.primary : colors.border, backgroundColor: colors.card, color: colors.foreground, fontFamily: "Inter_400Regular" }]}
            value={description}
            onChangeText={setDescription}
            placeholder="Подробно опишите что произошло, где, когда и что необходимо сделать"
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={4}
            maxLength={500}
            textAlignVertical="top"
          />
          <Text style={[styles.charCount, { color: colors.mutedForeground }]}>{description.length}/500</Text>
        </View>

        {/* Location */}
        <View style={styles.section}>
          <View style={styles.sectionLabelRow}>
            <View style={[styles.sectionIconWrap, { backgroundColor: "#FFEDD5" }]}>
              <Ionicons name="location" size={14} color="#F97316" />
            </View>
            <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Местоположение</Text>
            {location && <Ionicons name="checkmark-circle" size={16} color={colors.statusResolved} />}
          </View>
          <View style={[styles.inputWrap, { borderColor: location ? colors.statusResolved : colors.border, backgroundColor: colors.card }]}>
            <Ionicons name="map-outline" size={16} color={colors.mutedForeground} />
            <TextInput
              style={[styles.textInputInner, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
              value={address}
              onChangeText={setAddress}
              placeholder="Адрес или описание места"
              placeholderTextColor={colors.mutedForeground}
            />
            <Pressable onPress={getLocation} disabled={locLoading} style={[styles.locBtn, { backgroundColor: location ? "#DCFCE7" : colors.accent }]}>
              {locLoading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Ionicons name="navigate" size={16} color={location ? colors.statusResolved : colors.primary} />
              )}
            </Pressable>
          </View>
          <View style={styles.districtRow}>
            <Ionicons name="shield-checkmark" size={13} color={colors.primary} />
            <Text style={[styles.districtText, { color: colors.primary }]}>Только Артёмовский район</Text>
          </View>
        </View>

        {/* Media */}
        <View style={styles.section}>
          <View style={styles.sectionLabelRow}>
            <View style={[styles.sectionIconWrap, { backgroundColor: "#EDE9FE" }]}>
              <Ionicons name="images" size={14} color="#8B5CF6" />
            </View>
            <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
              Фото и видео {photos.length > 0 ? `(${photos.length}/5)` : ""}
            </Text>
          </View>
          <View style={styles.photoRow}>
            {photos.map((uri, idx) => (
              <View key={idx} style={styles.photoWrap}>
                <Image source={{ uri }} style={styles.photo} />
                <Pressable
                  onPress={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                  style={[styles.photoDelete, { backgroundColor: colors.destructive }]}
                >
                  <Ionicons name="close" size={11} color="#FFF" />
                </Pressable>
              </View>
            ))}
            {photos.length < 5 && (
              <>
                <Pressable onPress={takePhoto} style={[styles.photoAdd, { borderColor: colors.border, backgroundColor: colors.card }]}>
                  <Ionicons name="camera" size={22} color={colors.primary} />
                  <Text style={[styles.photoAddText, { color: colors.mutedForeground }]}>Камера</Text>
                </Pressable>
                <Pressable onPress={pickPhoto} style={[styles.photoAdd, { borderColor: colors.border, backgroundColor: colors.card }]}>
                  <Ionicons name="images" size={22} color="#8B5CF6" />
                  <Text style={[styles.photoAddText, { color: colors.mutedForeground }]}>Галерея</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>

        {/* Submit */}
        <Pressable
          onPress={handleSubmit}
          disabled={!canSubmit || submitting}
          style={({ pressed }) => [
            styles.submitBtn,
            { backgroundColor: canSubmit ? colors.primary : colors.muted, opacity: pressed || submitting ? 0.85 : 1 },
          ]}
        >
          {submitting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <View style={[styles.submitIcon, { backgroundColor: canSubmit ? "rgba(255,255,255,0.2)" : "transparent" }]}>
                <Ionicons name="send" size={16} color={canSubmit ? "#FFF" : colors.mutedForeground} />
              </View>
              <Text style={[styles.submitText, { color: canSubmit ? "#FFF" : colors.mutedForeground }]}>
                Отправить сообщение
              </Text>
            </>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  headerSub: { fontSize: 11, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.5 },
  scroll: { flex: 1 },
  content: { padding: 16, gap: 20 },
  section: { gap: 8 },
  sectionLabelRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  sectionIconWrap: { width: 24, height: 24, borderRadius: 7, alignItems: "center", justifyContent: "center" },
  sectionLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  required: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catItem: { width: "30%", alignItems: "center", paddingVertical: 10, paddingHorizontal: 4, borderRadius: 12, gap: 5 },
  catIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  catLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
  inputWrap: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11 },
  textInputInner: { flex: 1, fontSize: 14 },
  charMini: { fontSize: 11, fontFamily: "Inter_400Regular" },
  textArea: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12, fontSize: 14, minHeight: 100 },
  charCount: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "right" },
  locBtn: { width: 32, height: 32, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  districtRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  districtText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  photoRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  photoWrap: { position: "relative" },
  photo: { width: 72, height: 72, borderRadius: 10 },
  photoDelete: { position: "absolute", top: -5, right: -5, width: 20, height: 20, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  photoAdd: { width: 72, height: 72, borderRadius: 10, borderWidth: 1.5, borderStyle: "dashed", alignItems: "center", justifyContent: "center", gap: 3 },
  photoAddText: { fontSize: 10, fontFamily: "Inter_400Regular" },
  submitBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16, borderRadius: 14, marginTop: 4 },
  submitIcon: { width: 30, height: 30, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  submitText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
