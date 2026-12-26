/** Film posters drawn for this site. */
export function Art({ id }: { id: "memento" | "prestige" | "interstellar" | "hunting" }) {
  return (
    <svg viewBox="0 0 100 150" aria-hidden>
      {id === "memento" && (
        <>
          <rect width="100" height="150" fill="#1d3b45" />
          <g transform="rotate(-9 50 62)">
            <rect x="20" y="24" width="60" height="72" fill="#f1e8d6" />
            <rect x="25" y="29" width="50" height="48" fill="#3b6470" />
            <circle cx="50" cy="48" r="11" fill="#d9a878" />
            <path d="M32 77Q50 52 68 77Z" fill="#a8452f" />
          </g>
        </>
      )}
      {id === "prestige" && (
        <>
          <rect width="100" height="150" fill="#5a1c1f" />
          <path d="M50 0L86 112H14Z" fill="#e1a54d" opacity=".22" />
          <path d="M33 56H67V96H33Z M20 95H80V104H20Z" fill="#120d0c" />
          <path d="M33 86H67V91H33Z" fill="#b73b31" />
        </>
      )}
      {id === "interstellar" && (
        <>
          <rect width="100" height="150" fill="#0d1017" />
          {[[12, 18], [80, 12], [90, 88], [18, 100], [68, 34], [30, 40]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r=".9" fill="#f1e8d6" />
          ))}
          <ellipse cx="50" cy="66" rx="46" ry="9" fill="none" stroke="#f08a3c" strokeWidth="4" />
          <circle cx="50" cy="66" r="21" fill="#04050a" stroke="#ffd08a" strokeWidth="2.5" />
          <path d="M6 69Q50 84 94 69" fill="none" stroke="#ffd08a" strokeWidth="2" />
        </>
      )}
      {id === "hunting" && (
        <>
          {/* Shapes run past the frame so the wide screen can show the whole park. */}
          <rect x="-150" y="-10" width="400" height="170" fill="#c9793f" />
          <circle cx="76" cy="30" r="12" fill="#f6d9a0" />
          <path d="M-150 76Q-100 52 -60 70Q-30 48 4 68Q22 56 40 72H150Q170 54 196 68Q220 58 250 70V90H-150Z" fill="#8f4f2c" />
          <rect x="-150" y="76" width="400" height="22" fill="#54727a" />
          <path d="M64 80H88M68 85H84M72 90H80M-40 84H-18M130 88H156" stroke="#f6d9a0" strokeWidth="1.2" />
          <rect x="-150" y="98" width="400" height="62" fill="#4d5a37" />
          <g fill="#241610">
            <circle cx="38" cy="73" r="6.5" />
            <path d="M27 104Q27 81 38 81Q49 81 49 104Z" />
            <circle cx="62" cy="75" r="6.5" />
            <path d="M51 104Q51 83 62 83Q73 83 73 104Z" />
            <path d="M16 91H84V95H16Z M16 98H84V102H16Z M15 105H85V110H15Z M21 89H25V126H21Z M75 89H79V126H75Z" />
          </g>
        </>
      )}
    </svg>
  );
}
