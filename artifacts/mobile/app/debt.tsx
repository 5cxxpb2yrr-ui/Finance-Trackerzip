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

import { Debt, DebtType, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const DEBT_TYPES: { value: DebtType; label: string; icon: string }[] = [
  { value: "credit_card", label: "Credit Card", icon: "credit-card" },
  { value: "loan", label: "Loan", icon: "dollar-sign" },
  { value: "mortgage", label: "Mortgage", icon: "home" },
  { value: "other", label: "Other", icon: "more-horizontal" },
];

function PaymentModal({
  debt,
  onClose,
}: {
  debt: Debt;
  onClose: () => void;
}) {
  const colors = useColors();
  const { updateDebt, deleteDebt, formatAmount } = useApp();
  const [amount, setAmount] = useState(debt.minPayment.toString());

  const handlePay = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid payment amount");
      return;
    }
    const newBalance = Math.max(debt.balance - amt, 0);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (newBalance === 0) {
      Alert.alert("Debt Paid Off!", `Congratulations! "${debt.name}" is fully paid off.`, [
        { text: "Remove", onPress: () => { deleteDebt(debt.id); onClose(); } },
        { text: "Keep", onPress: () => { updateDebt(debt.id, { balance: 0 }); onClose(); } },
      ]);
    } else {
      updateDebt(debt.id, { balance: newBalance });
      onClose();
    }
  };

  const s = StyleSheet.create({
    overlay: {
      position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end",
    },
    sheet: {
      backgroundColor: colors.card, borderTopLeftRadius: 20, borderTopRightRadius: 20,
      padding: 24, paddingBottom: 40,
    },
    title: { fontFamily: "Inter_700Bold", fontSize: 18, color: colors.foreground, marginBottom: 4 },
    sub: { fontFamily: "Inter_400Regular", fontSize: 14, color: colors.mutedForeground, marginBottom: 18 },
    label: { fontFamily: "Inter_500Medium", fontSize: 12, color: colors.mutedForeground, marginBottom: 6, textTransform: "uppercase" },
    input: {
      backgroundColor: colors.muted, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
      fontFamily: "Inter_400Regular", fontSize: 18, color: colors.foreground,
    },
    btnRow: { flexDirection: "row", gap: 10, marginTop: 18 },
    cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: "center", backgroundColor: colors.muted },
    payBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: "center", backgroundColor: colors.income },
  });

  return (
    <View style={s.overlay}>
      <View style={s.sheet}>
        <Text style={s.title}>Make Payment</Text>
        <Text style={s.sub}>{debt.name} — Balance: {formatAmount(debt.balance)}</Text>
        <Text style={s.label}>Payment Amount</Text>
        <TextInput
          style={s.input}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          autoFocus
          placeholder="0.00"
          placeholderTextColor={colors.mutedForeground}
        />
        <View style={s.btnRow}>
          <Pressable style={s.cancelBtn} onPress={onClose}>
            <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.foreground }}>Cancel</Text>
          </Pressable>
          <Pressable style={s.payBtn} onPress={handlePay}>
            <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 15, color: "#FFFFFF" }}>Pay</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export default function DebtScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { debts, addDebt, deleteDebt, formatAmount } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [payingDebt, setPayingDebt] = useState<Debt | null>(null);

  const [name, setName] = useState("");
  const [balance, setBalance] = useState("");
  const [rate, setRate] = useState("");
  const [minPayment, setMinPayment] = useState("");
  const [type, setType] = useState<DebtType>("credit_card");

  const totalDebt = debts.reduce((s, d) => s + d.balance, 0);
  const sortedDebts = [...debts].sort((a, b) => a.balance - b.balance);

  const handleAdd = () => {
    if (!name.trim() || !balance) {
      Alert.alert("Missing Fields", "Please enter name and balance");
      return;
    }
    const bal = parseFloat(balance);
    if (isNaN(bal) || bal <= 0) {
      Alert.alert("Invalid Balance", "Please enter a valid balance");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addDebt({
      name: name.trim(),
      balance: bal,
      rate: parseFloat(rate) || 0,
      minPayment: parseFloat(minPayment) || 0,
      type,
    });
    setName(""); setBalance(""); setRate(""); setMinPayment(""); setType("credit_card");
    setShowAdd(false);
  };

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollContent: {
      padding: 20,
      paddingBottom: Platform.OS === "web" ? 34 + 16 : insets.bottom + 24,
    },
    totalCard: {
      backgroundColor: "#7F1D1D",
      borderRadius: 16, padding: 20, marginBottom: 16,
    },
    totalLabel: { fontFamily: "Inter_400Regular", fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 4 },
    totalAmount: { fontFamily: "Inter_700Bold", fontSize: 32, color: "#FFFFFF" },
    totalSub: { fontFamily: "Inter_400Regular", fontSize: 13, color: "rgba(255,255,255,0.5)", marginTop: 4 },
    sectionRow: {
      flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12,
    },
    sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: colors.foreground },
    addBtn: {
      flexDirection: "row", alignItems: "center", gap: 6,
      backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    },
    addBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: "#FFFFFF" },
    snowballNote: {
      fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground,
      backgroundColor: colors.card, borderRadius: 10, padding: 12, marginBottom: 12,
      borderWidth: 1, borderColor: colors.border,
    },
    debtCard: {
      backgroundColor: colors.card, borderRadius: 14, padding: 16, marginBottom: 10,
      borderWidth: 1, borderColor: colors.border,
    },
    debtHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
    debtIconCircle: {
      width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center",
      marginRight: 12, backgroundColor: colors.expense + "22",
    },
    debtName: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.foreground, flex: 1 },
    debtBalance: { fontFamily: "Inter_700Bold", fontSize: 18, color: colors.expense },
    statsRow: { flexDirection: "row", gap: 16, marginBottom: 12 },
    statItem: { flex: 1 },
    statLabel: { fontFamily: "Inter_400Regular", fontSize: 12, color: colors.mutedForeground, marginBottom: 2 },
    statValue: { fontFamily: "Inter_500Medium", fontSize: 14, color: colors.foreground },
    actionRow: { flexDirection: "row", gap: 8 },
    payBtn: {
      flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center",
      backgroundColor: colors.income + "22",
    },
    payBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: colors.income },
    deleteBtn: {
      paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10,
      alignItems: "center", backgroundColor: colors.muted,
    },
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
    typeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    typeChip: {
      paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
      backgroundColor: colors.muted, borderWidth: 1, borderColor: "transparent",
    },
    typeChipActive: { borderColor: colors.primary, backgroundColor: colors.secondary },
    typeChipText: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground },
    typeChipTextActive: { color: colors.primary, fontFamily: "Inter_500Medium" },
    btnRow: { flexDirection: "row", gap: 10, marginTop: 16 },
    cancelBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center", backgroundColor: colors.muted },
    saveBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center", backgroundColor: colors.primary },
    emptyCard: {
      backgroundColor: colors.card, borderRadius: 16, padding: 32, alignItems: "center",
      borderWidth: 1, borderColor: colors.border,
    },
    emptyText: { fontFamily: "Inter_400Regular", fontSize: 15, color: colors.mutedForeground, marginTop: 12, textAlign: "center" },
    snowballBadge: {
      backgroundColor: colors.primary + "22", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, marginRight: 8,
    },
    snowballBadgeText: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: colors.primary },
  });

  return (
    <View style={s.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={s.totalCard}>
          <Text style={s.totalLabel}>TOTAL DEBT</Text>
          <Text style={s.totalAmount}>{formatAmount(totalDebt)}</Text>
          <Text style={s.totalSub}>{debts.length} active debt{debts.length !== 1 ? "s" : ""}</Text>
        </View>

        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>Debt Snowball</Text>
          <Pressable style={s.addBtn} onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowAdd(!showAdd);
          }}>
            <Feather name={showAdd ? "x" : "plus"} size={16} color="#FFFFFF" />
            <Text style={s.addBtnText}>{showAdd ? "Cancel" : "Add Debt"}</Text>
          </Pressable>
        </View>

        {debts.length > 0 && (
          <Text style={s.snowballNote}>
            Debts ordered smallest-to-largest. Focus on the first one — every dollar above the minimum payment accelerates your payoff.
          </Text>
        )}

        {showAdd && (
          <View style={s.addSheet}>
            <Text style={[s.label, { marginTop: 0 }]}>Debt Name</Text>
            <TextInput style={s.input} value={name} onChangeText={setName}
              placeholder="e.g. Visa Card" placeholderTextColor={colors.mutedForeground} autoFocus />
            <Text style={s.label}>Current Balance</Text>
            <TextInput style={s.input} value={balance} onChangeText={setBalance}
              placeholder="0.00" placeholderTextColor={colors.mutedForeground} keyboardType="decimal-pad" />
            <Text style={s.label}>Interest Rate (%)</Text>
            <TextInput style={s.input} value={rate} onChangeText={setRate}
              placeholder="e.g. 19.99" placeholderTextColor={colors.mutedForeground} keyboardType="decimal-pad" />
            <Text style={s.label}>Minimum Payment</Text>
            <TextInput style={s.input} value={minPayment} onChangeText={setMinPayment}
              placeholder="0.00" placeholderTextColor={colors.mutedForeground} keyboardType="decimal-pad" />
            <Text style={s.label}>Type</Text>
            <View style={s.typeRow}>
              {DEBT_TYPES.map((t) => (
                <Pressable key={t.value} style={[s.typeChip, type === t.value && s.typeChipActive]}
                  onPress={() => setType(t.value)}>
                  <Text style={[s.typeChipText, type === t.value && s.typeChipTextActive]}>{t.label}</Text>
                </Pressable>
              ))}
            </View>
            <View style={s.btnRow}>
              <Pressable style={s.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.foreground }}>Cancel</Text>
              </Pressable>
              <Pressable style={s.saveBtn} onPress={handleAdd}>
                <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 15, color: "#FFFFFF" }}>Add Debt</Text>
              </Pressable>
            </View>
          </View>
        )}

        {sortedDebts.length === 0 ? (
          <View style={s.emptyCard}>
            <Feather name="check-circle" size={40} color={colors.income} />
            <Text style={s.emptyText}>No debts tracked.{"\n"}Add a debt to start the snowball!</Text>
          </View>
        ) : (
          sortedDebts.map((debt, i) => {
            const dtInfo = DEBT_TYPES.find((t) => t.value === debt.type);
            return (
              <View key={debt.id} style={s.debtCard}>
                <View style={s.debtHeader}>
                  {i === 0 && (
                    <View style={s.snowballBadge}>
                      <Text style={s.snowballBadgeText}>FOCUS</Text>
                    </View>
                  )}
                  <View style={s.debtIconCircle}>
                    <Feather name={(dtInfo?.icon as any) ?? "dollar-sign"} size={18} color={colors.expense} />
                  </View>
                  <Text style={s.debtName}>{debt.name}</Text>
                  <Text style={s.debtBalance}>{formatAmount(debt.balance)}</Text>
                </View>
                <View style={s.statsRow}>
                  <View style={s.statItem}>
                    <Text style={s.statLabel}>Interest Rate</Text>
                    <Text style={s.statValue}>{debt.rate}%</Text>
                  </View>
                  <View style={s.statItem}>
                    <Text style={s.statLabel}>Min. Payment</Text>
                    <Text style={s.statValue}>{formatAmount(debt.minPayment)}</Text>
                  </View>
                  <View style={s.statItem}>
                    <Text style={s.statLabel}>Type</Text>
                    <Text style={s.statValue}>{dtInfo?.label ?? "Other"}</Text>
                  </View>
                </View>
                <View style={s.actionRow}>
                  <Pressable style={s.payBtn} onPress={() => setPayingDebt(debt)}>
                    <Text style={s.payBtnText}>Make Payment</Text>
                  </Pressable>
                  <Pressable style={s.deleteBtn} onPress={() => {
                    Alert.alert("Delete Debt", `Remove "${debt.name}"?`, [
                      { text: "Cancel", style: "cancel" },
                      { text: "Delete", style: "destructive", onPress: () => deleteDebt(debt.id) },
                    ]);
                  }}>
                    <Feather name="trash-2" size={18} color={colors.mutedForeground} />
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
      {payingDebt && <PaymentModal debt={payingDebt} onClose={() => setPayingDebt(null)} />}
    </View>
  );
}
