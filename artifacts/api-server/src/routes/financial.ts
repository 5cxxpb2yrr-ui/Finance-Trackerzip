import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, accountsTable, transactionsTable, budgetsTable, goalsTable } from "@workspace/db";
import {
  CreateAccountBody,
  UpdateAccountParams,
  UpdateAccountBody,
  DeleteAccountParams,
  ListTransactionsQueryParams,
  CreateTransactionBody,
  DeleteTransactionParams,
  CreateBudgetBody,
  UpdateBudgetParams,
  UpdateBudgetBody,
  CreateGoalBody,
  UpdateGoalParams,
  UpdateGoalBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

// Helper to coerce numeric strings from DB to numbers
function toNum(v: string | number | null | undefined): number {
  return Number(v ?? 0);
}

function serializeAccount(a: typeof accountsTable.$inferSelect) {
  return {
    id: a.id,
    name: a.name,
    type: a.type,
    balance: toNum(a.balance),
    color: a.color,
    createdAt: a.createdAt.toISOString(),
  };
}

function serializeTransaction(t: typeof transactionsTable.$inferSelect) {
  return {
    id: t.id,
    name: t.name,
    category: t.category,
    amount: toNum(t.amount),
    icon: t.icon,
    color: t.color,
    createdAt: t.createdAt.toISOString(),
  };
}

function serializeBudget(b: typeof budgetsTable.$inferSelect) {
  return {
    id: b.id,
    category: b.category,
    spent: toNum(b.spent),
    limitAmount: toNum(b.limitAmount),
    color: b.color,
  };
}

function serializeGoal(g: typeof goalsTable.$inferSelect) {
  return {
    id: g.id,
    name: g.name,
    saved: toNum(g.saved),
    target: toNum(g.target),
    color: g.color,
  };
}

// GET /financial/summary
router.get("/financial/summary", async (req, res): Promise<void> => {
  const accounts = await db.select().from(accountsTable);
  const txRows = await db.select().from(transactionsTable);

  let totalAssets = 0;
  let totalLiabilities = 0;
  for (const a of accounts) {
    const bal = toNum(a.balance);
    if (bal >= 0) totalAssets += bal;
    else totalLiabilities += Math.abs(bal);
  }
  const netWorth = totalAssets - totalLiabilities;

  // Month change: sum of positive transactions in the last 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentTx = txRows.filter((t) => t.createdAt >= thirtyDaysAgo);
  const monthChange = recentTx.reduce((acc, t) => acc + toNum(t.amount), 0);
  const monthChangePct = netWorth > 0 ? (monthChange / netWorth) * 100 : 0;

  res.json({ totalAssets, totalLiabilities, netWorth, monthChange, monthChangePct });
});

// GET /financial/accounts
router.get("/financial/accounts", async (_req, res): Promise<void> => {
  const rows = await db.select().from(accountsTable).orderBy(accountsTable.createdAt);
  res.json(rows.map(serializeAccount));
});

// POST /financial/accounts
router.post("/financial/accounts", async (req, res): Promise<void> => {
  const parsed = CreateAccountBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(accountsTable)
    .values({
      name: parsed.data.name,
      type: parsed.data.type,
      balance: String(parsed.data.balance),
      color: parsed.data.color,
    })
    .returning();
  res.status(201).json(serializeAccount(row));
});

// PATCH /financial/accounts/:id
router.patch("/financial/accounts/:id", async (req, res): Promise<void> => {
  const params = UpdateAccountParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateAccountBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const updates: Partial<typeof accountsTable.$inferInsert> = {};
  if (body.data.name !== undefined) updates.name = body.data.name;
  if (body.data.balance !== undefined) updates.balance = String(body.data.balance);
  if (body.data.color !== undefined) updates.color = body.data.color;

  const [row] = await db
    .update(accountsTable)
    .set(updates)
    .where(eq(accountsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Account not found" });
    return;
  }
  res.json(serializeAccount(row));
});

// DELETE /financial/accounts/:id
router.delete("/financial/accounts/:id", async (req, res): Promise<void> => {
  const params = DeleteAccountParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db
    .delete(accountsTable)
    .where(eq(accountsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Account not found" });
    return;
  }
  res.sendStatus(204);
});

// GET /financial/transactions
router.get("/financial/transactions", async (req, res): Promise<void> => {
  const qp = ListTransactionsQueryParams.safeParse(req.query);
  const limit = qp.success && qp.data.limit ? Number(qp.data.limit) : 20;
  const rows = await db
    .select()
    .from(transactionsTable)
    .orderBy(desc(transactionsTable.createdAt))
    .limit(limit);
  res.json(rows.map(serializeTransaction));
});

// POST /financial/transactions
router.post("/financial/transactions", async (req, res): Promise<void> => {
  const parsed = CreateTransactionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(transactionsTable)
    .values({
      name: parsed.data.name,
      category: parsed.data.category,
      amount: String(parsed.data.amount),
      icon: parsed.data.icon,
      color: parsed.data.color,
    })
    .returning();
  res.status(201).json(serializeTransaction(row));
});

// DELETE /financial/transactions/:id
router.delete("/financial/transactions/:id", async (req, res): Promise<void> => {
  const params = DeleteTransactionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db
    .delete(transactionsTable)
    .where(eq(transactionsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }
  res.sendStatus(204);
});

// GET /financial/budgets
router.get("/financial/budgets", async (_req, res): Promise<void> => {
  const rows = await db.select().from(budgetsTable);
  res.json(rows.map(serializeBudget));
});

// POST /financial/budgets
router.post("/financial/budgets", async (req, res): Promise<void> => {
  const parsed = CreateBudgetBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(budgetsTable)
    .values({
      category: parsed.data.category,
      spent: String(parsed.data.spent),
      limitAmount: String(parsed.data.limitAmount),
      color: parsed.data.color,
    })
    .returning();
  res.status(201).json(serializeBudget(row));
});

// PATCH /financial/budgets/:id
router.patch("/financial/budgets/:id", async (req, res): Promise<void> => {
  const params = UpdateBudgetParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateBudgetBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const updates: Partial<typeof budgetsTable.$inferInsert> = {};
  if (body.data.spent !== undefined) updates.spent = String(body.data.spent);
  if (body.data.limitAmount !== undefined) updates.limitAmount = String(body.data.limitAmount);

  const [row] = await db
    .update(budgetsTable)
    .set(updates)
    .where(eq(budgetsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Budget not found" });
    return;
  }
  res.json(serializeBudget(row));
});

// GET /financial/goals
router.get("/financial/goals", async (_req, res): Promise<void> => {
  const rows = await db.select().from(goalsTable);
  res.json(rows.map(serializeGoal));
});

// POST /financial/goals
router.post("/financial/goals", async (req, res): Promise<void> => {
  const parsed = CreateGoalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(goalsTable)
    .values({
      name: parsed.data.name,
      saved: String(parsed.data.saved),
      target: String(parsed.data.target),
      color: parsed.data.color,
    })
    .returning();
  res.status(201).json(serializeGoal(row));
});

// PATCH /financial/goals/:id
router.patch("/financial/goals/:id", async (req, res): Promise<void> => {
  const params = UpdateGoalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateGoalBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const updates: Partial<typeof goalsTable.$inferInsert> = {};
  if (body.data.saved !== undefined) updates.saved = String(body.data.saved);
  if (body.data.target !== undefined) updates.target = String(body.data.target);

  const [row] = await db
    .update(goalsTable)
    .set(updates)
    .where(eq(goalsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Goal not found" });
    return;
  }
  res.json(serializeGoal(row));
});

export default router;
