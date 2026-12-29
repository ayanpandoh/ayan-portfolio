"use client";
import { useState } from "react";
import { Tabs } from "./Tabs";

const SHEETS = [
  { id: "bytetrack", name: "ByteTrack", note: "Before. Numbers climb into the 800s as players are lost and counted again." },
  { id: "botsort", name: "BoT-SORT", note: "After, with camera motion compensation, a longer buffer and a field mask. Numbers stay under 250." },
];

const TRACKERS = [
  ["ByteTrack, as first configured", "438", "7 frames"],
  ["BoT-SORT with camera motion compensation", "305", "15 frames"],
  ["plus a 90-frame missed-detection buffer", "272", "17 frames"],
];

const MODELS = [
  ["Route templates", "36.2%"],
  ["Dynamic time warping", "31.7%"],
  ["Random forest", "59.1%"],
  ["GRU (one layer, 48 hidden)", "61.6%"],
];

export function RouteStudy() {
  const [frame, setFrame] = useState(0);
  const at = `${(frame % 3) * 50}% ${Math.floor(frame / 3) * 50}%`;
  return (
    <Tabs
      label="RouteVision case study"
      tabs={[
        [
          "Tracking: before and after",
          <>
            <p className="lead">
              A route is only as long as the track under it. The same detections went through both trackers; scrub and watch
              the ID on each box.
            </p>
            <div className="versus">
              {SHEETS.map((s) => (
                <figure key={s.id}>
                  <div
                    className="versus-frame"
                    role="img"
                    aria-label={`${s.name} track IDs at frame ${400 + frame * 15}`}
                    style={{ backgroundImage: `url(/demo/tracking/${s.id}.webp)`, backgroundPosition: at }}
                  />
                  <figcaption>
                    <b>{s.name}.</b> {s.note}
                  </figcaption>
                </figure>
              ))}
            </div>
            <label className="versus-scrub">
              <span>Frame {400 + frame * 15}</span>
              <input type="range" min={0} max={8} value={frame} onChange={(e) => setFrame(+e.target.value)} />
            </label>
            <table>
              <caption>Video tracking, one 943-frame clip</caption>
              <thead>
                <tr>
                  <th scope="col">Setup</th>
                  <th scope="col">Tracks</th>
                  <th scope="col">Median length</th>
                </tr>
              </thead>
              <tbody>
                {TRACKERS.map(([name, tracks, length]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{tracks}</td>
                    <td>{length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="note">
              Longer, fewer tracks are not proof of accuracy: there are no identity labels for this clip, and duplicate IDs
              still happen. By eye, the players who stay easy to follow keep one ID under both trackers; the difference is
              mostly in short-lived tracks. The first row ran ByteTrack with its low-score second pass switched off; with it on, the median
              was 10 frames. The “after” images also apply a field mask, which the table does not. Footage: <i>Kickoff Baker v Benedictine 2014</i> by Paulmcdonald,{" "}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, via Wikimedia Commons (a different
              clip from the demo above).
            </p>
          </>,
        ],
        [
          "Route classification",
          <>
            <p className="lead">
              A separate problem with separate data: the classifier learns from NFL player tracking coordinates, not from
              video. It sorts a finished route into one of 12 types.
            </p>
            <dl className="measured">
              <div>
                <dt>63.1%</dt>
                <dd>accuracy on 5,309 routes from 16 games the model never saw (macro F1 0.588)</dd>
              </div>
              <div>
                <dt>4,226</dt>
                <dd>routes from Week 1 of the 2018 season to train and test on, split by game</dd>
              </div>
            </dl>
            <table>
              <caption>Held-out games from the training week</caption>
              <tbody>
                {MODELS.map(([name, accuracy]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{accuracy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="note">
              It needs most of the route: given only the first half, macro F1 falls to 0.16. These numbers say nothing about
              accuracy on tracks taken from video.
            </p>
          </>,
        ],
      ]}
    />
  );
}
