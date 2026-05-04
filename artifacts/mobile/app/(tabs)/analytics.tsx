import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const MONTH_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function AnalyticsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { transactions, categories, getCategoryById, formatAmount } = useApp();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const now = new Date();

  // Last 6 months data
  const monthlyData = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.getMonth();
      const y = d.getFullYear();
      const monthTxns = transactions.filter((t) => {
        const td = new Date(t.date);
        return td.getMonth() === m && td.getFullYear() === y;
      });
      const income = monthTxns
        .filter((t) => t.type === "income")
        .reduce((s, t) => s + t.amount, 0);
      const expense = monthTxns
        .filter((t) => t.type === "expense")
        .reduce((s, t) => s + t.amount, 0);
      months.push({ label: MONTH_SHORT[m], income, expense });
    }
    return months;
  }, [transactions]);

  const maxVal = useMemo(
    () => Math.max(...monthlyData.flatMap((m) => [m.income, m.expense]), 1),
    [monthlyData]
  );

  // Category spending breakdown this month
  const categoryBreakdown = useMemo(() => {
    const m = now.getMonth();
    const y = now.getFullYear();
    const expenseTxns = transactions.filter((t) => {
      const d = new Date(t.date);
      return t.type === "expense" && d.getMonth() === m && d.getFullYear() === y;
    });
    const totalExpense = expenseTxns.reduce((s, t) => s + t.amount, 0);
    const byCat: Record<string, number> = {};
    expenseTxns.forEach((t) => {
      byCat[t.categoryId] = (byCat[t.categoryId] ?? 0) + t.amount;
    });
    return Object.entries(byCat)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 6)
      .map(([catId, amt]) => ({
        cat: getCategoryById(catId),
        amount: amt,
        pct: totalExpense > 0 ? (amt / totalExpense) * 100 : 0,
      }));
  }, [transactions, getCategoryById]);

  const thisMonth = monthlyData[monthlyData.length - 1];

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: topPad + 16,
      paddingHorizontal: 20,
      paddingBottom: 12,
    },
    title: { fontFamily: "Inter_700Bold", fontSize: 28, color: colors.foreground },
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: Platform.OS === "web" ? 84 + 34 + 16 : insets.bottom + 100,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 18,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 14,
      color: colors.mutedForeground,
      marginBottom: 14,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    summaryRow: { flexDirection: "row", justifyContent: "space-around" },
    summaryItem: { alignItems: "center" },
    summaryLabel: { fontFamily: "Inter_400Regular", fontSize: 12, color: colors.mutedForeground, marginBottom: 4 },
    summaryAmount: { fontFamily: "Inter_700Bold", fontSize: 22 },
    chartRow: {
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
      height: 120,
      gap: 4,
    },
    barGroup: { flex: 1, alignItems: "center', justifyContent: 'flex-end", gap: 2 },
    barLabel: { fontFamily: "Inter_400Regular", fontSize: 10, color: colors.mutedForeground, marginTop: 4 },
    legendRow: { flexDirection: "row", gap: 16, marginTop: 12 },
    legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
    legendDot: { width: 8, height: 8, borderRadius: 4 },
    legendText: { fontFamily: "Inter_400Regular", fontSize: 12, color: colors.mutedForeground },
    catRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
    catIcon: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 10,
    },
    catName: { fontFamily: "Inter_500Medium", fontSize: 14, color: colors.foreground, flex: 1 },
    catPct: { fontFamily: "Inter_500Medium", fontSize: 13, color: colors.mutedForeground },
    catAmount: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: colors.foreground, marginLeft: 8 },
    barBg: { height: 4, backgroundColor: colors.muted, borderRadius: 2, flex: 1, overflow: "hidden" },
    barFill: { height: 4, borderRadius: 2 },
  });

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.title}>Analytics</Text>
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* This Month Summary */}
        <View style={s.card}>
          <Text style={s.cardTitle}>This Month</Text>
          <View style={s.summaryRow}>
            <View style={s.summaryItem}>
              <Text style={s.summaryLabel}>Income</Text>
              <Text style={[s.summaryAmount, { color: colors.income }]}>
                {formatAmount(thisMonth?.income ?? 0)}
              </Text>
            </View>
            <View style={{ width: 1, backgroundColor: colors.border }} />
            <View style={s.summaryItem}>
              <Text style={s.summaryLabel}>Expenses</Text>
              <Text style={[s.summaryAmount, { color: colors.expense }]}>
                {formatAmount(thisMonth?.expense ?? 0)}
              </Text>
            </View>
            <View style={{ width: 1, backgroundColor: colors.border }} />
            <View style={s.summaryItem}>
              <Text style={s.summaryLabel}>Net</Text>
              <Text
                style={[
                  s.summaryAmount,
                  {
                    color:
                      (thisMonth?.income ?? 0) >= (thisMonth?.expense ?? 0)
                        ? colors.income
                        : colors.expense,
                  },
                ]}
              >
                {formatAmount(
                  (thisMonth?.income ?? 0) - (thisMonth?.expense ?? 0)
                )}
              </Text>
            </View>
          </View>
        </View>

        {/* 6-Month Trend */}
        <View style={s.card}>
          <Text style={s.cardTitle}>6-Month Trend</Text>
          <View style={[s.chartRow, { alignItems: "flex-end", height: 120 }]}>
            {monthlyData.map((m, i) => (
              <View
                key={i}
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "flex-end",
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 2, height: 100 }}>
                  <View
                    style={{
                      width: 10,
                      height: Math.max((m.income / maxVal) * 100, 2),
                      backgroundColor: colors.income,
                      borderRadius: 3,
                    }}
                  />
                  <View
                    style={{
                      width: 10,
                      height: Math.max((m.expense / maxVal) * 100, 2),
                      backgroundColor: colors.expense,
                      borderRadius: 3,
                    }}
                  />
                </View>
                <Text style={s.barLabel}>{m.label}</Text>
              </View>
            ))}
          </View>
          <View style={s.legendRow}>
            <View style={s.legendItem}>
              <View style={[s.legendDot, { backgroundColor: colors.income }]} />
              <Text style={s.legendText}>Income</Text>
            </View>
            <View style={s.legendItem}>
              <View style={[s.legendDot, { backgroundColor: colors.expense }]} />
              <Text style={s.legendText}>Expenses</Text>
            </View>
          </View>
        </View>

        {/* Category Breakdown */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Top Spending Categories</Text>
          {categoryBreakdown.length === 0 ? (
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 14,
                color: colors.mutedForeground,
                textAlign: "center",
                paddingVertical: 16,
              }}
            >
              No expenses this month
            </Text>
          ) : (
            categoryBreakdown.map(({ cat, amount, pct }, i) => (
              <View key={i} style={s.catRow}>
                <View
                  style={[
                    s.catIcon,
                    { backgroundColor: (cat?.color ?? "#888") + "22" },
                  ]}
                >
                  <Feather
                    name={(cat?.icon as any) ?? "circle"}
                    size={15}
                    color={cat?.color ?? "#888"}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
                    <Text style={s.catName}>{cat?.name ?? "Other"}</Text>
                    <Text style={s.catPct}>{Math.round(pct)}%</Text>
                    <Text style={s.catAmount}>{formatAmount(amount)}</Text>
                  </View>
                  <View style={s.barBg}>
                    <View
                      style={[
                        s.barFill,
                        {
                          width: `${pct}%`,
                          backgroundColor: cat?.color ?? colors.primary,
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}
