import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useIncidents, type IncidentStatus } from "@/context/IncidentsContext";
import { useColors } from "@/hooks/useColors";

interface StatCardProps {
  count: number;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
}

function StatCard({ count, label, icon, color, bg }: StatCardProps) {
  return (
    <View style={[styles.statCard, { backgroundColor: bg }]}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.statCount, { color }]}>{count}</Text>
      <Text style={[styles.statLabel, { color }]}>{label}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, updateName } = useAuth();
  const { incidents } = useIncidents();
  const isWeb = Platform.OS === "web";

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || "");

  const myIncidents = incidents.filter((inc) => inc.userId === user?.id);
  const countByStatus = (s: IncidentStatus) => myIncidents.filter((inc) => inc.status === s).length;

  const handleSaveName = async () => {
    if (nameInput.trim().length < 2) return;
    await updateName(nameInput.trim());
    setEditing(false);
  };

  const handleLogout = () => {
    Alert.alert("Выход", "Вы уверены, что хотите выйти?", [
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

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: colors.card, borderBottomColor: colors.border, paddingTop: isWeb ? 67 : insets.top + 12 },
        ]}
      >
        <View style={styles.headerRow}>
          <View style={[styles.headerIcon, { backgroundColor: colors.accent }]}>
            <Ionicons name="person" size={18} color={colors.primary} />
          </View>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Профиль</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 90 + (isWeb ? 34 : 0) }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar card */}
        <View style={[styles.avatarSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.userInfo}>
            {editing ? (
              <View style={styles.editRow}>
                <TextInput
                  style={[styles.nameInput, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.muted, fontFamily: "Inter_600SemiBold" }]}
                  value={nameInput}
                  onChangeText={setNameInput}
                  autoFocus
                  onSubmitEditing={handleSaveName}
                />
                <Pressable onPress={handleSaveName}>
                  <Ionicons name="checkmark-circle" size={26} color={colors.statusResolved} />
                </Pressable>
                <Pressable onPress={() => { setEditing(false); setNameInput(user.name); }}>
                  <Ionicons name="close-circle" size={26} color={colors.mutedForeground} />
                </Pressable>
              </View>
            ) : (
              <Pressable onPress={() => setEditing(true)} style={styles.nameRow}>
                <Text style={[styles.userName, { color: colors.foreground }]}>{user.name}</Text>
                <Ionicons name="pencil" size={15} color={colors.primary} />
              </Pressable>
            )}
            <View style={styles.phoneRow}>
              <Ionicons name="call" size={13} color={colors.mutedForeground} />
              <Text style={[styles.userPhone, { color: colors.mutedForeground }]}>{user.phone}</Text>
            </View>
            <View style={[styles.memberBadge, { backgroundColor: colors.accent }]}>
              <Ionicons name="shield-checkmark" size={11} color={colors.primary} />
              <Text style={[styles.memberText, { color: colors.primary }]}>Гражданин Артёмовского</Text>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard count={myIncidents.length} label="Всего" icon="document-text" color={colors.primary} bg={colors.accent} />
          <StatCard count={countByStatus("in_progress")} label="В работе" icon="time" color={colors.statusInProgress} bg="#FEF3C7" />
          <StatCard count={countByStatus("resolved")} label="Решено" icon="checkmark-done-circle" color={colors.statusResolved} bg="#DCFCE7" />
        </View>

        {/* My incidents */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="list-circle" size={20} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Мои сообщения</Text>
          </View>
          {myIncidents.length === 0 ? (
            <View style={styles.emptyMy}>
              <Ionicons name="document-outline" size={32} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>У вас нет сообщений</Text>
            </View>
          ) : (
            myIncidents.slice(0, 5).map((inc) => (
              <Pressable
                key={inc.id}
                onPress={() => router.push(`/incident/${inc.id}` as never)}
                style={({ pressed }) => [styles.myIncidentRow, { borderTopColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
              >
                <Ionicons name="alert-circle" size={16} color={colors.primary} />
                <View style={styles.myIncidentInfo}>
                  <Text style={[styles.myIncidentTitle, { color: colors.foreground }]} numberOfLines={1}>{inc.title}</Text>
                  <Text style={[styles.myIncidentAddr, { color: colors.mutedForeground }]} numberOfLines={1}>{inc.address}</Text>
                </View>
                <StatusBadge status={inc.status} />
              </Pressable>
            ))
          )}
        </View>

        {/* Menu items */}
        <View style={[styles.menuSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.menuItem, { borderBottomColor: colors.border }]}>
            <View style={[styles.menuIcon, { backgroundColor: "#DBEAFE" }]}>
              <Ionicons name="shield-checkmark" size={16} color={colors.primary} />
            </View>
            <Text style={[styles.menuLabel, { color: colors.foreground }]}>Безопасный Артёмовский</Text>
            <Text style={[styles.menuValue, { color: colors.mutedForeground }]}>v1.0</Text>
          </View>
          <View style={styles.menuItem}>
            <View style={[styles.menuIcon, { backgroundColor: "#DCFCE7" }]}>
              <Ionicons name="location" size={16} color="#22C55E" />
            </View>
            <Text style={[styles.menuLabel, { color: colors.foreground }]}>Район обслуживания</Text>
            <Text style={[styles.menuValue, { color: colors.mutedForeground }]}>Артёмовский</Text>
          </View>
        </View>

        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutBtn,
            { borderColor: colors.destructive, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>Выйти из аккаунта</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  headerIcon: { width: 38, height: 38, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold" },
  content: { padding: 16, gap: 14 },
  avatarSection: { flexDirection: "row", alignItems: "flex-start", gap: 14, padding: 16, borderRadius: 16, borderWidth: 1 },
  avatar: { width: 58, height: 58, borderRadius: 29, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#FFF" },
  userInfo: { flex: 1, gap: 5 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  userName: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  editRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  nameInput: { flex: 1, borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, fontSize: 16 },
  phoneRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  userPhone: { fontSize: 13, fontFamily: "Inter_400Regular" },
  memberBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 100, alignSelf: "flex-start" },
  memberText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, alignItems: "center", paddingVertical: 14, borderRadius: 14, gap: 3 },
  statCount: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 10, fontFamily: "Inter_500Medium" },
  section: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, padding: 16, paddingBottom: 10 },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  emptyMy: { alignItems: "center", paddingVertical: 24, gap: 6 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  myIncidentRow: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, paddingTop: 12, borderTopWidth: 1 },
  myIncidentInfo: { flex: 1, gap: 2 },
  myIncidentTitle: { fontSize: 14, fontFamily: "Inter_500Medium" },
  myIncidentAddr: { fontSize: 12, fontFamily: "Inter_400Regular" },
  menuSection: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  menuItem: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderBottomWidth: 1 },
  menuIcon: { width: 32, height: 32, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  menuLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  menuValue: { fontSize: 12, fontFamily: "Inter_400Regular" },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1.5 },
  logoutText: { fontSize: 15, fontFamily: "Inter_500Medium" },
});
