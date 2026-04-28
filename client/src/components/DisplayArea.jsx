export default function DisplayArea({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="display-area">
      {items.map((item, idx) => (
        <div key={idx} className="display-card">
          <span className="display-card-tag">{item.type}</span>
          <p className="display-card-text">{item.text}</p>
        </div>
      ))}
    </div>
  );
}
