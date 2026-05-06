import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Animated,
  FlatList,
  Modal,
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

// ─── Constants (from original HTML, unchanged) ───────────────────────────────

const ROTATION_223 = [
  true, true, false, false, true, true, true,
  false, false, true, true, false, false, false,
];
const ROTATION_ANCHOR = new Date(2026, 3, 6); // April 6, 2026

const HOLIDAYS = [
  "2026-01-01", "2026-01-19", "2026-05-25", "2026-07-04",
  "2026-09-07", "2026-11-26", "2026-12-25",
];

const BASE_RATE = 39.64;
const PRE_TAX  = 304.02;
const POST_TAX = 109.70;
const GTLI     = 7.96;

const BRACKETS_2026 = [
  { limit: 24350,   base: 0,        rate: 0.10 },
  { limit: 98950,   base: 2435.00,  rate: 0.12 },
  { limit: 211050,  base: 11387.00, rate: 0.22 },
  { limit: 402850,  base: 36049.00, rate: 0.24 },
  { limit: 511550,  base: 82081.00, rate: 0.32 },
  { limit: 767350,  base: 116865.00,rate: 0.35 },
  { limit: Infinity,base: 206395.00,rate: 0.37 },
];

// ─── Types ────────────────────────────────────────────────────────────────────

interface PayPeriod {
  start: Date;
  end: Date;
  payDateLabel: string;
  key: string;
}

interface DayEntry {
  iso: string;
  label: string;
  dateShort: string;
  isHoliday: boolean;
  isWorkDay: boolean;
  reg: string;
  ot: string;
  dt: string;
}

interface TimeOffEntry {
  id: number;
  type: "PTO" | "BANK";
  date: string;
  hours: number;
}

interface HourStore {
  [iso: string]: { reg: number; ot: number; dt: number };
}

// ─── Storage key ─────────────────────────────────────────────────────────────

const STORAGE_KEY = "@kia_payroll_v1";

// ─── Period generation (matches HTML exactly) ─────────────────────────────────

function generatePeriods(): PayPeriod[] {
  const baseStart = new Date(2026, 3, 6);
  const periods: PayPeriod[] = [];
  for (let i = -7; i < 19; i++) {
    const s = new Date(baseStart);
    s.setDate(s.getDate() + i * 14);
    const e = new Date(s);
    e.setDate(e.getDate() + 13);
    const p = new Date(e);
    p.setDate(p.getDate() + 9);
    const label = `${p.getMonth() + 1}-${p.getDate()}-26`;
    periods.push({
      start: new Date(s),
      end: new Date(e),
      payDateLabel: label,
      key: "kia_26_final_" + s.toISOString().split("T")[0],
    });
  }
  return periods;
}

const PAY_PERIODS = generatePeriods();
const DEFAULT_PERIOD_INDEX = 7;

// ─── Build day list for a period ─────────────────────────────────────────────

function buildDays(period: PayPeriod, stored: HourStore): DayEntry[] {
  const days: DayEntry[] = [];
  const d = new Date(period.start);
  while (d <= period.end) {
    const iso = d.toISOString().split("T")[0];
    const diff = Math.floor(
      (d.getTime() - ROTATION_ANCHOR.getTime()) / 86400000
    );
    const isWorkDay = ROTATION_223[((diff % 14) + 14) % 14];
    const dayName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()];
    const isSunWork = isWorkDay && dayName === "Sun";
    days.push({
      iso,
      label: dayName,
      dateShort: `${d.getMonth() + 1}/${d.getDate()}`,
      isHoliday: HOLIDAYS.includes(iso),
      isWorkDay,
      reg: String(stored[iso]?.reg ?? (isWorkDay && !isSunWork ? 12 : 0)),
      ot:  String(stored[iso]?.ot  ?? 0),
      dt:  String(stored[iso]?.dt  ?? (isSunWork ? 12 : 0)),
    });
    d.setDate(d.getDate() + 1);
  }
  return days;
}

// ─── Tax math (matches HTML exactly) ─────────────────────────────────────────

function computePay(days: DayEntry[], timeOffLog: TimeOffEntry[]) {
  let totalReg = 0, totalOT = 0, totalDT = 0, totalPTO = 0, totalHol = 0;
  days.forEach((d) => {
    const reg = parseFloat(d.reg) || 0;
    const ot  = parseFloat(d.ot)  || 0;
    const dt  = parseFloat(d.dt)  || 0;
    const isPTO  = timeOffLog.some((e) => e.date === d.iso && e.type === "PTO");
    if (isPTO) {
      totalPTO += 8;
    } else if (d.isHoliday) {
      totalHol += reg + ot + dt;
    } else {
      totalReg += reg;
      totalOT  += ot;
      totalDT  += dt;
    }
  });

  const earningRows = [
    { name: "Regular Pay",    hours: totalReg, total: totalReg * BASE_RATE },
    { name: "Holiday Pay",    hours: totalHol, total: totalHol * BASE_RATE },
    { name: "PTO Pay",        hours: totalPTO, total: totalPTO * BASE_RATE },
    { name: "OT @ 1.5x",     hours: totalOT,  total: totalOT  * BASE_RATE * 1.5 },
    { name: "DT @ 2.0x",     hours: totalDT,  total: totalDT  * BASE_RATE * 2.0 },
    { name: "GTLI (Benefit)", hours: 0,        total: GTLI },
  ];

  const gross = earningRows.reduce((a, b) => a + b.total, 0);
  const taxableIncome = Math.max(0, gross - PRE_TAX);
  const annualTaxable = taxableIncome * 26 - 30800;

  let fedAnnual = 0;
  for (let i = 0; i < BRACKETS_2026.length; i++) {
    const b = BRACKETS_2026[i];
    const prevLimit = i === 0 ? 0 : BRACKETS_2026[i - 1].limit;
    if (annualTaxable > prevLimit) {
      fedAnnual =
        b.base + (Math.min(annualTaxable, b.limit) - prevLimit) * b.rate;
    }
  }

  const fedWithholding = Math.max(0, fedAnnual - 4000) / 26;
  const gaWithholding  = (Math.max(0, taxableIncome * 26 - 18500) * 0.0539) / 26;
  const ss  = taxableIncome * 0.062;
  const med = taxableIncome * 0.0145;
  const taxesTotal = fedWithholding + gaWithholding + ss + med;
  const net = gross - PRE_TAX - taxesTotal - POST_TAX;

  return {
    gross, earningRows,
    preTax: PRE_TAX, postTax: POST_TAX, taxesTotal, net,
    taxes: { federal: fedWithholding, state: gaWithholding, ss, med },
    math: {
      annualAdjusted: taxableIncome * 26,
      fedTaxable: annualTaxable + 30800,
      fedBaseTaxAnnual: fedAnnual,
    },
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(n: number) {
  return (n || 0).toLocaleString("en-US", { style: "currency", currency: "USD" });
}

// ─── Dark theme ───────────────────────────────────────────────────────────────

const C = {
  bg:      "#0b0b0c",
  card:    "#1c1c1e",
  cyan:    "#00e9e9",
  border:  "#2c2c2e",
  dimText: "#777",
  mathBg:  "#141416",
  white:   "#ffffff",
};

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function PayrollScreen() {
  const insets = useSafeAreaInsets();
  const { addTransaction, accounts } = useApp();

  const [periodIdx, setPeriodIdx]     = useState(DEFAULT_PERIOD_INDEX);
  const [days, setDays]               = useState<DayEntry[]>([]);
  const [timeOffLog, setTimeOffLog]   = useState<TimeOffEntry[]>([]);
  const [hoursData, setHoursData]     = useState<Record<string, HourStore>>({});
  const [tab, setTab]                 = useState<"time" | "summary" | "details">("time");
  const [showMath, setShowMath]       = useState(false);
  const [showPicker, setShowPicker]   = useState(false);
  const [loaded, setLoaded]           = useState(false);

  const slideAnim = useRef(new Animated.Value(0)).current;

  // Load from AsyncStorage
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const saved = JSON.parse(raw);
          if (saved.timeOffLog) setTimeOffLog(saved.timeOffLog);
          if (saved.hoursData)  setHoursData(saved.hoursData);
        } catch { /* ignore */ }
      }
      setLoaded(true);
    });
  }, []);

  // Rebuild days when period or hoursData changes
  useEffect(() => {
    if (!loaded) return;
    const p = PAY_PERIODS[periodIdx];
    const stored = hoursData[p.key] ?? {};
    setDays(buildDays(p, stored));
  }, [periodIdx, hoursData, loaded]);

  // Tab slide animation
  useEffect(() => {
    const idx = tab === "time" ? 0 : tab === "summary" ? 1 : 2;
    Animated.spring(slideAnim, {
      toValue: idx,
      useNativeDriver: false,
      tension: 80,
      friction: 12,
    }).start();
  }, [tab]);

  const saveAll = useCallback(
    (newTimeOff: TimeOffEntry[], newHours: Record<string, HourStore>) => {
      AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ timeOffLog: newTimeOff, hoursData: newHours })
      );
    },
    []
  );

  const updateHour = useCallback(
    (iso: string, field: "reg" | "ot" | "dt", val: string) => {
      setDays((prev) =>
        prev.map((d) => (d.iso === iso ? { ...d, [field]: val } : d))
      );
      const p = PAY_PERIODS[periodIdx];
      setHoursData((prev) => {
        const periodData = { ...(prev[p.key] ?? {}) };
        periodData[iso] = {
          reg: field === "reg" ? parseFloat(val) || 0 : parseFloat(days.find(d=>d.iso===iso)?.reg??'0')||0,
          ot:  field === "ot"  ? parseFloat(val) || 0 : parseFloat(days.find(d=>d.iso===iso)?.ot??'0')||0,
          dt:  field === "dt"  ? parseFloat(val) || 0 : parseFloat(days.find(d=>d.iso===iso)?.dt??'0')||0,
        };
        const next = { ...prev, [p.key]: periodData };
        saveAll(timeOffLog, next);
        return next;
      });
    },
    [periodIdx, days, timeOffLog, saveAll]
  );

  const toggleTimeOff = useCallback(
    (type: "PTO" | "BANK", d: DayEntry) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setTimeOffLog((prev) => {
        const idx = prev.findIndex((e) => e.date === d.iso && e.type === type);
        const next =
          idx > -1
            ? prev.filter((_, i) => i !== idx)
            : [...prev, { id: Date.now(), type, date: d.iso, hours: 8 }];
        saveAll(next, hoursData);
        return next;
      });
    },
    [hoursData, saveAll]
  );

  const hasEntry = useCallback(
    (iso: string, type: "PTO" | "BANK") =>
      timeOffLog.some((e) => e.date === iso && e.type === type),
    [timeOffLog]
  );

  const pay = useMemo(() => computePay(days, timeOffLog), [days, timeOffLog]);

  const logToLedger = () => {
    if (pay.net <= 0) {
      Alert.alert("No Pay", "Net pay is zero or negative.");
      return;
    }
    const payrollAccount = accounts.find((a) =>
      a.type === "checking" || a.type === "savings"
    );
    if (!payrollAccount) {
      Alert.alert("No Account", "Add a checking or savings account first.");
      return;
    }
    Alert.alert(
      "Log to Ledger",
      `Add ${fmt(pay.net)} (net pay for ${PAY_PERIODS[periodIdx].payDateLabel}) as income?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Add",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            addTransaction({
              amount: pay.net,
              description: `Kia Payroll – ${PAY_PERIODS[periodIdx].payDateLabel}`,
              categoryId: "salary",
              type: "income",
              accountId: payrollAccount.id,
              date: new Date().toISOString(),
              note: `Gross ${fmt(pay.gross)} | Taxes ${fmt(pay.taxesTotal)}`,
            });
            Alert.alert("Added!", `${fmt(pay.net)} logged to your ledger.`);
          },
        },
      ]
    );
  };

  const s = StyleSheet.create({
    root: { flex: 1, backgroundColor: C.bg },
    hero: {
      alignItems: "center",
      paddingVertical: 20,
      paddingTop: (Platform.OS === "web" ? 67 : insets.top) + 8,
      backgroundColor: C.card,
    },
    heroSmall: {
      fontSize: 10, color: C.cyan, letterSpacing: 2, fontFamily: "Inter_700Bold",
      textTransform: "uppercase",
    },
    heroAmount: {
      fontSize: 42, fontFamily: "Inter_700Bold", color: C.white,
      letterSpacing: -1.5, marginTop: 2,
    },
    periodRow: {
      flexDirection: "row", alignItems: "center", paddingHorizontal: 16,
      paddingVertical: 10, backgroundColor: C.bg, gap: 10,
    },
    periodBtn: {
      width: 38, height: 38, borderRadius: 10,
      backgroundColor: C.card, borderWidth: 1, borderColor: C.border,
      alignItems: "center", justifyContent: "center",
    },
    periodSelector: {
      flex: 1, backgroundColor: C.card, borderRadius: 12,
      borderWidth: 1, borderColor: C.border,
      paddingVertical: 12, paddingHorizontal: 14, alignItems: "center",
    },
    periodLabel: {
      fontFamily: "Inter_700Bold", fontSize: 14, color: C.cyan, letterSpacing: 0.5,
    },
    tabBar: {
      flexDirection: "row", backgroundColor: "#000",
      borderBottomWidth: 1, borderBottomColor: C.border,
    },
    tabBtn: { flex: 1, paddingVertical: 16, alignItems: "center" },
    tabBtnText: {
      fontFamily: "Inter_700Bold", fontSize: 11,
      letterSpacing: 1.5, textTransform: "uppercase", color: C.dimText,
    },
    tabBtnTextActive: { color: C.cyan },
    tabIndicator: {
      position: "absolute", bottom: 0, height: 2,
      width: "33.333%", backgroundColor: C.cyan,
    },
    content: { flex: 1 },
    scroll: { flex: 1 },
    scrollContent: {
      padding: 16,
      paddingBottom: Platform.OS === "web" ? 60 : insets.bottom + 24,
    },
    card: {
      backgroundColor: C.card, borderRadius: 20, padding: 18,
      marginBottom: 16, borderWidth: 1, borderColor: C.border,
    },
    cardTitle: {
      fontSize: 11, textTransform: "uppercase", letterSpacing: 1.5,
      color: C.cyan, fontFamily: "Inter_700Bold", marginBottom: 14,
    },
    // Time card table
    tableHeader: {
      flexDirection: "row", paddingBottom: 8,
      borderBottomWidth: 1, borderBottomColor: C.border,
    },
    thDate: { width: 72, fontFamily: "Inter_700Bold", fontSize: 10, color: C.dimText, textTransform: "uppercase" },
    thCol: { flex: 1, textAlign: "center", fontFamily: "Inter_700Bold", fontSize: 10, color: C.dimText, textTransform: "uppercase" },
    dayRow: {
      flexDirection: "row", alignItems: "center",
      paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#252527",
    },
    dayLabel: { width: 72 },
    dayName: { fontFamily: "Inter_700Bold", fontSize: 13, color: C.white },
    dayDate: { fontSize: 11, color: C.dimText, fontFamily: "Inter_400Regular" },
    dayHolBadge: {
      fontSize: 9, color: C.cyan, fontFamily: "Inter_700Bold",
      backgroundColor: C.cyan + "22", paddingHorizontal: 4, paddingVertical: 1,
      borderRadius: 3, marginTop: 1, alignSelf: "flex-start",
    },
    numInput: {
      flex: 1, height: 34, backgroundColor: "#2c2c2e", borderRadius: 6,
      borderWidth: 1, borderColor: "#3a3a3c", color: C.white,
      textAlign: "center", fontFamily: "Inter_400Regular", fontSize: 13,
      marginHorizontal: 2,
    },
    checkCell: { flex: 1, alignItems: "center", justifyContent: "center" },
    checkBox: {
      width: 22, height: 22, borderRadius: 5,
      borderWidth: 2, borderColor: "#3a3a3c",
      alignItems: "center", justifyContent: "center",
    },
    checkBoxOn: { backgroundColor: C.cyan, borderColor: C.cyan },
    // Paycheck
    earningRow: {
      flexDirection: "row", paddingVertical: 9,
      borderBottomWidth: 1, borderBottomColor: "#252527",
    },
    earningName: { flex: 3, fontFamily: "Inter_400Regular", fontSize: 13, color: C.white },
    earningHours: { flex: 2, textAlign: "right", fontFamily: "Inter_400Regular", fontSize: 13, color: C.dimText },
    earningAmt: { flex: 2, textAlign: "right", fontFamily: "Inter_600SemiBold", fontSize: 13, color: C.white },
    totalRow: {
      flexDirection: "row", paddingTop: 12, marginTop: 4,
      borderTopWidth: 1, borderTopColor: "#444",
    },
    totalLabel: { flex: 4, fontFamily: "Inter_700Bold", fontSize: 13, color: C.white },
    totalAmt: { flex: 2, textAlign: "right", fontFamily: "Inter_700Bold", fontSize: 13, color: C.white },
    sectionTitle: {
      flexDirection: "row", justifyContent: "space-between", alignItems: "center",
      marginTop: 20, marginBottom: 12,
    },
    sectionTitleText: {
      fontSize: 11, textTransform: "uppercase", letterSpacing: 1.5,
      color: C.cyan, fontFamily: "Inter_700Bold",
    },
    mathToggle: {
      fontSize: 10, backgroundColor: "#2c2c2e", paddingHorizontal: 8, paddingVertical: 4,
      borderRadius: 4, color: C.white, fontFamily: "Inter_400Regular",
      overflow: "hidden",
    },
    mathToggleActive: { backgroundColor: C.cyan, color: "#000" },
    mathBox: {
      backgroundColor: C.mathBg, borderWidth: 1, borderColor: "#444",
      borderStyle: "dashed", borderRadius: 12, padding: 12, marginBottom: 12,
    },
    mathComment: { color: C.cyan, fontFamily: "Inter_400Regular", fontSize: 11, marginBottom: 6 },
    mathLine: {
      flexDirection: "row", justifyContent: "space-between",
      paddingVertical: 3, borderBottomWidth: 1, borderBottomColor: "#333",
    },
    mathLineText: { fontFamily: "Inter_400Regular", fontSize: 11, color: "#ccc" },
    taxRow: {
      flexDirection: "row", paddingVertical: 9,
      borderBottomWidth: 1, borderBottomColor: "#252527",
    },
    taxName: { flex: 3, fontFamily: "Inter_400Regular", fontSize: 13, color: C.white },
    taxAmt: { flex: 2, textAlign: "right", fontFamily: "Inter_400Regular", fontSize: 13, color: C.white },
    netBlock: {
      flexDirection: "row", justifyContent: "space-between", alignItems: "center",
      borderTopWidth: 1, borderTopColor: "#3a3a3c",
      paddingTop: 16, marginTop: 16,
    },
    netLabel: { fontFamily: "Inter_700Bold", fontSize: 22, color: C.cyan },
    netAmt: { fontFamily: "Inter_700Bold", fontSize: 26, color: C.cyan },
    logBtn: {
      backgroundColor: C.cyan, borderRadius: 14, paddingVertical: 16,
      alignItems: "center", marginTop: 4, marginBottom: 4,
    },
    logBtnText: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#000" },
    // Details
    profileRow: {
      flexDirection: "row", justifyContent: "space-between",
      paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#252527",
    },
    profileKey: { fontFamily: "Inter_400Regular", fontSize: 14, color: C.white },
    profileVal: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: C.cyan },
    deductRow: {
      flexDirection: "row", justifyContent: "space-between",
      paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: "#252527",
    },
    deductKey: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.dimText },
    deductVal: { fontFamily: "Inter_400Regular", fontSize: 13, color: C.white },
    // Period picker modal
    modalOverlay: {
      flex: 1, backgroundColor: "rgba(0,0,0,0.8)", justifyContent: "flex-end",
    },
    modalSheet: {
      backgroundColor: C.card, borderTopLeftRadius: 20, borderTopRightRadius: 20,
      maxHeight: "70%",
    },
    modalHeader: {
      flexDirection: "row", justifyContent: "space-between", alignItems: "center",
      padding: 18, borderBottomWidth: 1, borderBottomColor: C.border,
    },
    modalTitle: { fontFamily: "Inter_700Bold", fontSize: 16, color: C.white },
    modalClose: { padding: 4 },
    periodItem: {
      flexDirection: "row", alignItems: "center", justifyContent: "space-between",
      paddingVertical: 14, paddingHorizontal: 20,
      borderBottomWidth: 1, borderBottomColor: "#252527",
    },
    periodItemActive: { backgroundColor: C.cyan + "11" },
    periodItemText: { fontFamily: "Inter_400Regular", fontSize: 14, color: C.white },
    periodItemTextActive: { fontFamily: "Inter_700Bold", color: C.cyan },
    periodItemIdx: { fontFamily: "Inter_400Regular", fontSize: 12, color: C.dimText },
  });

  const tabIndex = tab === "time" ? 0 : tab === "summary" ? 1 : 2;
  const currentPeriod = PAY_PERIODS[periodIdx];

  return (
    <View style={s.root}>
      {/* Hero */}
      <View style={s.hero}>
        <Text style={s.heroSmall}>2026 Est. Net Pay (MFJ)</Text>
        <Text style={s.heroAmount}>{fmt(pay.net)}</Text>
      </View>

      {/* Period Selector Row */}
      <View style={s.periodRow}>
        <Pressable
          style={s.periodBtn}
          onPress={() => periodIdx > 0 && setPeriodIdx(periodIdx - 1)}
        >
          <Feather name="chevron-left" size={18} color={periodIdx > 0 ? C.cyan : C.dimText} />
        </Pressable>

        <Pressable style={s.periodSelector} onPress={() => setShowPicker(true)}>
          <Text style={s.periodLabel}>Pay Date: {currentPeriod.payDateLabel}</Text>
        </Pressable>

        <Pressable
          style={s.periodBtn}
          onPress={() => periodIdx < PAY_PERIODS.length - 1 && setPeriodIdx(periodIdx + 1)}
        >
          <Feather
            name="chevron-right"
            size={18}
            color={periodIdx < PAY_PERIODS.length - 1 ? C.cyan : C.dimText}
          />
        </Pressable>
      </View>

      {/* Tab Bar */}
      <View style={s.tabBar}>
        {(["time", "summary", "details"] as const).map((t, i) => (
          <Pressable
            key={t}
            style={s.tabBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setTab(t);
            }}
          >
            <Text style={[s.tabBtnText, tab === t && s.tabBtnTextActive]}>
              {t === "time" ? "Time Card" : t === "summary" ? "Paycheck" : "Details"}
            </Text>
          </Pressable>
        ))}
        <Animated.View
          style={[
            s.tabIndicator,
            {
              transform: [
                {
                  translateX: slideAnim.interpolate({
                    inputRange: [0, 1, 2],
                    outputRange: [0, 0, 0], // overridden by left below
                  }),
                },
              ],
              left: slideAnim.interpolate({
                inputRange: [0, 1, 2],
                outputRange: ["0%", "33.333%", "66.666%"],
              }),
            },
          ]}
        />
      </View>

      {/* Content */}
      <View style={s.content}>
        {/* TIME CARD TAB */}
        {tab === "time" && (
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={s.card}>
              <Text style={s.cardTitle}>Shift Entry (12h 2-2-3)</Text>
              {/* Header */}
              <View style={s.tableHeader}>
                <View style={{ width: 72 }}>
                  <Text style={s.thDate}>DATE</Text>
                </View>
                {["REG", "OT", "DT", "PTO", "BNK"].map((h) => (
                  <Text key={h} style={s.thCol}>{h}</Text>
                ))}
              </View>
              {days.map((d) => {
                const isPTO  = hasEntry(d.iso, "PTO");
                const isBANK = hasEntry(d.iso, "BANK");
                return (
                  <View key={d.iso} style={[s.dayRow, !d.isWorkDay && { opacity: 0.45 }]}>
                    <View style={s.dayLabel}>
                      <Text style={s.dayName}>{d.label} {d.dateShort}</Text>
                      {d.isHoliday && <Text style={s.dayHolBadge}>HOL</Text>}
                    </View>
                    {(["reg", "ot", "dt"] as const).map((field) => (
                      <TextInput
                        key={field}
                        style={s.numInput}
                        value={d[field]}
                        onChangeText={(v) => updateHour(d.iso, field, v)}
                        keyboardType="decimal-pad"
                        selectTextOnFocus
                      />
                    ))}
                    {(["PTO", "BANK"] as const).map((type) => {
                      const on = type === "PTO" ? isPTO : isBANK;
                      return (
                        <View key={type} style={s.checkCell}>
                          <Pressable
                            style={[s.checkBox, on && s.checkBoxOn]}
                            onPress={() => toggleTimeOff(type, d)}
                          >
                            {on && <Feather name="check" size={13} color="#000" />}
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                );
              })}
            </View>
          </ScrollView>
        )}

        {/* PAYCHECK TAB */}
        {tab === "summary" && (
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={s.card}>
              <Text style={s.cardTitle}>Earnings</Text>
              {pay.earningRows
                .filter((r) => r.hours > 0 || r.total > 0)
                .map((r) => (
                  <View key={r.name} style={s.earningRow}>
                    <Text style={s.earningName}>{r.name}</Text>
                    <Text style={s.earningHours}>{r.hours.toFixed(1)}h</Text>
                    <Text style={s.earningAmt}>{fmt(r.total)}</Text>
                  </View>
                ))}
              <View style={s.totalRow}>
                <Text style={s.totalLabel}>Gross Pay</Text>
                <Text style={s.totalAmt}>{fmt(pay.gross)}</Text>
              </View>

              {/* Taxes */}
              <View style={s.sectionTitle}>
                <Text style={s.sectionTitleText}>Taxes</Text>
                <Pressable onPress={() => setShowMath(!showMath)}>
                  <Text style={[s.mathToggle, showMath && s.mathToggleActive]}>
                    See the Math
                  </Text>
                </Pressable>
              </View>

              {showMath && (
                <View style={s.mathBox}>
                  <Text style={s.mathComment}># 2026 IRS MFJ (Pub 15-T)</Text>
                  {[
                    ["Annual Gross:", fmt(pay.math.annualAdjusted)],
                    ["MFJ Std Deduction:", "−$30,800.00"],
                    ["Annual Taxable:", fmt(pay.math.fedTaxable)],
                    ["Bracket Tax:", fmt(pay.math.fedBaseTaxAnnual)],
                    ["Child Credits:", "−$4,000.00"],
                    ["GA 2026 Flat:", "5.39%"],
                    ["Pre-Tax Deductions:", fmt(PRE_TAX)],
                    ["Post-Tax Deductions:", fmt(POST_TAX)],
                  ].map(([k, v]) => (
                    <View key={k} style={s.mathLine}>
                      <Text style={s.mathLineText}>{k}</Text>
                      <Text style={s.mathLineText}>{v}</Text>
                    </View>
                  ))}
                </View>
              )}

              {[
                [`Federal Income Tax`, pay.taxes.federal],
                [`Social Security (6.2%)`, pay.taxes.ss],
                [`Medicare (1.45%)`, pay.taxes.med],
                [`GA State Tax (5.39%)`, pay.taxes.state],
              ].map(([name, val]) => (
                <View key={name as string} style={s.taxRow}>
                  <Text style={s.taxName}>{name as string}</Text>
                  <Text style={s.taxAmt}>{fmt(val as number)}</Text>
                </View>
              ))}

              <View style={[s.totalRow, { marginBottom: 0 }]}>
                <Text style={s.totalLabel}>Total Taxes</Text>
                <Text style={s.totalAmt}>{fmt(pay.taxesTotal)}</Text>
              </View>

              <View style={s.netBlock}>
                <Text style={s.netLabel}>NET PAY</Text>
                <Text style={s.netAmt}>{fmt(pay.net)}</Text>
              </View>
            </View>

            <Pressable style={s.logBtn} onPress={logToLedger}>
              <Text style={s.logBtnText}>+ Log to Ledger</Text>
            </Pressable>
          </ScrollView>
        )}

        {/* DETAILS TAB */}
        {tab === "details" && (
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={s.card}>
              <Text style={s.cardTitle}>Profile</Text>
              {[
                ["Filing Status", "Married Filing Jointly"],
                ["Dependents", "2 (< 17 yrs)"],
                ["Pay Schedule", "Bi-Weekly (26/yr)"],
                ["Base Rate", `$${BASE_RATE.toFixed(2)}/hr`],
                ["Shift Pattern", "12h 2-2-3 Rotation"],
                ["OT Rate", "1.5× base"],
                ["DT Rate", "2.0× base (Sun)"],
              ].map(([k, v]) => (
                <View key={k} style={s.profileRow}>
                  <Text style={s.profileKey}>{k}</Text>
                  <Text style={s.profileVal}>{v}</Text>
                </View>
              ))}
            </View>

            <View style={s.card}>
              <Text style={s.cardTitle}>Deductions (Per Period)</Text>
              {[
                ["Pre-Tax (Medical/HSA/401k)", fmt(PRE_TAX)],
                ["Post-Tax (Other)", fmt(POST_TAX)],
                ["GTLI Benefit Added", fmt(GTLI)],
              ].map(([k, v]) => (
                <View key={k} style={s.deductRow}>
                  <Text style={s.deductKey}>{k}</Text>
                  <Text style={s.deductVal}>{v}</Text>
                </View>
              ))}
            </View>

            <View style={s.card}>
              <Text style={s.cardTitle}>Tax Method</Text>
              {[
                ["Standard", "2026 IRS Publication 15-T"],
                ["MFJ Std Deduction", "$30,800"],
                ["Child Tax Credit", "$4,000 (2 × $2,000)"],
                ["SS Wage Cap", "$176,100"],
                ["GA Flat Rate", "5.39%"],
                ["GA Est. Deduction", "$18,500"],
              ].map(([k, v]) => (
                <View key={k} style={s.deductRow}>
                  <Text style={s.deductKey}>{k}</Text>
                  <Text style={s.deductVal}>{v}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        )}
      </View>

      {/* Period Picker Modal */}
      <Modal visible={showPicker} transparent animationType="slide">
        <Pressable style={s.modalOverlay} onPress={() => setShowPicker(false)}>
          <Pressable style={s.modalSheet}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Select Pay Period</Text>
              <Pressable style={s.modalClose} onPress={() => setShowPicker(false)}>
                <Feather name="x" size={22} color={C.white} />
              </Pressable>
            </View>
            <FlatList
              data={PAY_PERIODS}
              keyExtractor={(_, i) => String(i)}
              renderItem={({ item, index }) => (
                <Pressable
                  style={[s.periodItem, index === periodIdx && s.periodItemActive]}
                  onPress={() => {
                    setPeriodIdx(index);
                    setShowPicker(false);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Text style={[s.periodItemText, index === periodIdx && s.periodItemTextActive]}>
                    Pay Date: {item.payDateLabel}
                  </Text>
                  {index === periodIdx && (
                    <Feather name="check" size={16} color={C.cyan} />
                  )}
                </Pressable>
              )}
              initialScrollIndex={Math.max(0, periodIdx - 2)}
              getItemLayout={(_, i) => ({ length: 47, offset: 47 * i, index: i })}
              showsVerticalScrollIndicator={false}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
