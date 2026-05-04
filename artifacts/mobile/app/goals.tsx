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

import { Goal, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const GOAL_COLORS = [
  "#1D4ED8","#059669","#DC2626","#D97706","#7C3AED","#0891B2","#DB2777","#64748B",
];

const GOAL_ICONS = [
  "home","car","briefcase","book","heart","star","coffee","umbrella","globe","gift",
];

export default function GoalsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { goals, addGoal, updateGoal, deleteGoal, formatAmount } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [contributeId, setContributeId] = useState<string | null>(null);
  const [contribution, setContribution] = useState("");

  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [current, setCurrent] = useState("");
  const [selectedColor, setSelectedColor] = useState(GOAL_COLORS[0]);
  const [selectedIcon, setSelectedIcon] = useState(GOAL_ICONS[0]);

  const handleAdd = () => {
    if (!name.trim()) {
      Alert.alert("Missing Name", "Please enter a goal name");
      return;
    }
    const t = parseFloat(target);
    if (!t || t <= 0) {
      Alert.alert("Invalid Target", "Please enter a valid target amount");
      return;
    }
    const c = parseFloat(current) || 0;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addGoal({
      name: name.trim(),
      target: t,
      current: c,
      color: selectedColor,
      icon: selectedIcon,
    });
    setName("");
    setTarget("");
    setCurrent("");
    setSelectedColor(GOAL_COLORS[0]);
    setSelectedIcon(GOAL_ICONS[0]);
    setShowAdd(false);
  };

  const handleContribute = (goal: Goal) => {
    const amt = parseFloat(contribution);
    if (!amt || amt <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid contribution");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateGoal(goal.id, { current: Math.min(goal.current + amt, goal.target) });
    setContributeId(null);
    setContribution("");
  };

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollContent: {
      padding: 20,
      paddingBottom: Platform.OS === "web" ? 34 + 16 : insets.bottom + 24,
    },
    headerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
    },
    headerTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: colors.foreground },
    addBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.primary,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
    },
    addBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: "#FFFFFF" },
    goalCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 18,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    goalHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
    goalIconCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    goalName: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: colors.foreground, flex: 1 },
    goalPct: { fontFamily: "Inter_700Bold", fontSize: 16 },
    barBg: { height: 8, backgroundColor: colors.muted, borderRadius: 4, overflow: "hidden", marginBottom: 10 },
    barFill: { height: 8, borderRadius: 4 },
    amtRow: { flexDirection: "row", justifyContent: "space-between" },
    amtText: { fontFamily: "Inter_500Medium", fontSize: 13, color: colors.mutedForeground },
    actionRow: { flexDirection: "row", gap: 8, marginTop: 12 },
    contributeBtn: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 10,
      alignItems: "center",
      backgroundColor: colors.secondary,
    },
    contributeBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: colors.primary },
    deleteBtn: {
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 10,
      alignItems: "center",
      backgroundColor: colors.muted,
    },
    contributeInput: {
      backgroundColor: colors.muted,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontFamily: "Inter_400Regular",
      fontSize: 15,
      color: colors.foreground,
      flex: 1,
    },
    addSheet: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 18,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    label: {
      fontFamily: "Inter_500Medium",
      fontSize: 12,
      color: colors.mutedForeground,
      marginBottom: 6,
      marginTop: 10,
      textTransform: "uppercase",
    },
    input: {
      backgroundColor: colors.muted,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontFamily: "Inter_400Regular",
      fontSize: 15,
      color: colors.foreground,
    },
    colorRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    colorDot: { width: 28, height: 28, borderRadius: 14 },
    iconRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    iconBtn: {
      width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center",
      backgroundColor: colors.muted,
    },
    iconBtnActive: { backgroundColor: selectedColor + "33" },
    btnRow: { flexDirection: "row", gap: 10, marginTop: 16 },
    cancelBtn: {
      flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center", backgroundColor: colors.muted,
    },
    saveBtn: {
      flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center", backgroundColor: colors.primary,
    },
    emptyCard: {
      backgroundColor: colors.card, borderRadius: 16, padding: 32, alignItems: "center",
      borderWidth: 1, borderColor: colors.border,
    },
    emptyText: {
      fontFamily: "Inter_400Regular", fontSize: 15, color: colors.mutedForeground,
      marginTop: 12, textAlign: "center",
    },
  });

  return (
    <View style={s.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={s.headerRow}>
          <Text style={s.headerTitle}>Goals ({goals.length})</Text>
          <Pressable style={s.addBtn} onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowAdd(!showAdd);
          }}>
            <Feather name={showAdd ? "x" : "plus"} size={16} color="#FFFFFF" />
            <Text style={s.addBtnText}>{showAdd ? "Cancel" : "Add Goal"}</Text>
          </Pressable>
        </View>

        {showAdd && (
          <View style={s.addSheet}>
            <Text style={[s.label, { marginTop: 0 }]}>Goal Name</Text>
            <TextInput style={s.input} value={name} onChangeText={setName}
              placeholder="e.g. Emergency Fund" placeholderTextColor={colors.mutedForeground} autoFocus />
            <Text style={s.label}>Target Amount</Text>
            <TextInput style={s.input} value={target} onChangeText={setTarget}
              placeholder="0.00" placeholderTextColor={colors.mutedForeground} keyboardType="decimal-pad" />
            <Text style={s.label}>Current Savings</Text>
            <TextInput style={s.input} value={current} onChangeText={setCurrent}
              placeholder="0.00" placeholderTextColor={colors.mutedForeground} keyboardType="decimal-pad" />
            <Text style={s.label}>Color</Text>
            <View style={s.colorRow}>
              {GOAL_COLORS.map((c) => (
                <Pressable key={c} onPress={() => setSelectedColor(c)}>
                  <View style={[s.colorDot, { backgroundColor: c },
                    selectedColor === c && { borderWidth: 3, borderColor: colors.foreground }]} />
                </Pressable>
              ))}
            </View>
            <Text style={s.label}>Icon</Text>
            <View style={s.iconRow}>
              {GOAL_ICONS.map((ic) => (
                <Pressable key={ic} style={[s.iconBtn, selectedIcon === ic && s.iconBtnActive]}
                  onPress={() => setSelectedIcon(ic)}>
                  <Feather name={ic as any} size={18} color={selectedIcon === ic ? selectedColor : colors.mutedForeground} />
                </Pressable>
              ))}
            </View>
            <View style={s.btnRow}>
              <Pressable style={s.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.foreground }}>Cancel</Text>
              </Pressable>
              <Pressable style={s.saveBtn} onPress={handleAdd}>
                <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 15, color: "#FFFFFF" }}>Add Goal</Text>
              </Pressable>
            </View>
          </View>
        )}

        {goals.length === 0 ? (
          <View style={s.emptyCard}>
            <Feather name="target" size={40} color={colors.mutedForeground} />
            <Text style={s.emptyText}>No goals yet.{"\n"}Set a savings goal to get started.</Text>
          </View>
        ) : (
          goals.map((goal) => {
            const pct = Math.min((goal.current / goal.target) * 100, 100);
            const done = goal.current >= goal.target;
            return (
              <View key={goal.id} style={s.goalCard}>
                <View style={s.goalHeader}>
                  <View style={[s.goalIconCircle, { backgroundColor: goal.color + "22" }]}>
                    <Feather name={goal.icon as any} size={20} color={goal.color} />
                  </View>
                  <Text style={s.goalName}>{goal.name}</Text>
                  <Text style={[s.goalPct, { color: done ? colors.income : goal.color }]}>
                    {done ? "Done!" : `${Math.round(pct)}%`}
                  </Text>
                </View>
                <View style={s.barBg}>
                  <View style={[s.barFill, { width: `${pct}%`, backgroundColor: goal.color }]} />
                </View>
                <View style={s.amtRow}>
                  <Text style={s.amtText}>Saved: {formatAmount(goal.current)}</Text>
                  <Text style={s.amtText}>Target: {formatAmount(goal.target)}</Text>
                </View>
                {contributeId === goal.id ? (
                  <View style={[s.actionRow, { marginTop: 12 }]}>
                    <TextInput
                      style={s.contributeInput}
                      value={contribution}
                      onChangeText={setContribution}
                      placeholder="Amount to add..."
                      placeholderTextColor={colors.mutedForeground}
                      keyboardType="decimal-pad"
                      autoFocus
                    />
                    <Pressable style={[s.contributeBtn, { paddingHorizontal: 14 }]}
                      onPress={() => handleContribute(goal)}>
                      <Text style={s.contributeBtnText}>Add</Text>
                    </Pressable>
                    <Pressable style={s.deleteBtn} onPress={() => setContributeId(null)}>
                      <Feather name="x" size={18} color={colors.mutedForeground} />
                    </Pressable>
                  </View>
                ) : (
                  <View style={s.actionRow}>
                    {!done && (
                      <Pressable style={s.contributeBtn} onPress={() => {
                        setContributeId(goal.id);
                        setContribution("");
                      }}>
                        <Text style={s.contributeBtnText}>Add Funds</Text>
                      </Pressable>
                    )}
                    <Pressable style={s.deleteBtn} onPress={() => {
                      Alert.alert("Delete Goal", `Remove "${goal.name}"?`, [
                        { text: "Cancel", style: "cancel" },
                        { text: "Delete", style: "destructive", onPress: () => deleteGoal(goal.id) },
                      ]);
                    }}>
                      <Feather name="trash-2" size={18} color={colors.mutedForeground} />
                    </Pressable>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}
