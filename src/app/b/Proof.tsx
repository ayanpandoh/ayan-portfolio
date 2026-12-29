/** A ruled line of results: the numbers worth reading before anything else. */
export function Proof({ items, note }: { items: [value: string, label: string][]; note?: string }) {
  return (
    <div className="proof">
      <ul>
        {items.map(([value, label]) => (
          <li key={label}>
            <b>{value}</b> <span>{label}</span>
          </li>
        ))}
      </ul>
      {note && <p>{note}</p>}
    </div>
  );
}
