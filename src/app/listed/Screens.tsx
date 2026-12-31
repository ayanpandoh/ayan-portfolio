"use client";
import { useState } from "react";

const SCREENS = [
  ["feed", "Feed", "Picks with the reason for each one, above what friends just watched and said."],
  ["compare", "Compare", "Two posters and one question. Tie, skip and undo are always in reach."],
  ["reveal", "Placement", "The new title’s rank and score, shown before anything is saved."],
  ["my-rankings", "Rankings", "Every rated title in order. Tap one to compare it again."],
  ["title", "Title", "A preview over wherever you were, with the reason it was suggested."],
  ["profile", "Profile", "Ratings, watch history and genres. Each number opens the entries behind it."],
  ["recap", "Recap", "The month worked out from the diary, ready to share as a card."],
  ["search", "Search", "Films and series together, with a three-title answer to “what tonight?”"],
] as const;

export function Screens() {
  const [at, setAt] = useState(0);
  return (
    <div className="sc">
      <div className="sc-phone">
        {SCREENS.map(([id, name], i) => (
          <img
            key={id}
            src={`/listed/screens/${id}.webp`}
            alt={`Listed ${name} screen`}
            aria-hidden={i !== at}
            data-on={i === at || undefined}
            width={603}
            height={1311}
            loading="lazy"
          />
        ))}
      </div>
      <ul>
        {SCREENS.map(([id, name, line], i) => (
          <li key={id}>
            <button type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
              <strong>{name}</strong>
              <span>{line}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
