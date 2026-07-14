import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IncidentCard } from "@/components/IncidentCard";
import { useIncidents, type IncidentStatus } from "@/context/IncidentsContext";
import { useColors } from "@/hooks/useColors";

type FilterValue = IncidentStatus | "all";

const FILTERS: { label: string; value: FilterValue; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
  { label: "Все", value: "all", icon: "list", color: "#1C4ED8" },
  { label: "Принято", value: "accepted", icon: "checkmark-circle", color: "#3B82F6" },
  { label: "В работе", value: "in_progress", icon: "time", color: "#F59E0B" },
  { label: "Решено", value: "resolved", icon: "checkmark-done-circle", color: "#22C55E" },
  { label: "Отменено", value: "cancelled", icon: "close-circle", color: "#94A3B8" },
];

export default function FeedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { incidents, refreshIncidents } = useIncidents();
  const [filter, setFilter] = useState<FilterValue>("all");
  const [refreshing, setRefreshing] = useState(false);
  const isWeb = Platform.OS === "web";

  const filtered = filter === "all" ? incidents : incidents.filter((inc) => inc.status === filter);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshIncidents();
    setRefreshing(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: colors.card, borderBottomColor: colors.border, paddingTop: isWeb ? 67 : insets.top + 12 },
        ]}
      >
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <View style={[styles.headerIcon, { backgroundColor: colors.accent }]}>
              <Ionicons name="shield-checkmark" size={18} color={colors.primary} />
            </View>
            <View>
              <Text style={[styles.district, { color: colors.mutedForeground }]}>Артёмовский район</Text>
              <Text style={[styles.headerTitle, { color: colors.foreground }]}>Происшествия</Text>
            </View>
          </View>
          <View style={[styles.countBadge, { backgroundColor: colors.accent }]}>
            <Text style={[styles.countText, { color: colors.primary }]}>{incidents.length}</Text>
          </View>
        </View>

        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={(item) => item.value}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
          renderItem={({ item }) => {
            const active = filter === item.value;
            return (
              <Pressable
                onPress={() => setFilter(item.value)}
                style={[
                  styles.filterChip,
                  { backgroundColor: active ? colors.primary : colors.muted },
                ]}
              >
                <Ionicons name={item.icon} size={13} color={active ? "#FFF" : item.color} />
                <Text style={[styles.filterText, { color: active ? "#FFF" : colors.mutedForeground }]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 90 + (isWeb ? 34 : 0) }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filtered.length}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={[styles.emptyIconWrap, { backgroundColor: colors.muted }]}>
              <Ionicons name="document-text-outline" size={36} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Нет происшествий</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Происшествия с выбранным статусом не найдены
            </Text>
          </View>
        }
        renderItem={({ item }) => <IncidentCard incident={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 0, borderBottomWidth: 1 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 12 },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  headerIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  district: { fontSize: 11, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.5 },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  countBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  countText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  filters: { paddingBottom: 12, gap: 8 },
  filterChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 100 },
  filterText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  list: { padding: 16 },
  empty: { alignItems: "center", paddingTop: 80, gap: 10 },
  emptyIconWrap: { width: 72, height: 72, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
});
