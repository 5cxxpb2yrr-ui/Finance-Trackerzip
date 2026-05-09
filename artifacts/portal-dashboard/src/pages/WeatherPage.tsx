import { weatherData as w } from "../data/mockData";

interface Props { onBack: () => void; }

export default function WeatherPage({ onBack }: Props) {
  return (
    <div className="page page-weather active" id="page-weather">
      <div className="bg" />
      <div className="overlay" />
      <button className="back-btn" onClick={onBack}>
        <i className="fa fa-chevron-left" /> Home
      </button>
      <div className="page-title">Weather</div>

      <div className="panel panel-now">
        <div className="main-info">
          <div className="w-icon"><i className="fa fa-cloud-sun" /></div>
          <div className="w-temp">
            <span>{w.temp.high}</span>
            <span className="deg">°F</span>
            <span className="w-sep">/</span>
            <span>{w.temp.low}</span>
            <span className="deg">°F</span>
          </div>
          <div style={{ textAlign: "center", fontSize: "0.9rem", opacity: 0.85, marginTop: 2 }}>{w.condition}</div>
        </div>
        <div className="w-row">
          <div className="info"><i className="fa fa-wind" /><span>{w.wind}</span></div>
          <div className="info"><i className="fa fa-droplet" /><span>{w.humidity}</span></div>
          <div className="info"><i className="fa fa-umbrella" /><span>{w.precip}</span></div>
        </div>
      </div>

      <div className="panel-location">
        <div className="loc-name">{w.location}</div>
        <div className="loc-country">{w.country}</div>
        <div><i className="fa fa-map-marker-alt" /></div>
      </div>

      <div className="panel panel-today">
        {w.today.map((t) => (
          <div className="box" key={t.period}>
            <div className="box-title">{t.period}</div>
            <i className={`fa ${t.icon}`} />
            <div className="box-temp">{t.temp}<span className="deg">°F</span></div>
          </div>
        ))}
      </div>

      <div className="panel panel-forecast">
        {w.forecast.map((f) => (
          <div className="box" key={f.day}>
            <div className="box-day">{f.day}</div>
            <i className={`fa ${f.icon}`} />
            <div className="box-temp">
              {f.high}<span className="deg">°</span>
              <span className="w-sep">/</span>
              {f.low}<span className="deg">°</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
