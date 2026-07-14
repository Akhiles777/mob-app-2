import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IncidentCard } from "@/components/IncidentCard";
import { useAuth } from "@/context/AuthContext";
import { useIncidents, type IncidentStatus } from "@/context/IncidentsContext";
import { useColors } from "@/hooks/useColors";

type FilterValue = IncidentStatus | "all";

const FILTERS: { label: string; value: FilterValue; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: "Все", value: "all", icon: "list" },
  { label: "Принято", value: "accepted", icon: "checkmark-circle" },
  { label: "В работе", value: "in_progress", icon: "time" },
  { label: "Решено", value: "resolved", icon: "checkmark-done-circle" },
  { label: "Отменено", value: "cancelled", icon: "close-circle" },
];

interface StatBoxProps { count: number; label: string; icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }
function StatBox({ count, label, icon, color, bg }: StatBoxProps) {
  return (
    <View style={[statStyles.box, { backgroundColor: bg }]}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={[statStyles.num, { color }]}>{count}</Text>
      <Text style={[statStyles.lbl, { color }]}>{label}</Text>
    </View>
  );
}
const statStyles = StyleSheet.create({
  box: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 12, gap: 2 },
  num: { fontSize: 18, fontFamily: "Inter_700Bold" },
  lbl: { fontSize: 10, fontFamily: "Inter_500Medium" },
});

export default function AdminDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();
  const { incidents } = useIncidents();
  const [filter, setFilter] = useState<FilterValue>("all");
  const isWeb = Platform.OS === "web";

  const filtered = filter === "all" ? incidents : incidents.filter((inc) => inc.status === filter);

  const counts = {
    total: incidents.length,
    accepted: incidents.filter((i) => i.status === "accepted").length,
    in_progress: incidents.filter((i) => i.status === "in_progress").length,
    resolved: incidents.filter((i) => i.status === "resolved").length,
    cancelled: incidents.filter((i) => i.status === "cancelled").length,
  };

  const handleLogout = () => {
    Alert.alert("Выход", "Выйти из панели администратора?", [
      { text: "Отмена", style: "cancel" },
      {
        text: "Выйти",
        style: "destructive",
        onPress: async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          await logout();
          router.replace("/auth/phone");
        },
      },
    ]);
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
            <View style={[styles.adminIconBg, { backgroundColor: "#FEF3C7" }]}>
              <Ionicons name="shield-half" size={20} color="#F59E0B" />
            </View>
            <View>
              <View style={styles.adminBadge}>
                <Ionicons name="lock-closed" size={10} color="#F59E0B" />
                <Text style={[styles.adminBadgeText, { color: "#F59E0B" }]}>Администратор</Text>
              </View>
              <Text style={[styles.headerTitle, { color: colors.foreground }]}>Управление</Text>
            </View>
          </View>
          <Pressable onPress={handleLogout} style={[styles.logoutBtn, { backgroundColor: colors.muted }]}>
            <Ionicons name="log-out-outline" size={18} color={colors.mutedForeground} />
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <StatBox count={counts.total} label="Всего" icon="document-text" color={colors.primary} bg={colors.accent} />
          <StatBox count={counts.accepted} label="Принято" icon="checkmark-circle" color={colors.statusAccepted} bg="#DBEAFE" />
          <StatBox count={counts.in_progress} label="В работе" icon="time" color={colors.statusInProgress} bg="#FEF3C7" />
          <StatBox count={counts.resolved} label="Решено" icon="checkmark-done-circle" color={colors.statusResolved} bg="#DCFCE7" />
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
                style={[styles.filterChip, { backgroundColor: active ? "#F59E0B" : colors.muted }]}
              >
                <Ionicons name={item.icon} size={13} color={active ? "#FFF" : colors.mutedForeground} />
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
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 40 + (isWeb ? 34 : 0) }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filtered.length}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={[styles.emptyIconWrap, { backgroundColor: colors.muted }]}>
              <Ionicons name="document-text-outline" size={36} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Нет сообщений</Text>
          </View>
        }
        renderItem={({ item }) => <IncidentCard incident={item} adminRoute />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 0, borderBottomWidth: 1 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 12 },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  adminIconBg: { width: 44, height: 44, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  adminBadge: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 1 },
  adminBadgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  logoutBtn: { width: 38, height: 38, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  statsRow: { flexDirection: "row", gap: 8, paddingBottom: 12 },
  filters: { paddingBottom: 12, gap: 8 },
  filterChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 100 },
  filterText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  list: { padding: 16 },
  empty: { alignItems: "center", paddingTop: 80, gap: 10 },
  emptyIconWrap: { width: 72, height: 72, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },
});
