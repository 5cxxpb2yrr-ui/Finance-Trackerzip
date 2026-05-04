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

import { Budget, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function AddBudgetModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const colors = useColors();
  const { categories, addBudget } = useApp();
  const expenseCats = categories.filter(
    (c) => c.type === "expense" || c.type === "both"
  );
  const [categoryId, setCategoryId] = useState(expenseCats[0]?.id ?? "");
  const [limit, setLimit] = useState("");

  const handleSave = () => {
    const amt = parseFloat(limit);
    if (!amt || amt <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid budget limit");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addBudget({ categoryId, limit: amt, period: "monthly" });
    onClose();
  };

  const s = StyleSheet.create({
    overlay: {
      position: "absolute",
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: "rgba(0,0,0,0.45)",
      justifyContent: "flex-end",
    },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 24,
      paddingBottom: 40,
    },
    sheetTitle: {
      fontFamily: "Inter_700Bold",
      fontSize: 18,
      color: colors.foreground,
      marginBottom: 18,
    },
    label: {
      fontFamily: "Inter_500Medium",
      fontSize: 13,
      color: colors.mutedForeground,
      marginBottom: 6,
      marginTop: 12,
    },
    input: {
      backgroundColor: colors.muted,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontFamily: "Inter_400Regular",
      fontSize: 16,
      color: colors.foreground,
    },
    catRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    catChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.muted,
      borderWidth: 1,
      borderColor: "transparent",
    },
    catChipActive: { borderColor: colors.primary, backgroundColor: colors.secondary },
    catChipText: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground },
    catChipTextActive: { color: colors.primary },
    row: { flexDirection: "row", gap: 10, marginTop: 20 },
    cancelBtn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: "center",
      backgroundColor: colors.muted,
    },
    saveBtn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: "center",
      backgroundColor: colors.primary,
    },
    cancelText: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.foreground },
    saveText: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: "#FFFFFF" },
  });

  return (
    <View style={s.overlay}>
      <View style={s.sheet}>
        <Text style={s.sheetTitle}>New Budget</Text>
        <Text style={s.label}>MONTHLY LIMIT</Text>
        <TextInput
          style={s.input}
          value={limit}
          onChangeText={setLimit}
          placeholder="0.00"
          placeholderTextColor={colors.mutedForeground}
          keyboardType="decimal-pad"
          autoFocus
        />
        <Text style={s.label}>CATEGORY</Text>
        <View style={s.catRow}>
          {expenseCats.map((cat) => (
            <Pressable
              key={cat.id}
              style={[s.catChip, categoryId === cat.id && s.catChipActive]}
              onPress={() => setCategoryId(cat.id)}
            >
              <Feather name={cat.icon as any} size={13} color={cat.color} />
              <Text style={[s.catChipText, categoryId === cat.id && s.catChipTextActive]}>
                {cat.name}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={s.row}>
          <Pressable style={s.cancelBtn} onPress={onClose}>
            <Text style={s.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable style={s.saveBtn} onPress={handleSave}>
            <Text style={s.saveText}>Add Budget</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function BudgetCard({ budget }: { budget: Budget }) {
  const colors = useColors();
  const { getCategoryById, getBudgetSpent, deleteBudget, formatAmount } = useApp();
  const cat = getCategoryById(budget.categoryId);
  const spent = getBudgetSpent(budget);
  const pct = Math.min((spent / budget.limit) * 100, 100);
  const over = spent > budget.limit;
  const barColor = over ? colors.expense : pct > 75 ? colors.transfer : colors.income;

  const s = StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 16,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    row: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
    iconCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 10,
    },
    catName: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.foreground, flex: 1 },
    pctText: { fontFamily: "Inter_500Medium", fontSize: 13, color: colors.mutedForeground },
    barBg: { height: 6, backgroundColor: colors.muted, borderRadius: 3, overflow: "hidden" },
    barFill: { height: 6, borderRadius: 3 },
    amtRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
    spentText: { fontFamily: "Inter_500Medium", fontSize: 13, color: colors.mutedForeground },
    limitText: { fontFamily: "Inter_500Medium", fontSize: 13, color: colors.mutedForeground },
  });

  return (
    <View style={s.card}>
      <View style={s.row}>
        <View style={[s.iconCircle, { backgroundColor: (cat?.color ?? "#888") + "22" }]}>
          <Feather name={(cat?.icon as any) ?? "circle"} size={18} color={cat?.color ?? "#888"} />
        </View>
        <Text style={s.catName}>{cat?.name ?? "Budget"}</Text>
        <Text style={s.pctText}>{over ? "Over!" : `${Math.round(pct)}%`}</Text>
        <Pressable style={{ marginLeft: 10 }} onPress={() => {
          Alert.alert("Delete Budget", "Remove this budget?", [
            { text: "Cancel", style: "cancel" },
            { text: "Delete", style: "destructive", onPress: () => deleteBudget(budget.id) },
          ]);
        }}>
          <Feather name="trash-2" size={15} color={colors.mutedForeground} />
        </Pressable>
      </View>
      <View style={s.barBg}>
        <View style={[s.barFill, { width: `${pct}%`, backgroundColor: barColor }]} />
      </View>
      <View style={s.amtRow}>
        <Text style={s.spentText}>Spent: {formatAmount(spent)}</Text>
        <Text style={s.limitText}>Limit: {formatAmount(budget.limit)}</Text>
      </View>
    </View>
  );
}

export default function BudgetsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { budgets } = useApp();
  const [showAdd, setShowAdd] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: topPad + 16,
      paddingHorizontal: 20,
      paddingBottom: 12,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-end",
    },
    title: { fontFamily: "Inter_700Bold", fontSize: 28, color: colors.foreground },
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
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: Platform.OS === "web" ? 84 + 34 + 16 : insets.bottom + 100,
    },
    emptyCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 32,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: 16,
    },
    emptyText: {
      fontFamily: "Inter_400Regular",
      fontSize: 15,
      color: colors.mutedForeground,
      marginTop: 12,
      textAlign: "center",
    },
  });

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.title}>Budgets</Text>
        <Pressable
          style={s.addBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowAdd(true);
          }}
        >
          <Feather name="plus" size={16} color="#FFFFFF" />
          <Text style={s.addBtnText}>Add</Text>
        </Pressable>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {budgets.length === 0 ? (
          <View style={s.emptyCard}>
            <Feather name="target" size={40} color={colors.mutedForeground} />
            <Text style={s.emptyText}>
              No budgets yet.{"\n"}Add one to track your spending limits.
            </Text>
          </View>
        ) : (
          budgets.map((b) => <BudgetCard key={b.id} budget={b} />)
        )}
      </ScrollView>

      {showAdd && <AddBudgetModal onClose={() => setShowAdd(false)} />}
    </View>
  );
}
