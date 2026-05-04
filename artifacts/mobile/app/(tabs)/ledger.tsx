import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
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

type Filter = "all" | "income" | "expense" | "transfer";

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function LedgerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { transactions, deleteTransaction, getCategoryById, getAccountById, formatAmount } =
    useApp();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const matchesFilter = filter === "all" || t.type === filter;
      const matchesSearch =
        !search ||
        t.description.toLowerCase().includes(search.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [transactions, filter, search]);

  const grouped = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach((t) => {
      const key = new Date(t.date).toDateString();
      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    });
    return Object.entries(groups).sort(
      ([a], [b]) => new Date(b).getTime() - new Date(a).getTime()
    );
  }, [filtered]);

  const handleDelete = (id: string) => {
    Alert.alert("Delete Transaction", "Remove this transaction?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          deleteTransaction(id);
        },
      },
    ]);
  };

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: topPad + 16,
      paddingHorizontal: 20,
      paddingBottom: 12,
      backgroundColor: colors.background,
    },
    title: {
      fontFamily: "Inter_700Bold",
      fontSize: 28,
      color: colors.foreground,
      marginBottom: 14,
    },
    searchBar: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      marginBottom: 12,
    },
    searchInput: {
      flex: 1,
      fontFamily: "Inter_400Regular",
      fontSize: 15,
      color: colors.foreground,
      paddingVertical: 11,
      marginLeft: 8,
    },
    filterRow: {
      flexDirection: "row",
      gap: 8,
    },
    filterBtn: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: colors.muted,
    },
    filterBtnActive: {
      backgroundColor: colors.primary,
    },
    filterBtnText: {
      fontFamily: "Inter_500Medium",
      fontSize: 13,
      color: colors.mutedForeground,
    },
    filterBtnTextActive: {
      color: "#FFFFFF",
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: Platform.OS === "web" ? 84 + 34 + 16 : insets.bottom + 100,
    },
    dateLabel: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 12,
      color: colors.mutedForeground,
      marginTop: 18,
      marginBottom: 8,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    txnItem: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 14,
      marginBottom: 6,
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
    txnRight: { alignItems: "flex-end" },
    txnAmount: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 15,
    },
    deleteBtn: {
      marginLeft: 10,
      padding: 4,
    },
    empty: {
      fontFamily: "Inter_400Regular",
      fontSize: 15,
      color: colors.mutedForeground,
      textAlign: "center",
      paddingTop: 60,
    },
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
      <View style={s.header}>
        <Text style={s.title}>Ledger</Text>
        <View style={s.searchBar}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={s.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search transactions..."
            placeholderTextColor={colors.mutedForeground}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={s.filterRow}
        >
          {(["all", "income", "expense", "transfer"] as Filter[]).map((f) => (
            <Pressable
              key={f}
              style={[s.filterBtn, filter === f && s.filterBtnActive]}
              onPress={() => setFilter(f)}
            >
              <Text
                style={[
                  s.filterBtnText,
                  filter === f && s.filterBtnTextActive,
                ]}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {grouped.length === 0 ? (
          <Text style={s.empty}>No transactions found</Text>
        ) : (
          grouped.map(([dateKey, txns]) => (
            <View key={dateKey}>
              <Text style={s.dateLabel}>{formatDate(txns[0].date)}</Text>
              {txns.map((txn) => {
                const cat = getCategoryById(txn.categoryId);
                const acc = getAccountById(txn.accountId);
                const isIncome = txn.type === "income";
                const isTransfer = txn.type === "transfer";
                return (
                  <View key={txn.id} style={s.txnItem}>
                    <View
                      style={[
                        s.txnIcon,
                        { backgroundColor: (cat?.color ?? "#888") + "22" },
                      ]}
                    >
                      <Feather
                        name={(cat?.icon as any) ?? "circle"}
                        size={18}
                        color={cat?.color ?? colors.mutedForeground}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.txnDesc} numberOfLines={1}>
                        {txn.description}
                      </Text>
                      <Text style={s.txnMeta}>
                        {cat?.name ?? "Other"} · {acc?.name ?? "—"}
                      </Text>
                    </View>
                    <View style={s.txnRight}>
                      <Text
                        style={[
                          s.txnAmount,
                          {
                            color: isTransfer
                              ? colors.transfer
                              : isIncome
                              ? colors.income
                              : colors.expense,
                          },
                        ]}
                      >
                        {isIncome ? "+" : isTransfer ? "" : "−"}
                        {formatAmount(txn.amount)}
                      </Text>
                    </View>
                    <Pressable
                      style={s.deleteBtn}
                      onPress={() => handleDelete(txn.id)}
                    >
                      <Feather
                        name="trash-2"
                        size={15}
                        color={colors.mutedForeground}
                      />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          ))
        )}
      </ScrollView>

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
