import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type TransactionType = "income" | "expense" | "transfer";
export type AccountType =
  | "checking"
  | "savings"
  | "credit"
  | "investment"
  | "cash";
export type BudgetPeriod = "monthly" | "weekly" | "yearly";
export type DebtType = "credit_card" | "loan" | "mortgage" | "other";

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  categoryId: string;
  type: TransactionType;
  accountId: string;
  date: string;
  note?: string;
}

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  color: string;
  icon: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  limit: number;
  period: BudgetPeriod;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline?: string;
  color: string;
  icon: string;
}

export interface Debt {
  id: string;
  name: string;
  balance: number;
  rate: number;
  minPayment: number;
  type: DebtType;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: "expense" | "income" | "both";
}

export interface AppSettings {
  currency: string;
  currencySymbol: string;
}

const generateId = () =>
  Date.now().toString() + Math.random().toString(36).substr(2, 9);

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: "food",
    name: "Food & Dining",
    icon: "coffee",
    color: "#F59E0B",
    type: "expense",
  },
  {
    id: "transport",
    name: "Transport",
    icon: "navigation",
    color: "#3B82F6",
    type: "expense",
  },
  {
    id: "shopping",
    name: "Shopping",
    icon: "shopping-bag",
    color: "#8B5CF6",
    type: "expense",
  },
  {
    id: "bills",
    name: "Bills & Utilities",
    icon: "zap",
    color: "#EF4444",
    type: "expense",
  },
  {
    id: "entertainment",
    name: "Entertainment",
    icon: "film",
    color: "#EC4899",
    type: "expense",
  },
  {
    id: "health",
    name: "Health & Fitness",
    icon: "heart",
    color: "#10B981",
    type: "expense",
  },
  {
    id: "education",
    name: "Education",
    icon: "book",
    color: "#06B6D4",
    type: "expense",
  },
  {
    id: "salary",
    name: "Salary",
    icon: "briefcase",
    color: "#059669",
    type: "income",
  },
  {
    id: "investment_income",
    name: "Investment",
    icon: "trending-up",
    color: "#6366F1",
    type: "income",
  },
  {
    id: "transfer",
    name: "Transfer",
    icon: "repeat",
    color: "#6B7280",
    type: "both",
  },
  {
    id: "other",
    name: "Other",
    icon: "more-horizontal",
    color: "#9CA3AF",
    type: "both",
  },
];

const DEFAULT_ACCOUNTS: Account[] = [
  {
    id: "checking-1",
    name: "Main Checking",
    type: "checking",
    balance: 2500,
    color: "#1D4ED8",
    icon: "credit-card",
  },
  {
    id: "savings-1",
    name: "Savings",
    type: "savings",
    balance: 8000,
    color: "#059669",
    icon: "dollar-sign",
  },
];

const DEFAULT_SETTINGS: AppSettings = {
  currency: "USD",
  currencySymbol: "$",
};

interface AppContextType {
  transactions: Transaction[];
  accounts: Account[];
  budgets: Budget[];
  goals: Goal[];
  debts: Debt[];
  categories: Category[];
  settings: AppSettings;
  isLoaded: boolean;

  netWorth: number;
  currentMonthIncome: number;
  currentMonthExpense: number;

  addTransaction: (t: Omit<Transaction, "id">) => void;
  deleteTransaction: (id: string) => void;

  addAccount: (a: Omit<Account, "id">) => void;
  updateAccount: (id: string, updates: Partial<Account>) => void;
  deleteAccount: (id: string) => void;

  addBudget: (b: Omit<Budget, "id">) => void;
  updateBudget: (id: string, updates: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;
  getBudgetSpent: (budget: Budget) => number;

  addGoal: (g: Omit<Goal, "id">) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;

  addDebt: (d: Omit<Debt, "id">) => void;
  updateDebt: (id: string, updates: Partial<Debt>) => void;
  deleteDebt: (id: string) => void;

  addCategory: (c: Omit<Category, "id">) => void;
  deleteCategory: (id: string) => void;

  updateSettings: (s: Partial<AppSettings>) => void;

  exportData: () => string;
  importData: (json: string) => boolean;
  clearAllData: () => void;

  getCategoryById: (id: string) => Category | undefined;
  getAccountById: (id: string) => Account | undefined;
  formatAmount: (amount: number) => string;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEY = "@financial_vault_v1";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>(DEFAULT_ACCOUNTS);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [categories, setCategories] =
    useState<Category[]>(DEFAULT_CATEGORIES);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const data = JSON.parse(stored);
          if (data.transactions) setTransactions(data.transactions);
          if (data.accounts) setAccounts(data.accounts);
          if (data.budgets) setBudgets(data.budgets);
          if (data.goals) setGoals(data.goals);
          if (data.debts) setDebts(data.debts);
          if (data.categories) setCategories(data.categories);
          if (data.settings) setSettings(data.settings);
        }
      } catch {
        // ignore
      } finally {
        setIsLoaded(true);
      }
    };
    load();
  }, []);

  const save = useCallback(async (data: object) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    save({
      transactions,
      accounts,
      budgets,
      goals,
      debts,
      categories,
      settings,
    });
  }, [
    transactions,
    accounts,
    budgets,
    goals,
    debts,
    categories,
    settings,
    isLoaded,
    save,
  ]);

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const netWorth = useMemo(() => {
    return accounts.reduce((sum, acc) => {
      const sign = acc.type === "credit" ? -1 : 1;
      return sum + sign * acc.balance;
    }, 0);
  }, [accounts]);

  const currentMonthTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const d = new Date(t.date);
      return (
        d.getMonth() === currentMonth && d.getFullYear() === currentYear
      );
    });
  }, [transactions, currentMonth, currentYear]);

  const currentMonthIncome = useMemo(() => {
    return currentMonthTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
  }, [currentMonthTransactions]);

  const currentMonthExpense = useMemo(() => {
    return currentMonthTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
  }, [currentMonthTransactions]);

  const addTransaction = useCallback((t: Omit<Transaction, "id">) => {
    const newT = { ...t, id: generateId() };
    setTransactions((prev) => [newT, ...prev]);
    if (t.type !== "transfer") {
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== t.accountId) return acc;
          const delta = t.type === "income" ? t.amount : -t.amount;
          return { ...acc, balance: acc.balance + delta };
        })
      );
    }
  }, []);

  const deleteTransaction = useCallback(
    (id: string) => {
      const t = transactions.find((tr) => tr.id === id);
      if (!t) return;
      setTransactions((prev) => prev.filter((tr) => tr.id !== id));
      if (t.type !== "transfer") {
        setAccounts((prev) =>
          prev.map((acc) => {
            if (acc.id !== t.accountId) return acc;
            const delta = t.type === "income" ? -t.amount : t.amount;
            return { ...acc, balance: acc.balance + delta };
          })
        );
      }
    },
    [transactions]
  );

  const addAccount = useCallback((a: Omit<Account, "id">) => {
    setAccounts((prev) => [...prev, { ...a, id: generateId() }]);
  }, []);

  const updateAccount = useCallback(
    (id: string, updates: Partial<Account>) => {
      setAccounts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
      );
    },
    []
  );

  const deleteAccount = useCallback((id: string) => {
    setAccounts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const getBudgetSpent = useCallback(
    (budget: Budget): number => {
      const start = new Date(currentYear, currentMonth, 1);
      const end = new Date(currentYear, currentMonth + 1, 0);
      return transactions
        .filter(
          (t) =>
            t.categoryId === budget.categoryId &&
            t.type === "expense" &&
            new Date(t.date) >= start &&
            new Date(t.date) <= end
        )
        .reduce((sum, t) => sum + t.amount, 0);
    },
    [transactions, currentMonth, currentYear]
  );

  const addBudget = useCallback((b: Omit<Budget, "id">) => {
    setBudgets((prev) => [...prev, { ...b, id: generateId() }]);
  }, []);

  const updateBudget = useCallback(
    (id: string, updates: Partial<Budget>) => {
      setBudgets((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
      );
    },
    []
  );

  const deleteBudget = useCallback((id: string) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const addGoal = useCallback((g: Omit<Goal, "id">) => {
    setGoals((prev) => [...prev, { ...g, id: generateId() }]);
  }, []);

  const updateGoal = useCallback((id: string, updates: Partial<Goal>) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, ...updates } : g))
    );
  }, []);

  const deleteGoal = useCallback((id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const addDebt = useCallback((d: Omit<Debt, "id">) => {
    setDebts((prev) => [...prev, { ...d, id: generateId() }]);
  }, []);

  const updateDebt = useCallback((id: string, updates: Partial<Debt>) => {
    setDebts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...updates } : d))
    );
  }, []);

  const deleteDebt = useCallback((id: string) => {
    setDebts((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const addCategory = useCallback((c: Omit<Category, "id">) => {
    setCategories((prev) => [...prev, { ...c, id: generateId() }]);
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const updateSettings = useCallback((s: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...s }));
  }, []);

  const exportData = useCallback(() => {
    return JSON.stringify(
      { transactions, accounts, budgets, goals, debts, categories, settings },
      null,
      2
    );
  }, [transactions, accounts, budgets, goals, debts, categories, settings]);

  const importData = useCallback((json: string): boolean => {
    try {
      const data = JSON.parse(json);
      if (data.transactions) setTransactions(data.transactions);
      if (data.accounts) setAccounts(data.accounts);
      if (data.budgets) setBudgets(data.budgets);
      if (data.goals) setGoals(data.goals);
      if (data.debts) setDebts(data.debts);
      if (data.categories) setCategories(data.categories);
      if (data.settings) setSettings(data.settings);
      return true;
    } catch {
      return false;
    }
  }, []);

  const clearAllData = useCallback(() => {
    setTransactions([]);
    setAccounts(DEFAULT_ACCOUNTS);
    setBudgets([]);
    setGoals([]);
    setDebts([]);
    setCategories(DEFAULT_CATEGORIES);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const getCategoryById = useCallback(
    (id: string) => categories.find((c) => c.id === id),
    [categories]
  );

  const getAccountById = useCallback(
    (id: string) => accounts.find((a) => a.id === id),
    [accounts]
  );

  const formatAmount = useCallback(
    (amount: number) => {
      return `${settings.currencySymbol}${Math.abs(amount).toLocaleString(
        "en-US",
        { minimumFractionDigits: 2, maximumFractionDigits: 2 }
      )}`;
    },
    [settings.currencySymbol]
  );

  const value: AppContextType = {
    transactions,
    accounts,
    budgets,
    goals,
    debts,
    categories,
    settings,
    isLoaded,
    netWorth,
    currentMonthIncome,
    currentMonthExpense,
    addTransaction,
    deleteTransaction,
    addAccount,
    updateAccount,
    deleteAccount,
    addBudget,
    updateBudget,
    deleteBudget,
    getBudgetSpent,
    addGoal,
    updateGoal,
    deleteGoal,
    addDebt,
    updateDebt,
    deleteDebt,
    addCategory,
    deleteCategory,
    updateSettings,
    exportData,
    importData,
    clearAllData,
    getCategoryById,
    getAccountById,
    formatAmount,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
