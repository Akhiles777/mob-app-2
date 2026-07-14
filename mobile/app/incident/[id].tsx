import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CategoryIcon, CATEGORY_LABELS } from "@/components/CategoryIcon";
import { StatusBadge } from "@/components/StatusBadge";
import { useIncidents } from "@/context/IncidentsContext";
import { useColors } from "@/hooks/useColors";

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "long", year: "numeric" }) +
    " в " + d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}

export default function IncidentDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getById } = useIncidents();
  const isWeb = Platform.OS === "web";

  const incident = getById(id || "");

  if (!incident) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }]}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.mutedForeground} />
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>Сообщение не найдено</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: colors.primary, fontFamily: "Inter_500Medium", marginTop: 12 }}>Назад</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
            paddingTop: isWeb ? 67 : insets.top + 12,
          },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]} numberOfLines={1}>
          Происшествие
        </Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 40 + (isWeb ? 34 : 0) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleRow}>
          <CategoryIcon
            category={incident.category}
            size={20}
            color={colors.primary}
            background={colors.accent}
          />
          <View style={styles.titleInfo}>
            <Text style={[styles.catName, { color: colors.mutedForeground }]}>
              {CATEGORY_LABELS[incident.category]}
            </Text>
            <Text style={[styles.title, { color: colors.foreground }]}>
              {incident.title}
            </Text>
          </View>
        </View>

        <StatusBadge status={incident.status} />

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>Описание</Text>
          <Text style={[styles.cardText, { color: colors.foreground }]}>{incident.description}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={16} color={colors.mutedForeground} />
            <View style={styles.infoContent}>
              <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>Район</Text>
              <Text style={[styles.cardText, { color: colors.foreground }]}>{incident.district}</Text>
            </View>
          </View>
          {!!incident.address && (
            <>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.infoRow}>
                <Ionicons name="map-outline" size={16} color={colors.mutedForeground} />
                <View style={styles.infoContent}>
                  <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>Адрес</Text>
                  <Text style={[styles.cardText, { color: colors.foreground }]}>{incident.address}</Text>
                </View>
              </View>
            </>
          )}
          {incident.location && (
            <>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.infoRow}>
                <Ionicons name="navigate-outline" size={16} color={colors.mutedForeground} />
                <View style={styles.infoContent}>
                  <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>Координаты</Text>
                  <Text style={[styles.cardText, { color: colors.foreground }]}>
                    {incident.location.latitude.toFixed(5)}, {incident.location.longitude.toFixed(5)}
                  </Text>
                </View>
              </View>
            </>
          )}
        </View>

        {incident.photos.length > 0 && (
          <View style={styles.photosSection}>
            <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
              Фото ({incident.photos.length})
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {incident.photos.map((uri, idx) => (
                <Image key={idx} source={{ uri }} style={styles.photo} />
              ))}
            </ScrollView>
          </View>
        )}

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={16} color={colors.mutedForeground} />
            <View style={styles.infoContent}>
              <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>Отправитель</Text>
              <Text style={[styles.cardText, { color: colors.foreground }]}>{incident.userName}</Text>
              <Text style={[styles.cardSmall, { color: colors.mutedForeground }]}>{incident.userPhone}</Text>
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={16} color={colors.mutedForeground} />
            <View style={styles.infoContent}>
              <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>Дата подачи</Text>
              <Text style={[styles.cardText, { color: colors.foreground }]}>{formatDate(incident.createdAt)}</Text>
            </View>
          </View>
          {incident.updatedAt !== incident.createdAt && (
            <>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={16} color={colors.mutedForeground} />
                <View style={styles.infoContent}>
                  <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>Обновлено</Text>
                  <Text style={[styles.cardText, { color: colors.foreground }]}>{formatDate(incident.updatedAt)}</Text>
                </View>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: { width: 38, height: 38, justifyContent: "center" },
  headerTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  notFound: { fontSize: 15, fontFamily: "Inter_400Regular", marginTop: 10 },
  content: { padding: 16, gap: 12 },
  titleRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  titleInfo: { flex: 1, gap: 2 },
  catName: { fontSize: 12, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.5 },
  title: { fontSize: 20, fontFamily: "Inter_700Bold", lineHeight: 26 },
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  cardLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 2 },
  cardText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  cardSmall: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
  infoRow: { flexDirection: "row", gap: 10, padding: 14 },
  infoContent: { flex: 1 },
  divider: { height: 1, marginLeft: 40 },
  photosSection: { gap: 8 },
  sectionLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  photo: { width: 160, height: 120, borderRadius: 10, marginRight: 8 },
});
