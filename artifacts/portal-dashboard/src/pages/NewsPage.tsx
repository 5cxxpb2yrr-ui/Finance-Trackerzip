import { news } from "../data/mockData";

interface Props { onBack: () => void; }

export default function NewsPage({ onBack }: Props) {
  const big = news.slice(0, 4);
  const small = news.slice(2);

  return (
    <div className="page page-news active" id="page-news">
      <div className="bg" />
      <div className="overlay" />
      <button className="back-btn" onClick={onBack}>
        <i className="fa fa-chevron-left" /> Home
      </button>
      <div className="page-title">News</div>

      <div className="news-wrap">
        <div className="panel panel-news-big">
          <div className="news-header"><i className="fa fa-newspaper" style={{ marginRight: 6 }} />Top Stories</div>
          <ul className="big-stories">
            {big.map((n, i) => (
              <li key={i}>
                <div className="news-source">{n.source}</div>
                <div className="news-title">{n.title}</div>
                <div className="news-desc">{n.desc}</div>
                <div className="news-time">{n.time}</div>
              </li>
            ))}
          </ul>
        </div>
        <div className="panel panel-news-small">
          <div className="news-header"><i className="fa fa-rss" style={{ marginRight: 6 }} />Latest</div>
          <ul className="small-stories">
            {small.map((n, i) => (
              <li key={i}>
                <div className="news-source">{n.source}</div>
                <div className="news-title">{n.title}</div>
                <div className="news-time">{n.time}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
