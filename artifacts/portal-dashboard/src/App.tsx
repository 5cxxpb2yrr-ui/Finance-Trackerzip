import { useState, useEffect, useRef, useCallback } from "react";
import gsap from "gsap";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  useGetFinancialSummary,
  useListTransactions,
} from "@workspace/api-client-react";
import Clock from "./components/Clock";
import WeatherPage from "./pages/WeatherPage";
import CalendarPage from "./pages/CalendarPage";
import TasksPage from "./pages/TasksPage";
import NewsPage from "./pages/NewsPage";
import MapPage from "./pages/MapPage";
import FinancePage from "./pages/FinancePage";
import { weatherData as w, calendarEvents as ce, tasks as t } from "./data/mockData";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

type Page = "home" | "weather" | "calendar" | "tasks" | "news" | "map" | "finance";

function PortalApp() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [subPage, setSubPage] = useState<Page>("weather");
  const [transitioning, setTransitioning] = useState(false);
  const homeRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLDivElement>(null);

  // Live finance data for home panel
  const { data: summary } = useGetFinancialSummary();
  const { data: recentTx } = useListTransactions({ limit: 3 });

  const getSlideW = useCallback(() => {
    if (homeRef.current) return homeRef.current.offsetWidth;
    return 800;
  }, []);

  const navigateTo = useCallback(
    (page: Page) => {
      if (transitioning || page === currentPage) return;
      setTransitioning(true);
      const slideW = getSlideW();

      if (page !== "home") {
        setSubPage(page);
        requestAnimationFrame(() => {
          if (!homeRef.current || !subRef.current) return;
          gsap.set(subRef.current, { x: slideW });
          gsap.to(homeRef.current, { x: -slideW, duration: 0.4, ease: "power2.inOut" });
          gsap.to(subRef.current, {
            x: 0, duration: 0.4, ease: "power2.inOut",
            onComplete: () => { setCurrentPage(page); setTransitioning(false); },
          });
        });
      } else {
        requestAnimationFrame(() => {
          if (!homeRef.current || !subRef.current) return;
          const sw = getSlideW();
          gsap.set(homeRef.current, { x: -sw });
          gsap.to(subRef.current, { x: sw, duration: 0.4, ease: "power2.inOut" });
          gsap.to(homeRef.current, {
            x: 0, duration: 0.4, ease: "power2.inOut",
            onComplete: () => { setCurrentPage("home"); setTransitioning(false); },
          });
        });
      }
    },
    [transitioning, currentPage, getSlideW]
  );

  useEffect(() => {
    const slideW = getSlideW();
    if (homeRef.current) gsap.set(homeRef.current, { x: 0 });
    if (subRef.current) gsap.set(subRef.current, { x: slideW });
  }, [getSlideW]);

  const todayEvents = ce.today.slice(0, 3);
  const pendingTasks = [...t.todo, ...t.shopping].filter((x) => !x.checked).slice(0, 3);

  const fmtMoney = (n: number) => {
    const abs = Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
    return (n < 0 ? "âˆ’$" : "$") + abs;
  };

  const navItems: { page: Page; icon: string; label: string }[] = [
    { page: "weather", icon: "fa-cloud-sun", label: "Weather" },
    { page: "calendar", icon: "fa-calendar-days", label: "Calendar" },
    { page: "map", icon: "fa-map-location-dot", label: "Map" },
    { page: "tasks", icon: "fa-square-check", label: "Tasks" },
    { page: "news", icon: "fa-newspaper", label: "News" },
    { page: "finance", icon: "fa-chart-line", label: "Finance" },
  ];

                return (
                  <div className="portal-container">
                    {/* HOME PAGE - Removed hardcoded "active" */}
                    <div 
                      className={`page page-home ${currentPage === "home" || transitioning ? "active" : ""}`} 
                      id="page-home" 
                      ref={homeRef}
                    >
                      <div className="bg" />
                      <div className="overlay" />

              

            

        <Clock />

        {/* Weather + Finance row (portrait: side-by-side; landscape: absolute) */}
        <div className="home-row-top">
          <div className="panel panel-weather" onClick={() => navigateTo("weather")}>
            <div className="location">{w.location}, {w.country}</div>
            <div className="temp">{w.temp.high}<span className="degree">Â°F</span></div>
            <div className="condition">
              <i className="fa fa-cloud-sun" style={{ marginRight: 4 }} />
              {w.condition}
            </div>
          </div>

          {/* Finance mini â€” live data */}
          <div className="panel panel-finance-mini" onClick={() => navigateTo("finance")}>
            <div className="fin-header">
              <i className="fa fa-chart-line" style={{ marginRight: 4 }} />Net Worth
            </div>
            {summary ? (
              <>
                <div className="net-worth">{fmtMoney(summary.netWorth)}</div>
                <div className="fin-row">
                  <span className="label">This Month</span>
                  <span className={`value ${summary.monthChange >= 0 ? "positive" : "negative"}`}>
                    {summary.monthChange >= 0 ? "+" : "âˆ’"}${Math.abs(summary.monthChange).toFixed(0)}
                  </span>
                </div>
              </>
            ) : (
              <div className="net-worth" style={{ opacity: 0.4, fontSize: "1.2rem" }}>Loadingâ€¦</div>
            )}
            {recentTx?.slice(0, 2).map((tx) => (
              <div className="fin-row" key={tx.id}>
                <span className="label">{tx.name}</span>
                <span className={`value ${tx.amount >= 0 ? "positive" : "negative"}`}>
                  {fmtMoney(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Calendar + Tasks row (portrait: side-by-side; landscape: absolute) */}
        <div className="home-row-mid">
          <div className="panel panel-calendar" onClick={() => navigateTo("calendar")}>
            <ul>
              {todayEvents.map((e, i) => (
                <li key={i}>
                  <span className="cal-time">{e.time.split("â€“")[0].trim()}</span>
                  <span className="cal-title">{e.title}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel panel-tasks" onClick={() => navigateTo("tasks")}>
            <ul>
              {pendingTasks.map((task, i) => (
                <li key={i}>
                  <span className="check" />
                  <span className="task-title">{task.title}</span>
                </li>
              ))}
              {pendingTasks.length === 0 && (
                <li className="task-other"><span className="task-title">All tasks complete!</span></li>
              )}
            </ul>
          </div>
        </div>

        {/* Nav icons */}
        <div className="panel panel-functions">
          {navItems.map(({ page, icon, label }) => (
            <div className="nav-icon" key={page} onClick={() => navigateTo(page)}>
              <i className={`fa-solid ${icon}`} />
              <span className="icon-label">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SUB PAGE CONTAINER */}
                    <div 
                      ref={subRef} 
                      style={{ 
                        position: "absolute",
                        display: currentPage !== "home" || transitioning ? "block" : "none" 
                      }}
                    >
                      {subPage === "weather" && <WeatherPage onBack={() => navigateTo("home")} />}
                      {subPage === "calendar" && <CalendarPage onBack={() => navigateTo("home")} />}
                      {subPage === "tasks" && <TasksPage onBack={() => navigateTo("home")} />}
                      {subPage === "news" && <NewsPage onBack={() => navigateTo("home")} />}
                      {subPage === "map" && <MapPage onBack={() => navigateTo("home")} />}
                      {subPage === "finance" && <FinancePage onBack={() => navigateTo("home")} />}
                    </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <PortalApp />
    </QueryClientProvider>
  );
}