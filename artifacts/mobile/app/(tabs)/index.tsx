import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

function formatDue(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff <= 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    netWorth,
    currentMonthIncome,
    currentMonthExpense,
    transactions,
    accounts,
    getCategoryById,
    getAccountById,
    getUpcomingRecurring,
    formatAmount,
  } = useApp();

  const now = new Date();
  const recentTransactions = transactions.slice(0, 6);
  const savings = currentMonthIncome - currentMonthExpense;
  const upcomingRecurring = getUpcomingRecurring(7);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollContent: {
      paddingTop: topPad + 16,
      paddingHorizontal: 20,
      paddingBottom: Platform.OS === "web" ? 84 + 34 + 16 : insets.bottom + 100,
    },
    hero: {
      backgroundColor: colors.hero,
      borderRadius: 20,
      padding: 24,
      marginBottom: 16,
    },
    heroLabel: {
      fontFamily: "Inter_400Regular",
      fontSize: 13,
      color: "rgba(255,255,255,0.65)",
      marginBottom: 4,
    },
    heroAmount: {
      fontFamily: "Inter_700Bold",
      fontSize: 40,
      color: "#FFFFFF",
      letterSpacing: -1,
    },
    heroSub: {
      fontFamily: "Inter_400Regular",
      fontSize: 13,
      color: "rgba(255,255,255,0.55)",
      marginTop: 4,
    },
    monthRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 16,
    },
    monthCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    monthCardLabel: {
      fontFamily: "Inter_400Regular",
      fontSize: 11,
      color: colors.mutedForeground,
      marginBottom: 5,
      textTransform: "uppercase",
      letterSpacing: 0.3,
    },
    monthCardAmount: {
      fontFamily: "Inter_700Bold",
      fontSize: 18,
    },
    sectionRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
    },
    sectionTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 16,
      color: colors.foreground,
    },
    seeAll: {
      fontFamily: "Inter_500Medium",
      fontSize: 13,
      color: colors.primary,
    },
    txnItem: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 14,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    txnIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    txnDesc: {
      fontFamily: "Inter_500Medium",
      fontSize: 14,
      color: colors.foreground,
    },
    txnMeta: {
      fontFamily: "Inter_400Regular",
      fontSize: 12,
      color: colors.mutedForeground,
      marginTop: 2,
    },
    txnAmount: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 15,
    },
    emptyText: {
      fontFamily: "Inter_400Regular",
      fontSize: 14,
      color: colors.mutedForeground,
      textAlign: "center",
      paddingVertical: 20,
    },
    accountPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: colors.card,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: colors.border,
      marginRight: 8,
    },
    accountDot: { width: 8, height: 8, borderRadius: 4 },
    accountName: { fontFamily: "Inter_500Medium", fontSize: 13, color: colors.foreground },
    accountBalance: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: colors.mutedForeground },
    upcomingCard: {
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 14,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    upcomingHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
    },
    upcomingTitle: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: colors.foreground },
    upcomingManage: { fontFamily: "Inter_500Medium", fontSize: 12, color: colors.primary },
    upcomingRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 6,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    upcomingDot: { width: 6, height: 6, borderRadius: 3, marginRight: 10 },
    upcomingDesc: { fontFamily: "Inter_500Medium", fontSize: 13, color: colors.foreground, flex: 1 },
    upcomingDue: { fontFamily: "Inter_400Regular", fontSize: 12, color: colors.mutedForeground, marginRight: 10 },
    upcomingAmt: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
    fab: {
      position: "absolute",
      right: 20,
      backgroundColor: colors.primary,
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.18,
      shadowRadius: 8,
      elevation: 6,
    },
  });

  return (
    <View style={s.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Net Worth Hero */}
        <View style={s.hero}>
          <Text style={s.heroLabel}>NET WORTH</Text>
          <Text style={s.heroAmount}>{formatAmount(netWorth)}</Text>
          <Text style={s.heroSub}>
            {MONTH_NAMES[now.getMonth()]} {now.getFullYear()}
          </Text>
        </View>

        {/* Monthly Summary */}
        <View style={s.monthRow}>
          <View style={s.monthCard}>
            <Text style={s.monthCardLabel}>INCOME</Text>
            <Text style={[s.monthCardAmount, { color: colors.income }]}>
              {formatAmount(currentMonthIncome)}
            </Text>
          </View>
          <View style={s.monthCard}>
            <Text style={s.monthCardLabel}>SPENT</Text>
            <Text style={[s.monthCardAmount, { color: colors.expense }]}>
              {formatAmount(currentMonthExpense)}
            </Text>
          </View>
          <View style={s.monthCard}>
            <Text style={s.monthCardLabel}>SAVED</Text>
            <Text
              style={[
                s.monthCardAmount,
                { color: savings >= 0 ? colors.income : colors.expense },
              ]}
            >
              {formatAmount(savings)}
            </Text>
          </View>
        </View>

        {/* Accounts */}
        {accounts.length > 0 && (
          <>
            <View style={s.sectionRow}>
              <Text style={s.sectionTitle}>Accounts</Text>
              <Pressable onPress={() => router.push("/accounts")}>
                <Text style={s.seeAll}>Manage</Text>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 20 }}
            >
              {accounts.map((acc) => (
                <View key={acc.id} style={s.accountPill}>
                  <View style={[s.accountDot, { backgroundColor: acc.color }]} />
                  <View>
                    <Text style={s.accountName}>{acc.name}</Text>
                    <Text style={s.accountBalance}>{formatAmount(acc.balance)}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </>
        )}

        {/* Upcoming Recurring */}
        {upcomingRecurring.length > 0 && (
          <>
            <View style={s.sectionRow}>
              <Text style={s.sectionTitle}>Upcoming</Text>
              <Pressable onPress={() => router.push("/recurring")}>
                <Text style={s.seeAll}>Manage</Text>
              </Pressable>
            </View>
            <View style={s.upcomingCard}>
              <View style={s.upcomingHeader}>
                <Text style={s.upcomingTitle}>Due in the next 7 days</Text>
                <Pressable onPress={() => router.push("/recurring")}>
                  <Text style={s.upcomingManage}>See all</Text>
                </Pressable>
              </View>
              {upcomingRecurring.slice(0, 4).map((r) => {
                const cat = getCategoryById(r.categoryId);
                const isIncome = r.type === "income";
                const amtColor = isIncome ? colors.income : colors.expense;
                return (
                  <View key={r.id} style={s.upcomingRow}>
                    <View style={[s.upcomingDot, { backgroundColor: cat?.color ?? colors.mutedForeground }]} />
                    <Text style={s.upcomingDesc} numberOfLines={1}>{r.description}</Text>
                    <Text style={s.upcomingDue}>{formatDue(r.nextDue)}</Text>
                    <Text style={[s.upcomingAmt, { color: amtColor }]}>
                      {isIncome ? "+" : "−"}{formatAmount(r.amount)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </>
        )}

        {/* Recent Transactions */}
        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>Recent</Text>
          <Pressable onPress={() => router.push("/(tabs)/ledger")}>
            <Text style={s.seeAll}>See all</Text>
          </Pressable>
        </View>

        {recentTransactions.length === 0 ? (
          <Text style={s.emptyText}>No transactions yet. Tap + to add one.</Text>
        ) : (
          recentTransactions.map((txn) => {
            const cat = getCategoryById(txn.categoryId);
            const acc = getAccountById(txn.accountId);
            const isIncome = txn.type === "income";
            const isTransfer = txn.type === "transfer";
            return (
              <View key={txn.id} style={s.txnItem}>
                <View style={[s.txnIcon, { backgroundColor: (cat?.color ?? "#888") + "22" }]}>
                  <Feather name={(cat?.icon as any) ?? "circle"} size={18} color={cat?.color ?? colors.mutedForeground} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.txnDesc} numberOfLines={1}>{txn.description}</Text>
                  <Text style={s.txnMeta}>
                    {cat?.name ?? "Other"} · {acc?.name ?? ""}
                    {txn.recurringId ? " · Recurring" : ""}
                  </Text>
                </View>
                <Text style={[s.txnAmount, {
                  color: isTransfer ? colors.transfer : isIncome ? colors.income : colors.expense,
                }]}>
                  {isIncome ? "+" : isTransfer ? "" : "−"}{formatAmount(txn.amount)}
                </Text>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* FAB */}
      <Pressable
        style={[s.fab, { bottom: (Platform.OS === "web" ? 84 + 34 : insets.bottom + 84) + 16 }]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push("/add-transaction");
        }}
      >
        <Feather name="plus" size={26} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}
