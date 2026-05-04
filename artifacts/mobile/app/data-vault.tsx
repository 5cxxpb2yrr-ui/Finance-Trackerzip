import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import * as Sharing from "expo-sharing";
import React, { useState } from "react";
import {
  Alert,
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

export default function DataVaultScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    transactions,
    accounts,
    budgets,
    goals,
    debts,
    categories,
    exportData,
    importData,
    clearAllData,
  } = useApp();

  const [status, setStatus] = useState<string | null>(null);

  const handleExportCopy = async () => {
    try {
      const json = exportData();
      await Clipboard.setStringAsync(json);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setStatus("Data copied to clipboard!");
      setTimeout(() => setStatus(null), 3000);
    } catch {
      Alert.alert("Error", "Could not copy data");
    }
  };

  const handleImport = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      if (!text || text.length < 10) {
        Alert.alert("Nothing Found", "Clipboard is empty or doesn't contain valid data");
        return;
      }
      Alert.alert(
        "Import Data",
        "This will replace your current data with clipboard contents. Continue?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Import",
            onPress: () => {
              const success = importData(text);
              if (success) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                setStatus("Data imported successfully!");
                setTimeout(() => setStatus(null), 3000);
              } else {
                Alert.alert("Import Failed", "The clipboard data is not valid Financial Vault data");
              }
            },
          },
        ]
      );
    } catch {
      Alert.alert("Error", "Could not read clipboard");
    }
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will permanently delete all your transactions, budgets, goals, and debts. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear Everything",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            clearAllData();
            setStatus("All data cleared.");
            setTimeout(() => setStatus(null), 3000);
          },
        },
      ]
    );
  };

  const stats = [
    { label: "Transactions", value: transactions.length, icon: "list" },
    { label: "Accounts", value: accounts.length, icon: "credit-card" },
    { label: "Budgets", value: budgets.length, icon: "target" },
    { label: "Goals", value: goals.length, icon: "flag" },
    { label: "Debts", value: debts.length, icon: "trending-down" },
    { label: "Categories", value: categories.length, icon: "tag" },
  ];

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollContent: {
      padding: 20,
      paddingBottom: Platform.OS === "web" ? 34 + 16 : insets.bottom + 24,
    },
    statsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
      marginBottom: 20,
    },
    statCard: {
      width: "30%",
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 14,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    statValue: { fontFamily: "Inter_700Bold", fontSize: 22, color: colors.foreground, marginTop: 6 },
    statLabel: { fontFamily: "Inter_400Regular", fontSize: 11, color: colors.mutedForeground, marginTop: 2 },
    sectionTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 14,
      color: colors.mutedForeground,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginBottom: 10,
    },
    actionCard: {
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 16,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
    },
    actionIconCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
    },
    actionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.foreground },
    actionDesc: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground, marginTop: 2 },
    statusBanner: {
      backgroundColor: colors.income + "22",
      borderRadius: 10,
      padding: 12,
      marginBottom: 14,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    statusText: { fontFamily: "Inter_500Medium", fontSize: 14, color: colors.income },
    dangerCard: {
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.expense + "44",
      flexDirection: "row",
      alignItems: "center",
    },
  });

  return (
    <View style={s.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {status && (
          <View style={s.statusBanner}>
            <Feather name="check-circle" size={18} color={colors.income} />
            <Text style={s.statusText}>{status}</Text>
          </View>
        )}

        <Text style={s.sectionTitle}>Your Data</Text>
        <View style={s.statsGrid}>
          {stats.map((stat) => (
            <View key={stat.label} style={s.statCard}>
              <Feather name={stat.icon as any} size={20} color={colors.primary} />
              <Text style={s.statValue}>{stat.value}</Text>
              <Text style={s.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <Text style={[s.sectionTitle, { marginTop: 8 }]}>Export</Text>

        <Pressable style={s.actionCard} onPress={handleExportCopy}>
          <View style={[s.actionIconCircle, { backgroundColor: colors.primary + "1A" }]}>
            <Feather name="copy" size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.actionTitle}>Copy to Clipboard</Text>
            <Text style={s.actionDesc}>Copy all your data as JSON for backup</Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </Pressable>

        <Text style={[s.sectionTitle, { marginTop: 16 }]}>Import</Text>

        <Pressable style={s.actionCard} onPress={handleImport}>
          <View style={[s.actionIconCircle, { backgroundColor: colors.income + "1A" }]}>
            <Feather name="upload" size={20} color={colors.income} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.actionTitle}>Import from Clipboard</Text>
            <Text style={s.actionDesc}>Paste previously exported data to restore</Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </Pressable>

        <Text style={[s.sectionTitle, { marginTop: 16 }]}>Danger Zone</Text>

        <Pressable style={s.dangerCard} onPress={handleClearData}>
          <View style={[s.actionIconCircle, { backgroundColor: colors.expense + "1A" }]}>
            <Feather name="trash-2" size={20} color={colors.expense} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.actionTitle, { color: colors.expense }]}>Clear All Data</Text>
            <Text style={s.actionDesc}>Permanently delete everything. Cannot be undone.</Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.expense} />
        </Pressable>
      </ScrollView>
    </View>
  );
}
