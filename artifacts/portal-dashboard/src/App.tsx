import { useState, useEffect, useRef, useCallback } from "react";
import gsap from "gsap";
import Clock from "./components/Clock";
import WeatherPage from "./pages/WeatherPage";
import CalendarPage from "./pages/CalendarPage";
import TasksPage from "./pages/TasksPage";
import NewsPage from "./pages/NewsPage";
import MapPage from "./pages/MapPage";
import FinancePage from "./pages/FinancePage";
import {
  weatherData as w,
  calendarEvents as ce,
  tasks as t,
  netWorth as nw,
  transactions,
} from "./data/mockData";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./index.css";

type Page = "home" | "weather" | "calendar" | "tasks" | "news" | "map" | "finance";

const W = 800;

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [subPage, setSubPage] = useState<Page>("weather");
  const [transitioning, setTransitioning] = useState(false);
  const homeRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLDivElement>(null);

  const navigateTo = useCallback(
    (page: Page) => {
      if (transitioning) return;
      if (page === currentPage) return;

      setTransitioning(true);

      if (page !== "home") {
        // Going to a sub-page: slide home out left, sub in from right
        setSubPage(page);
        requestAnimationFrame(() => {
          if (!homeRef.current || !subRef.current) return;
          gsap.set(subRef.current, { x: W });
          gsap.to(homeRef.current, {
            x: -W,
            duration: 0.4,
            ease: "power2.inOut",
          });
          gsap.to(subRef.current, {
            x: 0,
            duration: 0.4,
            ease: "power2.inOut",
            onComplete: () => {
              setCurrentPage(page);
              setTransitioning(false);
            },
          });
        });
      } else {
        // Going home: slide sub out right, home in from left
        requestAnimationFrame(() => {
          if (!homeRef.current || !subRef.current) return;
          gsap.set(homeRef.current, { x: -W });
          gsap.to(subRef.current, {
            x: W,
            duration: 0.4,
            ease: "power2.inOut",
          });
          gsap.to(homeRef.current, {
            x: 0,
            duration: 0.4,
            ease: "power2.inOut",
            onComplete: () => {
              setCurrentPage("home");
              setTransitioning(false);
            },
          });
        });
      }
    },
    [transitioning, currentPage]
  );

  // Init positions
  useEffect(() => {
    if (homeRef.current) gsap.set(homeRef.current, { x: 0 });
    if (subRef.current) gsap.set(subRef.current, { x: W });
  }, []);

  const todayEvents = ce.today.slice(0, 3);
  const pendingTasks = [...t.todo, ...t.shopping].filter((x) => !x.checked).slice(0, 3);
  const txPreview = transactions.slice(0, 2);

  const fmtMoney = (n: number) => {
    const abs = Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
    return (n < 0 ? "−$" : "$") + abs;
  };

  return (
    <div className="portal-container">
      {/* HOME PAGE */}
      <div className="page page-home active" id="page-home" ref={homeRef}>
        <div className="bg" />
        <div className="overlay" />

        <Clock />

        {/* Weather mini */}
        <div className="panel panel-weather" onClick={() => navigateTo("weather")}>
          <div className="location">
            {w.location}, {w.country}
          </div>
          <div className="temp">
            {w.temp.high}
            <span className="degree">°F</span>
          </div>
          <div className="condition">
            <i className="fa fa-cloud-sun" style={{ marginRight: 4 }} />
            {w.condition}
          </div>
        </div>

        {/* Finance mini */}
        <div className="panel panel-finance-mini" onClick={() => navigateTo("finance")}>
          <div className="fin-header">
            <i className="fa fa-chart-line" style={{ marginRight: 4 }} />
            Net Worth
          </div>
          <div className="net-worth">{fmtMoney(nw.total)}</div>
          <div className="fin-row">
            <span className="label">This Month</span>
            <span className={`value ${nw.monthChange >= 0 ? "positive" : "negative"}`}>
              {nw.monthChange >= 0 ? "+" : "−"}${Math.abs(nw.monthChange).toFixed(0)}
            </span>
          </div>
          {txPreview.map((tx, i) => (
            <div className="fin-row" key={i}>
              <span className="label">{tx.name}</span>
              <span className={`value ${tx.amount >= 0 ? "positive" : "negative"}`}>
                {fmtMoney(tx.amount)}
              </span>
            </div>
          ))}
        </div>

        {/* Calendar mini */}
        <div className="panel panel-calendar" onClick={() => navigateTo("calendar")}>
          <ul>
            {todayEvents.map((e, i) => (
              <li key={i}>
                <span className="cal-time">{e.time.split("–")[0].trim()}</span>
                <span className="cal-title">{e.title}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tasks mini */}
        <div className="panel panel-tasks" onClick={() => navigateTo("tasks")}>
          <ul>
            {pendingTasks.map((task, i) => (
              <li key={i}>
                <span className="check" />
                <span className="task-title">{task.title}</span>
              </li>
            ))}
            {pendingTasks.length === 0 && (
              <li className="task-other">
                <span className="task-title">All tasks complete!</span>
              </li>
            )}
          </ul>
        </div>

        {/* Nav icons */}
        <div className="panel panel-functions">
          {(
            [
              { page: "weather" as Page, icon: "fa-cloud-sun", label: "Weather" },
              { page: "calendar" as Page, icon: "fa-calendar-days", label: "Calendar" },
              { page: "map" as Page, icon: "fa-map-location-dot", label: "Map" },
              { page: "tasks" as Page, icon: "fa-square-check", label: "Tasks" },
              { page: "news" as Page, icon: "fa-newspaper", label: "News" },
              { page: "finance" as Page, icon: "fa-chart-line", label: "Finance" },
            ] as { page: Page; icon: string; label: string }[]
          ).map(({ page, icon, label }) => (
            <div className="nav-icon" key={page} onClick={() => navigateTo(page)}>
              <i className={`fa-solid ${icon}`} />
              <span className="icon-label">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SUB PAGE CONTAINER */}
      <div ref={subRef} style={{ position: "absolute" }}>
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
