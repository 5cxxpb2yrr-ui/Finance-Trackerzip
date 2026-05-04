import { Feather } from "@expo/vector-icons";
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

const MENU_ITEMS = [
  {
    label: "Accounts",
    icon: "credit-card",
    route: "/accounts",
    description: "Manage your accounts",
    color: "#1D4ED8",
  },
  {
    label: "Goals",
    icon: "target",
    route: "/goals",
    description: "Track savings goals",
    color: "#059669",
  },
  {
    label: "Debt Snowball",
    icon: "trending-down",
    route: "/debt",
    description: "Pay off your debts",
    color: "#DC2626",
  },
  {
    label: "Categories",
    icon: "tag",
    route: "/categories",
    description: "Manage spending categories",
    color: "#7C3AED",
  },
  {
    label: "Data Vault",
    icon: "database",
    route: "/data-vault",
    description: "Export & import your data",
    color: "#0891B2",
  },
  {
    label: "Settings",
    icon: "settings",
    route: "/settings",
    description: "App preferences",
    color: "#64748B",
  },
] as const;

export default function MoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { netWorth, accounts, transactions, formatAmount } = useApp();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: topPad + 16,
      paddingHorizontal: 20,
      paddingBottom: 16,
    },
    title: {
      fontFamily: "Inter_700Bold",
      fontSize: 28,
      color: colors.foreground,
      marginBottom: 14,
    },
    statsRow: { flexDirection: "row", gap: 10, marginBottom: 4 },
    statCard: {
      flex: 1,
      backgroundColor: colors.hero,
      borderRadius: 14,
      padding: 14,
    },
    statLabel: {
      fontFamily: "Inter_400Regular",
      fontSize: 11,
      color: "rgba(255,255,255,0.6)",
      marginBottom: 4,
    },
    statValue: {
      fontFamily: "Inter_700Bold",
      fontSize: 18,
      color: "#FFFFFF",
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: Platform.OS === "web" ? 84 + 34 + 16 : insets.bottom + 100,
    },
    sectionTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 12,
      color: colors.mutedForeground,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginBottom: 10,
      marginTop: 4,
    },
    menuItem: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 16,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    iconCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
    },
    menuLabel: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 15,
      color: colors.foreground,
    },
    menuDesc: {
      fontFamily: "Inter_400Regular",
      fontSize: 13,
      color: colors.mutedForeground,
      marginTop: 2,
    },
    chevron: { marginLeft: "auto" },
  });

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.title}>More</Text>
        <View style={s.statsRow}>
          <View style={s.statCard}>
            <Text style={s.statLabel}>NET WORTH</Text>
            <Text style={s.statValue}>{formatAmount(netWorth)}</Text>
          </View>
          <View style={[s.statCard, { backgroundColor: "#064E3B" }]}>
            <Text style={s.statLabel}>ACCOUNTS</Text>
            <Text style={s.statValue}>{accounts.length}</Text>
          </View>
          <View style={[s.statCard, { backgroundColor: "#1E1B4B" }]}>
            <Text style={s.statLabel}>TRANSACTIONS</Text>
            <Text style={s.statValue}>{transactions.length}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={s.sectionTitle}>Manage</Text>
        {MENU_ITEMS.map((item) => (
          <Pressable
            key={item.route}
            style={s.menuItem}
            onPress={() => router.push(item.route as any)}
          >
            <View style={[s.iconCircle, { backgroundColor: item.color + "1A" }]}>
              <Feather name={item.icon as any} size={20} color={item.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.menuLabel}>{item.label}</Text>
              <Text style={s.menuDesc}>{item.description}</Text>
            </View>
            <Feather
              name="chevron-right"
              size={18}
              color={colors.mutedForeground}
              style={s.chevron}
            />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
