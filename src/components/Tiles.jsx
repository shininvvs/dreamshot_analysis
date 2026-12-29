export default function Tiles({ items, onSelect }) {
  return (
    <div className="tiles">
      {items.map(({ key, cls, label }) => (
        <button type="button" key={key} className={`tile ${cls}`} onClick={onSelect && (() => onSelect(key))}>{label}</button>
      ))}
    </div>
  )
}
