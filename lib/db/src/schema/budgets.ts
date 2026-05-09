import { pgTable, serial, text, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const budgetsTable = pgTable("budgets", {
  id: serial("id").primaryKey(),
  category: text("category").notNull(),
  spent: numeric("spent", { precision: 12, scale: 2 }).notNull().default("0"),
  limitAmount: numeric("limit_amount", { precision: 12, scale: 2 }).notNull(),
  color: text("color").notNull().default("#00e9e9"),
});

export const insertBudgetSchema = createInsertSchema(budgetsTable).omit({ id: true });
export type InsertBudget = z.infer<typeof insertBudgetSchema>;
export type Budget = typeof budgetsTable.$inferSelect;
