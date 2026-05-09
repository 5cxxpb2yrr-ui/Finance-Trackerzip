import { accounts, netWorth as nw, transactions, budgets, goals } from "../data/mockData";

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

export default function FinancePage({ onBack }: Props) {
  return (
    <div className="page page-finance active" id="page-finance">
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
            <div>
              <div className="nw-amount">{fmt(nw.total)}</div>
              <div className="nw-label">Total Net Worth</div>
            </div>
            <div className="nw-stats">
              <div className="nw-stat">
                <div className="stat-val positive">{fmt(nw.assets)}</div>
                <div className="stat-label">Assets</div>
              </div>
              <div className="nw-stat">
                <div className="stat-val negative">{fmt(nw.liabilities)}</div>
                <div className="stat-label">Liabilities</div>
              </div>
              <div className="nw-stat">
                <div className={`stat-val ${nw.monthChange >= 0 ? "positive" : "negative"}`}>
                  {fmt(nw.monthChange, true)}
                </div>
                <div className="stat-label">This Month</div>
              </div>
            </div>
            <div className="nw-bar-wrap">
              <div className="nw-bar-label">
                <span>Assets</span>
                <span>Liabilities {((nw.liabilities / nw.assets) * 100).toFixed(1)}%</span>
              </div>
              <div className="nw-bar-bg">
                <div className="nw-bar-fill" style={{ width: `${(nw.assets / (nw.assets + nw.liabilities)) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Accounts */}
        <div className="fin-card fin-accounts">
          <div className="fin-card-header"><i className="fa fa-credit-card" /> Accounts</div>
          <div className="fin-card-body">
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
          </div>
        </div>

        {/* Budgets */}
        <div className="fin-card fin-budgets">
          <div className="fin-card-header"><i className="fa fa-chart-pie" /> Budgets</div>
          <div className="fin-card-body">
            <ul className="budget-list">
              {budgets.map(b => {
                const pct = Math.min((b.spent / b.limit) * 100, 100);
                const over = b.spent > b.limit;
                return (
                  <li key={b.category}>
                    <div className="bud-row">
                      <span>{b.category}</span>
                      <span style={{ color: over ? "var(--red)" : "inherit" }}>
                        ${b.spent} / ${b.limit}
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
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="fin-card fin-transactions">
          <div className="fin-card-header"><i className="fa fa-list" /> Recent Transactions</div>
          <div className="fin-card-body">
            <ul className="tx-list">
              {transactions.map(t => (
                <li key={t.id}>
                  <span className="tx-info">
                    <span className="tx-icon" style={{ background: t.color + "33", color: t.color }}>
                      <i className={`fa ${t.icon}`} />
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
          </div>
        </div>

        {/* Goals */}
        <div className="fin-card fin-goals">
          <div className="fin-card-header"><i className="fa fa-bullseye" /> Goals</div>
          <div className="fin-card-body">
            <ul className="goal-list">
              {goals.map(g => {
                const pct = (g.saved / g.target) * 100;
                return (
                  <li key={g.name}>
                    <div className="goal-row">
                      <span>{g.name}</span>
                      <span style={{ color: "var(--cyan)", fontSize: "0.7rem" }}>{pct.toFixed(0)}%</span>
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
          </div>
        </div>

      </div>
    </div>
  );
}
