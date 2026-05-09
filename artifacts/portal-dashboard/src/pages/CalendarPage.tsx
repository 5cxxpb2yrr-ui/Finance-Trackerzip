import { calendarEvents as ev } from "../data/mockData";

const today = new Date();
const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);

const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

interface Props { onBack: () => void; }

export default function CalendarPage({ onBack }: Props) {
  return (
    <div className="page page-calendar active" id="page-calendar">
      <div className="bg" />
      <div className="overlay" />
      <button className="back-btn" onClick={onBack}>
        <i className="fa fa-chevron-left" /> Home
      </button>
      <div className="page-title">Calendar</div>

      <div className="panels-wrap">
        <div className="panel fin-card panel-calendar">
          <div className="cal-header">
            <div className="cal-day">Today</div>
            <div className="cal-date">{fmt(today)}</div>
          </div>
          <ul className="cal-events">
            {ev.today.map((e, i) => (
              <li key={i}>
                <span className="ev-time">{e.time}</span>
                <span className="ev-title">{e.title}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel fin-card panel-calendar">
          <div className="cal-header">
            <div className="cal-day">Tomorrow</div>
            <div className="cal-date">{fmt(tomorrow)}</div>
          </div>
          <ul className="cal-events">
            {ev.tomorrow.map((e, i) => (
              <li key={i}>
                <span className="ev-time">{e.time}</span>
                <span className="ev-title">{e.title}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
