import { useQueryClient } from "@tanstack/react-query";
import {
  useGetFinancialSummary,
  useListAccounts,
  useListTransactions,
  useListBudgets,
  useListGoals,
  useUpdateGoal,
  getGetFinancialSummaryQueryKey,
  getListGoalsQueryKey,
} from "@workspace/api-client-react";

interface Props { onBack: () => void; }

function fmt(n: number, sign = false) {
  const abs = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (sign) return (n >= 0 ? "+" : "−") + "$" + abs;
  return (n < 0 ? "−" : "") + "$" + abs;
}

function fmtShort(n: number) {
  if (Math.abs(n) >= 1000) return (n < 0 ? "−" : "") + "$" + (Math.abs(n) / 1000).toFixed(1) + "k";
  return fmt(n);
}

function Skeleton({ w = "100%", h = 16 }: { w?: string; h?: number }) {
  return (
    <div
      style={{
        width: w, height: h, background: "rgba(0,233,233,0.08)",
        borderRadius: 4, marginBottom: 4,
        animation: "pulse 1.5s ease-in-out infinite",
      }}
    />
  );
}

export default function FinancePage({ onBack }: Props) {
  const qc = useQueryClient();

  const { data: summary, isLoading: sumLoading } = useGetFinancialSummary();
  const { data: accounts, isLoading: accLoading } = useListAccounts();
  const { data: transactions, isLoading: txLoading } = useListTransactions({ limit: 8 });
  const { data: budgets, isLoading: budLoading } = useListBudgets();
  const { data: goals, isLoading: goalLoading } = useListGoals();
  const updateGoal = useUpdateGoal();

  const handleAddToGoal = (id: number, currentSaved: number, amount: number) => {
    updateGoal.mutate(
      { id, data: { saved: currentSaved + amount } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListGoalsQueryKey() });
          qc.invalidateQueries({ queryKey: getGetFinancialSummaryQueryKey() });
        },
      }
    );
  };

  return (
    <div className="page page-finance active" id="page-finance">
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.9; }
        }
      `}</style>
      <div className="bg" />
      <div className="overlay" />
      <button className="back-btn" onClick={onBack}>
        <i className="fa fa-chevron-left" /> Home
      </button>
      <div className="page-title">Finances</div>

      <div className="finance-wrap">

        {/* Net Worth Banner */}
        <div className="fin-card fin-networth">
          <div className="fin-card-header">
            <i className="fa fa-chart-line" /> Net Worth
          </div>
          <div className="fin-card-body">
            {sumLoading || !summary ? (
              <div style={{ width: "100%" }}>
                <Skeleton w="180px" h={44} />
                <Skeleton w="120px" h={14} />
              </div>
            ) : (
              <>
                <div>
                  <div className="nw-amount">{fmt(summary.netWorth)}</div>
                  <div className="nw-label">Total Net Worth</div>
                </div>
                <div className="nw-stats">
                  <div className="nw-stat">
                    <div className="stat-val positive">{fmtShort(summary.totalAssets)}</div>
                    <div className="stat-label">Assets</div>
                  </div>
                  <div className="nw-stat">
                    <div className="stat-val negative">{fmtShort(summary.totalLiabilities)}</div>
                    <div className="stat-label">Liabilities</div>
                  </div>
                  <div className="nw-stat">
                    <div className={`stat-val ${summary.monthChange >= 0 ? "positive" : "negative"}`}>
                      {fmt(summary.monthChange, true)}
                    </div>
                    <div className="stat-label">This Month</div>
                  </div>
                </div>
                <div className="nw-bar-wrap">
                  <div className="nw-bar-label">
                    <span>Assets</span>
                    <span>
                      Liabilities{" "}
                      {summary.totalAssets > 0
                        ? ((summary.totalLiabilities / summary.totalAssets) * 100).toFixed(1)
                        : "0"}
                      %
                    </span>
                  </div>
                  <div className="nw-bar-bg">
                    <div
                      className="nw-bar-fill"
                      style={{
                        width: `${
                          summary.totalAssets + summary.totalLiabilities > 0
                            ? (summary.totalAssets / (summary.totalAssets + summary.totalLiabilities)) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Accounts */}
        <div className="fin-card fin-accounts">
          <div className="fin-card-header"><i className="fa fa-credit-card" /> Accounts</div>
          <div className="fin-card-body">
            {accLoading || !accounts ? (
              <>{[1,2,3,4].map(i => <Skeleton key={i} h={22} />)}</>
            ) : (
              <ul className="account-list">
                {accounts.map(a => (
                  <li key={a.id}>
                    <span className="acc-name">
                      <span className="acc-dot" style={{ background: a.color }} />
                      {a.name}
                    </span>
                    <span className={`acc-balance ${a.balance >= 0 ? "positive" : "negative"}`}>
                      {fmtShort(a.balance)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Budgets */}
        <div className="fin-card fin-budgets">
          <div className="fin-card-header"><i className="fa fa-chart-pie" /> Budgets</div>
          <div className="fin-card-body">
            {budLoading || !budgets ? (
              <>{[1,2,3,4,5].map(i => <Skeleton key={i} h={30} />)}</>
            ) : (
              <ul className="budget-list">
                {budgets.map(b => {
                  const pct = Math.min((b.spent / b.limitAmount) * 100, 100);
                  const over = b.spent > b.limitAmount;
                  return (
                    <li key={b.id}>
                      <div className="bud-row">
                        <span>{b.category}</span>
                        <span style={{ color: over ? "var(--red)" : "inherit" }}>
                          ${b.spent.toFixed(0)} / ${b.limitAmount.toFixed(0)}
                        </span>
                      </div>
                      <div className="bud-bar-bg">
                        <div
                          className="bud-bar-fill"
                          style={{ width: `${pct}%`, background: over ? "var(--red)" : b.color }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="fin-card fin-transactions">
          <div className="fin-card-header"><i className="fa fa-list" /> Recent Transactions</div>
          <div className="fin-card-body">
            {txLoading || !transactions ? (
              <>{[1,2,3,4,5].map(i => <Skeleton key={i} h={34} />)}</>
            ) : (
              <ul className="tx-list">
                {transactions.map(t => (
                  <li key={t.id}>
                    <span className="tx-info">
                      <span className="tx-icon" style={{ background: t.color + "33", color: t.color }}>
                        <i className={`fa-solid ${t.icon}`} />
                      </span>
                      <span>
                        <div className="tx-name">{t.name}</div>
                        <div className="tx-cat">{t.category}</div>
                      </span>
                    </span>
                    <span className={`tx-amount ${t.amount >= 0 ? "positive" : "negative"}`}>
                      {fmt(t.amount, true)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Goals */}
        <div className="fin-card fin-goals">
          <div className="fin-card-header"><i className="fa fa-bullseye" /> Goals</div>
          <div className="fin-card-body">
            {goalLoading || !goals ? (
              <>{[1,2,3].map(i => <Skeleton key={i} h={38} />)}</>
            ) : (
              <ul className="goal-list">
                {goals.map(g => {
                  const pct = Math.min((g.saved / g.target) * 100, 100);
                  return (
                    <li key={g.id}>
                      <div className="goal-row">
                        <span>{g.name}</span>
                        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ color: "var(--cyan)", fontSize: "0.7rem" }}>
                            {pct.toFixed(0)}%
                          </span>
                          <button
                            className="goal-add-btn"
                            onClick={() => handleAddToGoal(g.id, g.saved, 100)}
                            title="+$100"
                          >
                            +$100
                          </button>
                        </span>
                      </div>
                      <div className="bud-row" style={{ opacity: 0.6, marginTop: 1 }}>
                        <span>${g.saved.toLocaleString()}</span>
                        <span>${g.target.toLocaleString()}</span>
                      </div>
                      <div className="goal-bar-bg">
                        <div className="goal-bar-fill" style={{ width: `${pct}%`, background: g.color }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
