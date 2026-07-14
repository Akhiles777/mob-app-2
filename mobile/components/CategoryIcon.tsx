import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, View } from "react-native";
import type { IncidentCategory } from "@/context/IncidentsContext";

interface CategoryIconProps {
  category: IncidentCategory;
  size?: number;
  color?: string;
  background?: string;
}

export const CATEGORY_ICONS: Record<IncidentCategory, keyof typeof Ionicons.glyphMap> = {
  road: "car-outline",
  utilities: "flash-outline",
  tree: "leaf-outline",
  fire: "flame-outline",
  crime: "shield-outline",
  flood: "water-outline",
  animals: "paw-outline",
  garbage: "trash-outline",
  other: "alert-circle-outline",
};

export const CATEGORY_LABELS: Record<IncidentCategory, string> = {
  road: "Дорога",
  utilities: "Коммунальные",
  tree: "Деревья",
  fire: "Пожар",
  crime: "Правопорядок",
  flood: "Затопление",
  animals: "Животные",
  garbage: "Мусор",
  other: "Другое",
};

export function CategoryIcon({ category, size = 22, color = "#1C4ED8", background }: CategoryIconProps) {
  if (background) {
    return (
      <View style={[styles.wrap, { backgroundColor: background, width: size + 18, height: size + 18, borderRadius: (size + 18) / 2 }]}>
        <Ionicons name={CATEGORY_ICONS[category]} size={size} color={color} />
      </View>
    );
  }
  return <Ionicons name={CATEGORY_ICONS[category]} size={size} color={color} />;
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
});
