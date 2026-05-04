import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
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

const CURRENCIES = [
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "EUR", symbol: "€", label: "Euro" },
  { code: "GBP", symbol: "£", label: "British Pound" },
  { code: "CAD", symbol: "C$", label: "Canadian Dollar" },
  { code: "AUD", symbol: "A$", label: "Australian Dollar" },
  { code: "JPY", symbol: "¥", label: "Japanese Yen" },
  { code: "INR", symbol: "₹", label: "Indian Rupee" },
  { code: "MXN", symbol: "$", label: "Mexican Peso" },
  { code: "BRL", symbol: "R$", label: "Brazilian Real" },
  { code: "CHF", symbol: "Fr", label: "Swiss Franc" },
];

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useApp();
  const [showCurrencies, setShowCurrencies] = useState(false);

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollContent: {
      padding: 20,
      paddingBottom: Platform.OS === "web" ? 34 + 16 : insets.bottom + 24,
    },
    sectionTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 12,
      color: colors.mutedForeground,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginBottom: 8,
      marginTop: 16,
    },
    settingRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 16,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    settingIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    settingLabel: { fontFamily: "Inter_500Medium", fontSize: 15, color: colors.foreground, flex: 1 },
    settingValue: {
      fontFamily: "Inter_500Medium",
      fontSize: 14,
      color: colors.primary,
      marginRight: 6,
    },
    currencyList: {
      backgroundColor: colors.card,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 8,
      overflow: "hidden",
    },
    currencyItem: {
      flexDirection: "row",
      alignItems: "center",
      padding: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    currencySymbol: {
      fontFamily: "Inter_700Bold",
      fontSize: 18,
      color: colors.foreground,
      width: 32,
    },
    currencyLabel: {
      fontFamily: "Inter_400Regular",
      fontSize: 14,
      color: colors.foreground,
      flex: 1,
    },
    currencyCode: {
      fontFamily: "Inter_500Medium",
      fontSize: 13,
      color: colors.mutedForeground,
      marginRight: 8,
    },
    aboutCard: {
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 20,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    appName: { fontFamily: "Inter_700Bold", fontSize: 20, color: colors.foreground, marginTop: 10 },
    appVersion: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground, marginTop: 4 },
    appDesc: {
      fontFamily: "Inter_400Regular",
      fontSize: 13,
      color: colors.mutedForeground,
      textAlign: "center",
      marginTop: 8,
      lineHeight: 20,
    },
  });

  const selectedCurrency = CURRENCIES.find((c) => c.code === settings.currency);

  return (
    <View style={s.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[s.sectionTitle, { marginTop: 0 }]}>Preferences</Text>

        <Pressable style={s.settingRow} onPress={() => setShowCurrencies(!showCurrencies)}>
          <View style={[s.settingIcon, { backgroundColor: colors.primary + "1A" }]}>
            <Feather name="dollar-sign" size={18} color={colors.primary} />
          </View>
          <Text style={s.settingLabel}>Currency</Text>
          <Text style={s.settingValue}>
            {selectedCurrency?.symbol} {selectedCurrency?.code}
          </Text>
          <Feather
            name={showCurrencies ? "chevron-up" : "chevron-down"}
            size={18}
            color={colors.mutedForeground}
          />
        </Pressable>

        {showCurrencies && (
          <View style={s.currencyList}>
            {CURRENCIES.map((c, i) => (
              <Pressable
                key={c.code}
                style={[
                  s.currencyItem,
                  i === CURRENCIES.length - 1 && { borderBottomWidth: 0 },
                ]}
                onPress={() => {
                  updateSettings({ currency: c.code, currencySymbol: c.symbol });
                  setShowCurrencies(false);
                }}
              >
                <Text style={s.currencySymbol}>{c.symbol}</Text>
                <Text style={s.currencyLabel}>{c.label}</Text>
                <Text style={s.currencyCode}>{c.code}</Text>
                {settings.currency === c.code && (
                  <Feather name="check" size={16} color={colors.primary} />
                )}
              </Pressable>
            ))}
          </View>
        )}

        <Text style={s.sectionTitle}>About</Text>
        <View style={s.aboutCard}>
          <View style={{
            width: 56, height: 56, borderRadius: 14,
            backgroundColor: colors.hero, alignItems: "center", justifyContent: "center",
          }}>
            <Feather name="shield" size={28} color="#FFFFFF" />
          </View>
          <Text style={s.appName}>My Financial Vault</Text>
          <Text style={s.appVersion}>Version 1.0.0</Text>
          <Text style={s.appDesc}>
            A personal financial tracking app for managing your money,{"\n"}
            budgets, goals, and debts — all stored locally on your device.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
