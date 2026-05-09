interface Props { onBack: () => void; }

export default function MapPage({ onBack }: Props) {
  return (
    <div className="page page-map active" id="page-map">
      <div className="bg" />
      <div className="map-overlay" />
      <button className="back-btn" onClick={onBack}>
        <i className="fa fa-chevron-left" /> Home
      </button>
      <div className="map-title">Traffic Map</div>
      <div className="map-placeholder">
        <i className="fa fa-map-location-dot" />
        <div>San Francisco, CA</div>
        <div style={{ fontSize: "0.8rem", opacity: 0.6 }}>Live traffic data unavailable in demo</div>
      </div>
    </div>
  );
}
