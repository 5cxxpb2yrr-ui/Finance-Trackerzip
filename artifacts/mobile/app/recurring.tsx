import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  RecurringFrequency,
  RecurringTransaction,
  TransactionType,
  useApp,
} from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const FREQUENCIES: { value: RecurringFrequency; label: string; sublabel: string }[] = [
  { value: "daily", label: "Daily", sublabel: "Every day" },
  { value: "weekly", label: "Weekly", sublabel: "Every 7 days" },
  { value: "bi-weekly", label: "Bi-Weekly", sublabel: "Every 14 days" },
  { value: "monthly", label: "Monthly", sublabel: "Every month" },
  { value: "yearly", label: "Yearly", sublabel: "Every year" },
];

function formatFrequency(f: RecurringFrequency): string {
  return FREQUENCIES.find((x) => x.value === f)?.label ?? f;
}

function formatNextDue(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff <= 0) return "Due today";
  if (diff === 1) return "Due tomorrow";
  if (diff <= 7) return `Due in ${diff} days`;
  return `Due ${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
}

function RecurringCard({ item }: { item: RecurringTransaction }) {
  const colors = useColors();
  const { getCategoryById, getAccountById, deleteRecurring, toggleRecurring, formatAmount } = useApp();
  const cat = getCategoryById(item.categoryId);
  const acc = getAccountById(item.accountId);
  const isIncome = item.type === "income";
  const isTransfer = item.type === "transfer";

  const amtColor = isTransfer ? colors.transfer : isIncome ? colors.income : colors.expense;

  const nextDueStr = formatNextDue(item.nextDue);
  const isDueSoon = new Date(item.nextDue) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

  const s = StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: item.active ? colors.border : colors.border,
      opacity: item.active ? 1 : 0.6,
    },
    topRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
    iconCircle: {
      width: 42,
      height: 42,
      borderRadius: 21,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    name: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.foreground, flex: 1 },
    amount: { fontFamily: "Inter_700Bold", fontSize: 17 },
    metaRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
    badge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
      backgroundColor: colors.muted,
    },
    badgeText: { fontFamily: "Inter_500Medium", fontSize: 12, color: colors.mutedForeground },
    dueBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
    },
    dueBadgeText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
    accountText: { fontFamily: "Inter_400Regular", fontSize: 12, color: colors.mutedForeground },
    bottomRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 10,
    },
    activeRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    activeLabel: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground },
    deleteBtn: { padding: 4 },
  });

  return (
    <View style={s.card}>
      <View style={s.topRow}>
        <View style={[s.iconCircle, { backgroundColor: (cat?.color ?? "#888") + "22" }]}>
          <Feather name={(cat?.icon as any) ?? "repeat"} size={18} color={cat?.color ?? "#888"} />
        </View>
        <Text style={s.name} numberOfLines={1}>{item.description}</Text>
        <Text style={[s.amount, { color: amtColor }]}>
          {isIncome ? "+" : isTransfer ? "" : "−"}{formatAmount(item.amount)}
        </Text>
      </View>

      <View style={s.metaRow}>
        <View style={s.badge}>
          <Text style={s.badgeText}>{formatFrequency(item.frequency)}</Text>
        </View>
        <View style={[s.dueBadge, { backgroundColor: isDueSoon && item.active ? colors.transfer + "22" : colors.muted }]}>
          <Text style={[s.dueBadgeText, { color: isDueSoon && item.active ? colors.transfer : colors.mutedForeground }]}>
            {nextDueStr}
          </Text>
        </View>
        {acc && <Text style={s.accountText}>{acc.name}</Text>}
      </View>

      <View style={s.bottomRow}>
        <View style={s.activeRow}>
          <Switch
            value={item.active}
            onValueChange={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              toggleRecurring(item.id);
            }}
            trackColor={{ false: colors.border, true: colors.primary + "66" }}
            thumbColor={item.active ? colors.primary : colors.mutedForeground}
          />
          <Text style={s.activeLabel}>{item.active ? "Active" : "Paused"}</Text>
        </View>
        <Pressable
          style={s.deleteBtn}
          onPress={() =>
            Alert.alert("Delete Recurring", `Remove "${item.description}"?`, [
              { text: "Cancel", style: "cancel" },
              {
                text: "Delete",
                style: "destructive",
                onPress: () => deleteRecurring(item.id),
              },
            ])
          }
        >
          <Feather name="trash-2" size={16} color={colors.mutedForeground} />
        </Pressable>
      </View>
    </View>
  );
}

export default function RecurringScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { accounts, categories, addRecurring, recurringTransactions } = useApp();
  const [showAdd, setShowAdd] = useState(false);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [categoryId, setCategoryId] = useState("other");
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [frequency, setFrequency] = useState<RecurringFrequency>("monthly");
  const [note, setNote] = useState("");

  const filteredCategories = categories.filter(
    (c) => c.type === type || c.type === "both"
  );

  const typeColors: Record<TransactionType, string> = {
    expense: colors.expense,
    income: colors.income,
    transfer: colors.transfer,
  };

  const handleSave = () => {
    const amt = parseFloat(amount);
    if (!description.trim()) {
      Alert.alert("Missing Description", "Please enter a description");
      return;
    }
    if (!amt || amt <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount");
      return;
    }
    if (!accountId) {
      Alert.alert("No Account", "Please add an account first");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addRecurring({
      description: description.trim(),
      amount: amt,
      type,
      categoryId,
      accountId,
      frequency,
      startDate: new Date().toISOString(),
      active: true,
      note: note.trim() || undefined,
    });
    setDescription("");
    setAmount("");
    setType("expense");
    setCategoryId("other");
    setFrequency("monthly");
    setNote("");
    setShowAdd(false);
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
      marginBottom: 6,
    },
    headerTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: colors.foreground },
    headerSub: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground, marginBottom: 16 },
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
    addSheet: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 18,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    addSheetTitle: { fontFamily: "Inter_700Bold", fontSize: 16, color: colors.foreground, marginBottom: 14 },
    typeRow: { flexDirection: "row", gap: 8, marginBottom: 4 },
    typeBtn: {
      flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: "center",
      backgroundColor: colors.muted, borderWidth: 2, borderColor: "transparent",
    },
    typeBtnActive: { backgroundColor: colors.card },
    typeBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: colors.mutedForeground },
    label: {
      fontFamily: "Inter_500Medium", fontSize: 12, color: colors.mutedForeground,
      marginBottom: 6, marginTop: 12, textTransform: "uppercase", letterSpacing: 0.4,
    },
    input: {
      backgroundColor: colors.muted, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
      fontFamily: "Inter_400Regular", fontSize: 15, color: colors.foreground,
    },
    freqRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    freqChip: {
      paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
      backgroundColor: colors.muted, borderWidth: 1.5, borderColor: "transparent",
    },
    freqChipActive: { borderColor: colors.primary, backgroundColor: colors.secondary },
    freqChipText: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground },
    freqChipTextActive: { color: colors.primary, fontFamily: "Inter_500Medium" },
    catRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    catChip: {
      flexDirection: "row", alignItems: "center", gap: 6,
      paddingHorizontal: 10, paddingVertical: 7, borderRadius: 20,
      backgroundColor: colors.muted, borderWidth: 1.5, borderColor: "transparent",
    },
    catChipActive: { borderColor: colors.primary, backgroundColor: colors.secondary },
    catChipText: { fontFamily: "Inter_400Regular", fontSize: 12, color: colors.mutedForeground },
    catChipTextActive: { color: colors.primary, fontFamily: "Inter_500Medium" },
    accRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    accChip: {
      flexDirection: "row", alignItems: "center", gap: 6,
      paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
      backgroundColor: colors.muted, borderWidth: 1.5, borderColor: "transparent",
    },
    accChipActive: { borderColor: colors.primary, backgroundColor: colors.secondary },
    accChipText: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground },
    accChipTextActive: { color: colors.primary, fontFamily: "Inter_500Medium" },
    btnRow: { flexDirection: "row", gap: 10, marginTop: 18 },
    cancelBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center", backgroundColor: colors.muted },
    saveBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center", backgroundColor: colors.primary },
    emptyCard: {
      backgroundColor: colors.card, borderRadius: 16, padding: 36, alignItems: "center",
      borderWidth: 1, borderColor: colors.border,
    },
    emptyText: {
      fontFamily: "Inter_400Regular", fontSize: 15, color: colors.mutedForeground,
      marginTop: 12, textAlign: "center", lineHeight: 22,
    },
    summaryCard: {
      backgroundColor: colors.hero, borderRadius: 14, padding: 16,
      flexDirection: "row", justifyContent: "space-around", marginBottom: 16,
    },
    sumItem: { alignItems: "center" },
    sumValue: { fontFamily: "Inter_700Bold", fontSize: 20, color: "#FFFFFF" },
    sumLabel: { fontFamily: "Inter_400Regular", fontSize: 11, color: "rgba(255,255,255,0.6)", marginTop: 2 },
  });

  const active = recurringTransactions.filter((r) => r.active);
  const monthlyTotal = active.reduce((s, r) => {
    let monthly = r.amount;
    if (r.frequency === "daily") monthly = r.amount * 30;
    else if (r.frequency === "weekly") monthly = r.amount * 4.33;
    else if (r.frequency === "bi-weekly") monthly = r.amount * 2.17;
    else if (r.frequency === "yearly") monthly = r.amount / 12;
    return s + (r.type === "income" ? monthly : r.type === "expense" ? -monthly : 0);
  }, 0);

  return (
    <View style={s.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {recurringTransactions.length > 0 && (
          <View style={s.summaryCard}>
            <View style={s.sumItem}>
              <Text style={s.sumValue}>{recurringTransactions.length}</Text>
              <Text style={s.sumLabel}>TOTAL</Text>
            </View>
            <View style={[{ width: 1, backgroundColor: "rgba(255,255,255,0.2)" }]} />
            <View style={s.sumItem}>
              <Text style={s.sumValue}>{active.length}</Text>
              <Text style={s.sumLabel}>ACTIVE</Text>
            </View>
            <View style={[{ width: 1, backgroundColor: "rgba(255,255,255,0.2)" }]} />
            <View style={s.sumItem}>
              <Text style={[s.sumValue, { color: monthlyTotal >= 0 ? "#6EE7B7" : "#FCA5A5" }]}>
                {monthlyTotal >= 0 ? "+" : "−"}${Math.abs(monthlyTotal).toFixed(0)}/mo
              </Text>
              <Text style={s.sumLabel}>NET/MONTH</Text>
            </View>
          </View>
        )}

        <View style={s.headerRow}>
          <View>
            <Text style={s.headerTitle}>
              {recurringTransactions.length} Recurring{recurringTransactions.length !== 1 ? "s" : ""}
            </Text>
          </View>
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
        <Text style={s.headerSub}>
          Auto-logged each time you open the app when they're due.
        </Text>

        {showAdd && (
          <View style={s.addSheet}>
            <Text style={s.addSheetTitle}>New Recurring Transaction</Text>

            {/* Type */}
            <View style={s.typeRow}>
              {(["expense", "income", "transfer"] as TransactionType[]).map((t) => (
                <Pressable
                  key={t}
                  style={[s.typeBtn, type === t && [s.typeBtnActive, { borderColor: typeColors[t] }]]}
                  onPress={() => { setType(t); setCategoryId("other"); }}
                >
                  <Text style={[s.typeBtnText, type === t && { color: typeColors[t] }]}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={s.label}>Description</Text>
            <TextInput style={s.input} value={description} onChangeText={setDescription}
              placeholder="e.g. Netflix, Rent, Salary" placeholderTextColor={colors.mutedForeground} autoFocus />

            <Text style={s.label}>Amount</Text>
            <TextInput style={s.input} value={amount} onChangeText={setAmount}
              placeholder="0.00" placeholderTextColor={colors.mutedForeground} keyboardType="decimal-pad" />

            <Text style={s.label}>Frequency</Text>
            <View style={s.freqRow}>
              {FREQUENCIES.map((f) => (
                <Pressable key={f.value}
                  style={[s.freqChip, frequency === f.value && s.freqChipActive]}
                  onPress={() => setFrequency(f.value)}>
                  <Text style={[s.freqChipText, frequency === f.value && s.freqChipTextActive]}>
                    {f.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={s.label}>Category</Text>
            <View style={s.catRow}>
              {filteredCategories.map((cat) => (
                <Pressable key={cat.id}
                  style={[s.catChip, categoryId === cat.id && [s.catChipActive, { borderColor: cat.color }]]}
                  onPress={() => setCategoryId(cat.id)}>
                  <Feather name={cat.icon as any} size={13}
                    color={categoryId === cat.id ? cat.color : colors.mutedForeground} />
                  <Text style={[s.catChipText, categoryId === cat.id && [s.catChipTextActive, { color: cat.color }]]}>
                    {cat.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={s.label}>Account</Text>
            <View style={s.accRow}>
              {accounts.map((acc) => (
                <Pressable key={acc.id}
                  style={[s.accChip, accountId === acc.id && [s.accChipActive, { borderColor: acc.color }]]}
                  onPress={() => setAccountId(acc.id)}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: acc.color }} />
                  <Text style={[s.accChipText, accountId === acc.id && [s.accChipTextActive, { color: acc.color }]]}>
                    {acc.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={s.label}>Note (optional)</Text>
            <TextInput style={s.input} value={note} onChangeText={setNote}
              placeholder="e.g. Auto-pay" placeholderTextColor={colors.mutedForeground} />

            <View style={s.btnRow}>
              <Pressable style={s.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.foreground }}>Cancel</Text>
              </Pressable>
              <Pressable style={s.saveBtn} onPress={handleSave}>
                <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 15, color: "#FFFFFF" }}>Save</Text>
              </Pressable>
            </View>
          </View>
        )}

        {recurringTransactions.length === 0 ? (
          <View style={s.emptyCard}>
            <Feather name="refresh-cw" size={40} color={colors.mutedForeground} />
            <Text style={s.emptyText}>
              No recurring transactions yet.{"\n"}Add bills, subscriptions, or income that repeat on a schedule.
            </Text>
          </View>
        ) : (
          [...recurringTransactions]
            .sort((a, b) => new Date(a.nextDue).getTime() - new Date(b.nextDue).getTime())
            .map((item) => <RecurringCard key={item.id} item={item} />)
        )}
      </ScrollView>
    </View>
  );
}
