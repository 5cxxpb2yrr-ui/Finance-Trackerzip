import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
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

import { TransactionType, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function AddTransactionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { accounts, categories, addTransaction, settings } = useApp();

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [categoryId, setCategoryId] = useState("other");
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [note, setNote] = useState("");

  const filteredCategories = categories.filter(
    (c) => c.type === type || c.type === "both"
  );

  const handleSave = () => {
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt) || amt <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount greater than 0");
      return;
    }
    if (!description.trim()) {
      Alert.alert("Missing Description", "Please enter a description");
      return;
    }
    if (!accountId) {
      Alert.alert("No Account", "Please add an account first in the Accounts section");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addTransaction({
      amount: amt,
      description: description.trim(),
      categoryId,
      type,
      accountId,
      date: new Date().toISOString(),
      note: note.trim() || undefined,
    });
    router.back();
  };

  const typeColors: Record<TransactionType, string> = {
    expense: colors.expense,
    income: colors.income,
    transfer: colors.transfer,
  };

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollContent: {
      padding: 20,
      paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 24,
    },
    typeRow: { flexDirection: "row", gap: 8, marginBottom: 20 },
    typeBtn: {
      flex: 1, paddingVertical: 12, borderRadius: 12,
      alignItems: "center", backgroundColor: colors.muted,
      borderWidth: 2, borderColor: "transparent",
    },
    typeBtnActive: { backgroundColor: colors.card },
    typeBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: colors.mutedForeground },
    label: {
      fontFamily: "Inter_500Medium", fontSize: 12, color: colors.mutedForeground,
      marginBottom: 8, marginTop: 16, textTransform: "uppercase", letterSpacing: 0.5,
    },
    amountContainer: {
      flexDirection: "row", alignItems: "center",
      backgroundColor: colors.card, borderRadius: 14,
      borderWidth: 1.5, borderColor: colors.border, paddingHorizontal: 18,
    },
    currencySymbol: {
      fontFamily: "Inter_600SemiBold", fontSize: 28, color: colors.mutedForeground, marginRight: 4,
    },
    amountInput: {
      flex: 1, fontFamily: "Inter_700Bold", fontSize: 36,
      color: colors.foreground, paddingVertical: 16,
    },
    input: {
      backgroundColor: colors.card, borderRadius: 12, borderWidth: 1.5,
      borderColor: colors.border, paddingHorizontal: 16, paddingVertical: 13,
      fontFamily: "Inter_400Regular", fontSize: 16, color: colors.foreground,
    },
    categoriesRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    categoryChip: {
      flexDirection: "row", alignItems: "center", gap: 6,
      paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20,
      backgroundColor: colors.muted, borderWidth: 1.5, borderColor: "transparent",
    },
    categoryChipActive: { backgroundColor: colors.card },
    categoryChipText: {
      fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground,
    },
    categoryChipTextActive: { fontFamily: "Inter_500Medium" },
    accountsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    accountChip: {
      flexDirection: "row", alignItems: "center", gap: 8,
      paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20,
      backgroundColor: colors.muted, borderWidth: 1.5, borderColor: "transparent",
    },
    accountChipActive: { backgroundColor: colors.card },
    saveBtn: {
      marginTop: 28, borderRadius: 14, paddingVertical: 17,
      alignItems: "center", backgroundColor: colors.primary,
    },
    saveBtnText: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#FFFFFF" },
    noAccountText: {
      fontFamily: "Inter_400Regular", fontSize: 14, color: colors.mutedForeground,
      textAlign: "center", paddingVertical: 8,
    },
  });

  return (
    <View style={s.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Type Selector */}
        <View style={s.typeRow}>
          {(["expense", "income", "transfer"] as TransactionType[]).map((t) => (
            <Pressable
              key={t}
              style={[
                s.typeBtn,
                type === t && [s.typeBtnActive, { borderColor: typeColors[t] }],
              ]}
              onPress={() => {
                setType(t);
                setCategoryId("other");
              }}
            >
              <Text
                style={[
                  s.typeBtnText,
                  type === t && { color: typeColors[t] },
                ]}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Amount */}
        <Text style={s.label}>Amount</Text>
        <View style={[s.amountContainer, { borderColor: type === "expense" ? colors.expense + "66" : type === "income" ? colors.income + "66" : colors.transfer + "66" }]}>
          <Text style={s.currencySymbol}>{settings.currencySymbol}</Text>
          <TextInput
            style={s.amountInput}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="decimal-pad"
            autoFocus
          />
        </View>

        {/* Description */}
        <Text style={s.label}>Description</Text>
        <TextInput
          style={s.input}
          value={description}
          onChangeText={setDescription}
          placeholder="What was this for?"
          placeholderTextColor={colors.mutedForeground}
          returnKeyType="done"
        />

        {/* Category */}
        <Text style={s.label}>Category</Text>
        <View style={s.categoriesRow}>
          {filteredCategories.map((cat) => (
            <Pressable
              key={cat.id}
              style={[
                s.categoryChip,
                categoryId === cat.id && [
                  s.categoryChipActive,
                  { borderColor: cat.color },
                ],
              ]}
              onPress={() => setCategoryId(cat.id)}
            >
              <Feather
                name={cat.icon as any}
                size={14}
                color={categoryId === cat.id ? cat.color : colors.mutedForeground}
              />
              <Text
                style={[
                  s.categoryChipText,
                  categoryId === cat.id && [
                    s.categoryChipTextActive,
                    { color: cat.color },
                  ],
                ]}
              >
                {cat.name}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Account */}
        <Text style={s.label}>Account</Text>
        {accounts.length === 0 ? (
          <Text style={s.noAccountText}>
            No accounts yet. Add one in the Accounts section first.
          </Text>
        ) : (
          <View style={s.accountsRow}>
            {accounts.map((acc) => (
              <Pressable
                key={acc.id}
                style={[
                  s.accountChip,
                  accountId === acc.id && [
                    s.accountChipActive,
                    { borderColor: acc.color },
                  ],
                ]}
                onPress={() => setAccountId(acc.id)}
              >
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: acc.color,
                  }}
                />
                <Text
                  style={[
                    s.categoryChipText,
                    accountId === acc.id && {
                      fontFamily: "Inter_500Medium",
                      color: acc.color,
                    },
                  ]}
                >
                  {acc.name}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Note */}
        <Text style={s.label}>Note (optional)</Text>
        <TextInput
          style={[s.input, { height: 80, textAlignVertical: "top", paddingTop: 14 }]}
          value={note}
          onChangeText={setNote}
          placeholder="Add a note..."
          placeholderTextColor={colors.mutedForeground}
          multiline
          returnKeyType="done"
        />

        <Pressable style={s.saveBtn} onPress={handleSave}>
          <Text style={s.saveBtnText}>Save Transaction</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
