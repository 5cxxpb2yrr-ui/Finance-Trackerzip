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

import { Account, AccountType, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const ACCOUNT_COLORS = [
  "#1D4ED8","#059669","#DC2626","#D97706","#7C3AED","#0891B2","#DB2777","#64748B",
];

const ACCOUNT_TYPES: { value: AccountType; label: string }[] = [
  { value: "checking", label: "Checking" },
  { value: "savings", label: "Savings" },
  { value: "credit", label: "Credit Card" },
  { value: "investment", label: "Investment" },
  { value: "cash", label: "Cash" },
];

function typeIcon(type: AccountType): string {
  switch (type) {
    case "checking": return "credit-card";
    case "savings": return "dollar-sign";
    case "credit": return "alert-circle";
    case "investment": return "trending-up";
    case "cash": return "pocket";
  }
}

export default function AccountsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { accounts, addAccount, deleteAccount, netWorth, formatAmount } = useApp();
  const [showAdd, setShowAdd] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("checking");
  const [balance, setBalance] = useState("");
  const [selectedColor, setSelectedColor] = useState(ACCOUNT_COLORS[0]);

  const handleAdd = () => {
    if (!name.trim()) {
      Alert.alert("Missing Name", "Please enter an account name");
      return;
    }
    const bal = parseFloat(balance) || 0;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addAccount({
      name: name.trim(),
      type,
      balance: bal,
      color: selectedColor,
      icon: typeIcon(type),
    });
    setName("");
    setBalance("");
    setType("checking");
    setSelectedColor(ACCOUNT_COLORS[0]);
    setShowAdd(false);
  };

  const handleDelete = (acc: Account) => {
    Alert.alert("Delete Account", `Remove "${acc.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteAccount(acc.id),
      },
    ]);
  };

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollContent: {
      padding: 20,
      paddingBottom: Platform.OS === "web" ? 34 + 16 : insets.bottom + 24,
    },
    netWorthCard: {
      backgroundColor: colors.hero,
      borderRadius: 16,
      padding: 20,
      marginBottom: 18,
    },
    netWorthLabel: {
      fontFamily: "Inter_400Regular",
      fontSize: 12,
      color: "rgba(255,255,255,0.6)",
      marginBottom: 4,
    },
    netWorthAmount: {
      fontFamily: "Inter_700Bold",
      fontSize: 32,
      color: "#FFFFFF",
    },
    sectionRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
    },
    sectionTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 16,
      color: colors.foreground,
    },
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
    accCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 16,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    accIconCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
    },
    accName: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.foreground },
    accType: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground, marginTop: 2 },
    accBalance: { fontFamily: "Inter_700Bold", fontSize: 18, color: colors.foreground },
    addSheet: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 18,
      marginTop: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    addSheetTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 16,
      color: colors.foreground,
      marginBottom: 14,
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
    typeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    typeChip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: colors.muted,
      borderWidth: 1,
      borderColor: "transparent",
    },
    typeChipActive: { borderColor: colors.primary, backgroundColor: colors.secondary },
    typeChipText: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground },
    typeChipTextActive: { color: colors.primary, fontFamily: "Inter_500Medium" },
    colorRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 4 },
    colorDot: { width: 28, height: 28, borderRadius: 14 },
    btnRow: { flexDirection: "row", gap: 10, marginTop: 18 },
    cancelBtn: {
      flex: 1,
      paddingVertical: 13,
      borderRadius: 12,
      alignItems: "center",
      backgroundColor: colors.muted,
    },
    saveBtn: {
      flex: 1,
      paddingVertical: 13,
      borderRadius: 12,
      alignItems: "center",
      backgroundColor: colors.primary,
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
        <View style={s.netWorthCard}>
          <Text style={s.netWorthLabel}>TOTAL NET WORTH</Text>
          <Text style={s.netWorthAmount}>{formatAmount(netWorth)}</Text>
        </View>

        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>Accounts ({accounts.length})</Text>
          <Pressable
            style={s.addBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setShowAdd(!showAdd);
            }}
          >
            <Feather name={showAdd ? "x" : "plus"} size={16} color="#FFFFFF" />
            <Text style={s.addBtnText}>{showAdd ? "Cancel" : "Add"}</Text>
          </Pressable>
        </View>

        {showAdd && (
          <View style={s.addSheet}>
            <Text style={s.addSheetTitle}>New Account</Text>
            <Text style={s.label}>Account Name</Text>
            <TextInput
              style={s.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Chase Checking"
              placeholderTextColor={colors.mutedForeground}
              autoFocus
            />
            <Text style={s.label}>Starting Balance</Text>
            <TextInput
              style={s.input}
              value={balance}
              onChangeText={setBalance}
              placeholder="0.00"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="decimal-pad"
            />
            <Text style={s.label}>Type</Text>
            <View style={s.typeRow}>
              {ACCOUNT_TYPES.map((t) => (
                <Pressable
                  key={t.value}
                  style={[s.typeChip, type === t.value && s.typeChipActive]}
                  onPress={() => setType(t.value)}
                >
                  <Text style={[s.typeChipText, type === t.value && s.typeChipTextActive]}>
                    {t.label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={s.label}>Color</Text>
            <View style={s.colorRow}>
              {ACCOUNT_COLORS.map((c) => (
                <Pressable key={c} onPress={() => setSelectedColor(c)}>
                  <View
                    style={[
                      s.colorDot,
                      { backgroundColor: c },
                      selectedColor === c && {
                        borderWidth: 3,
                        borderColor: colors.foreground,
                      },
                    ]}
                  />
                </Pressable>
              ))}
            </View>
            <View style={s.btnRow}>
              <Pressable style={s.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.foreground }}>
                  Cancel
                </Text>
              </Pressable>
              <Pressable style={s.saveBtn} onPress={handleAdd}>
                <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 15, color: "#FFFFFF" }}>
                  Add Account
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {accounts.map((acc) => (
          <View key={acc.id} style={s.accCard}>
            <View style={[s.accIconCircle, { backgroundColor: acc.color + "22" }]}>
              <Feather name={acc.icon as any} size={20} color={acc.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.accName}>{acc.name}</Text>
              <Text style={s.accType}>
                {ACCOUNT_TYPES.find((t) => t.value === acc.type)?.label ?? acc.type}
              </Text>
            </View>
            <Text
              style={[
                s.accBalance,
                {
                  color:
                    acc.type === "credit"
                      ? colors.expense
                      : colors.foreground,
                },
              ]}
            >
              {acc.type === "credit" ? "-" : ""}
              {formatAmount(acc.balance)}
            </Text>
            <Pressable style={{ marginLeft: 12 }} onPress={() => handleDelete(acc)}>
              <Feather name="trash-2" size={16} color={colors.mutedForeground} />
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
