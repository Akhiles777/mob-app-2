import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { IncidentStatus } from "@/context/IncidentsContext";

interface StatusBadgeProps {
  status: IncidentStatus;
}

const STATUS_LABELS: Record<IncidentStatus, string> = {
  accepted: "Принято",
  in_progress: "В работе",
  resolved: "Решено",
  cancelled: "Отменено",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const colors = useColors();

  const bgColor: Record<IncidentStatus, string> = {
    accepted: "#DBEAFE",
    in_progress: "#FEF3C7",
    resolved: "#DCFCE7",
    cancelled: "#F1F5F9",
  };

  const textColor: Record<IncidentStatus, string> = {
    accepted: colors.statusAccepted,
    in_progress: colors.statusInProgress,
    resolved: colors.statusResolved,
    cancelled: colors.statusCancelled,
  };

  return (
    <View style={[styles.badge, { backgroundColor: bgColor[status] }]}>
      <Text style={[styles.text, { color: textColor[status] }]}>
        {STATUS_LABELS[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
});
