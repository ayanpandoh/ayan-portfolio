import { RankDemo } from "../listed/RankDemo";

/** The home page version: a real screen beside one working comparison. */
export function Listed() {
  return (
    <div className="lh">
      <div className="lh-screen">
        <img src="/listed/screens/feed.webp" alt="Listed home screen with a recommendation and friends’ activity" width={603} height={1311} loading="lazy" />
      </div>
      <RankDemo compact />
    </div>
  );
}
