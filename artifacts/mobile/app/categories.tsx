import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CATEGORY_COLORS = [
  "#F59E0B","#3B82F6","#8B5CF6","#EF4444","#EC4899","#10B981","#06B6D4",
  "#059669","#6366F1","#6B7280","#9CA3AF","#D97706","#1D4ED8","#DC2626",
];

const CATEGORY_ICONS = [
  "coffee","navigation","shopping-bag","zap","film","heart","book",
  "briefcase","trending-up","repeat","more-horizontal","home","car",
  "umbrella","gift","star","music","camera","phone","globe",
];

export default function CategoriesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { categories, addCategory, deleteCategory } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<"all" | "expense" | "income">("all");

  const [name, setName] = useState("");
  const [selectedColor, setSelectedColor] = useState(CATEGORY_COLORS[0]);
  const [selectedIcon, setSelectedIcon] = useState(CATEGORY_ICONS[0]);
  const [catType, setCatType] = useState<"expense" | "income" | "both">("expense");

  const handleAdd = () => {
    if (!name.trim()) {
      Alert.alert("Missing Name", "Please enter a category name");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addCategory({ name: name.trim(), color: selectedColor, icon: selectedIcon, type: catType });
    setName("");
    setSelectedColor(CATEGORY_COLORS[0]);
    setSelectedIcon(CATEGORY_ICONS[0]);
    setCatType("expense");
    setShowAdd(false);
  };

  const filtered = categories.filter((c) => {
    if (filter === "all") return true;
    return c.type === filter || c.type === "both";
  });

  const DEFAULT_IDS = new Set([
    "food","transport","shopping","bills","entertainment","health",
    "education","salary","investment_income","transfer","other",
  ]);

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollContent: {
      padding: 20,
      paddingBottom: Platform.OS === "web" ? 34 + 16 : insets.bottom + 24,
    },
    filterRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
    filterBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: colors.muted },
    filterBtnActive: { backgroundColor: colors.primary },
    filterBtnText: { fontFamily: "Inter_500Medium", fontSize: 13, color: colors.mutedForeground },
    filterBtnTextActive: { color: "#FFFFFF" },
    headerRow: {
      flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12,
    },
    sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: colors.foreground },
    addBtn: {
      flexDirection: "row", alignItems: "center", gap: 6,
      backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    },
    addBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: "#FFFFFF" },
    catItem: {
      flexDirection: "row", alignItems: "center",
      backgroundColor: colors.card, borderRadius: 12, padding: 14, marginBottom: 8,
      borderWidth: 1, borderColor: colors.border,
    },
    catIconCircle: {
      width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", marginRight: 12,
    },
    catName: { fontFamily: "Inter_500Medium", fontSize: 15, color: colors.foreground, flex: 1 },
    catTypeBadge: {
      paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, marginRight: 8,
    },
    catTypeBadgeText: { fontFamily: "Inter_500Medium", fontSize: 11 },
    addSheet: {
      backgroundColor: colors.card, borderRadius: 16, padding: 18, marginBottom: 14,
      borderWidth: 1, borderColor: colors.border,
    },
    label: {
      fontFamily: "Inter_500Medium", fontSize: 12, color: colors.mutedForeground,
      marginBottom: 6, marginTop: 10, textTransform: "uppercase",
    },
    input: {
      backgroundColor: colors.muted, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
      fontFamily: "Inter_400Regular", fontSize: 15, color: colors.foreground,
    },
    typeRow: { flexDirection: "row", gap: 8 },
    typeChip: {
      flex: 1, paddingVertical: 8, borderRadius: 20, alignItems: "center",
      backgroundColor: colors.muted, borderWidth: 1, borderColor: "transparent",
    },
    typeChipActive: { borderColor: colors.primary, backgroundColor: colors.secondary },
    typeChipText: { fontFamily: "Inter_500Medium", fontSize: 13, color: colors.mutedForeground },
    typeChipTextActive: { color: colors.primary },
    colorRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    colorDot: { width: 28, height: 28, borderRadius: 14 },
    iconRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    iconBtn: {
      width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center",
      backgroundColor: colors.muted,
    },
    btnRow: { flexDirection: "row", gap: 10, marginTop: 16 },
    cancelBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center", backgroundColor: colors.muted },
    saveBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center", backgroundColor: colors.primary },
  });

  const typeColor = (t: string) => {
    if (t === "income") return colors.income;
    if (t === "expense") return colors.expense;
    return colors.transfer;
  };

  return (
    <View style={s.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={s.filterRow}>
          {(["all", "expense", "income"] as const).map((f) => (
            <Pressable key={f} style={[s.filterBtn, filter === f && s.filterBtnActive]}
              onPress={() => setFilter(f)}>
              <Text style={[s.filterBtnText, filter === f && s.filterBtnTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={s.headerRow}>
          <Text style={s.sectionTitle}>{filtered.length} Categories</Text>
          <Pressable style={s.addBtn} onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowAdd(!showAdd);
          }}>
            <Feather name={showAdd ? "x" : "plus"} size={16} color="#FFFFFF" />
            <Text style={s.addBtnText}>{showAdd ? "Cancel" : "Add"}</Text>
          </Pressable>
        </View>

        {showAdd && (
          <View style={s.addSheet}>
            <Text style={[s.label, { marginTop: 0 }]}>Category Name</Text>
            <TextInput style={s.input} value={name} onChangeText={setName}
              placeholder="e.g. Groceries" placeholderTextColor={colors.mutedForeground} autoFocus />
            <Text style={s.label}>Type</Text>
            <View style={s.typeRow}>
              {(["expense", "income", "both"] as const).map((t) => (
                <Pressable key={t} style={[s.typeChip, catType === t && s.typeChipActive]}
                  onPress={() => setCatType(t)}>
                  <Text style={[s.typeChipText, catType === t && s.typeChipTextActive]}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={s.label}>Color</Text>
            <View style={s.colorRow}>
              {CATEGORY_COLORS.map((c) => (
                <Pressable key={c} onPress={() => setSelectedColor(c)}>
                  <View style={[s.colorDot, { backgroundColor: c },
                    selectedColor === c && { borderWidth: 3, borderColor: colors.foreground }]} />
                </Pressable>
              ))}
            </View>
            <Text style={s.label}>Icon</Text>
            <View style={s.iconRow}>
              {CATEGORY_ICONS.map((ic) => (
                <Pressable key={ic}
                  style={[s.iconBtn, selectedIcon === ic && { backgroundColor: selectedColor + "33" }]}
                  onPress={() => setSelectedIcon(ic)}>
                  <Feather name={ic as any} size={18}
                    color={selectedIcon === ic ? selectedColor : colors.mutedForeground} />
                </Pressable>
              ))}
            </View>
            <View style={s.btnRow}>
              <Pressable style={s.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.foreground }}>Cancel</Text>
              </Pressable>
              <Pressable style={s.saveBtn} onPress={handleAdd}>
                <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 15, color: "#FFFFFF" }}>Add Category</Text>
              </Pressable>
            </View>
          </View>
        )}

        {filtered.map((cat) => (
          <View key={cat.id} style={s.catItem}>
            <View style={[s.catIconCircle, { backgroundColor: cat.color + "22" }]}>
              <Feather name={cat.icon as any} size={18} color={cat.color} />
            </View>
            <Text style={s.catName}>{cat.name}</Text>
            <View style={[s.catTypeBadge, { backgroundColor: typeColor(cat.type) + "22" }]}>
              <Text style={[s.catTypeBadgeText, { color: typeColor(cat.type) }]}>
                {cat.type}
              </Text>
            </View>
            {!DEFAULT_IDS.has(cat.id) && (
              <Pressable onPress={() => {
                Alert.alert("Delete Category", `Remove "${cat.name}"?`, [
                  { text: "Cancel", style: "cancel" },
                  { text: "Delete", style: "destructive", onPress: () => deleteCategory(cat.id) },
                ]);
              }}>
                <Feather name="trash-2" size={15} color={colors.mutedForeground} />
              </Pressable>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
