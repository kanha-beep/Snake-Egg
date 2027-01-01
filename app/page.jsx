"use client";
import { useEffect, useRef, useState } from "react";
import { initial, steer, tick } from "../shared/game";
import { scene } from "../shared/scene";
const keys = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
};
export default function Game() {
  const [game, setGame] = useState(() => ({ current: initial(false), history: [] }));
  const s = game.current;
  const [pulse, setPulse] = useState(0);
  const [name, setName] = useState(""),
    [message, setMessage] = useState("");
  const start = useRef(null);
  useEffect(() => {
    setGame({ current: initial(), history: [] });
  }, []);
  const move = (d) =>
    setGame((v) => {
      const next = steer(v.current, d);
      if (next === v.current) return v;
      const result = tick(next);
      if (result.body === v.current.body) return v;
      return { current: result, history: [...v.history, v.current] };
    });
  const undo = () =>
    setGame((v) =>
      v.history.length
        ? {
            current: v.history[v.history.length - 1],
            history: v.history.slice(0, -1),
          }
        : v,
    );
  useEffect(() => {
    const key = (e) => {
      if (e.repeat) return;
      if (
        ["INPUT", "TEXTAREA", "SELECT"].includes(e.target?.tagName) ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      )
        return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === "z") {
        e.preventDefault();
        undo();
        return;
      }
      if (keys[k]) {
        e.preventDefault();
        move(keys[k]);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!s.burst) return;
    const timer = setTimeout(() => {
      setGame({ current: initial(), history: [] });
      setMessage("");
    }, 750);
    return () => clearTimeout(timer);
  }, [s.burst]);
  useEffect(() => {
    if (!s.won) return;
    const t = setInterval(() => setPulse((p) => (p + 0.08) % 1), 80);
    return () => clearInterval(t);
  }, [s.won]);
  function end(e) {
    if (!start.current) return;
    const t = e.changedTouches[0],
      x = t.clientX - start.current[0],
      y = t.clientY - start.current[1];
    if (Math.max(Math.abs(x), Math.abs(y)) > 18)
      move(
        Math.abs(x) > Math.abs(y)
          ? x > 0
            ? "right"
            : "left"
          : y > 0
            ? "down"
            : "up",
      );
    start.current = null;
  }
  async function save(e) {
    e.preventDefault();
    try {
      const r = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, eggs: s.score, won: s.won }),
      });
      if (!r.ok) throw new Error("Could not save score.");
      setMessage("Score saved.");
    } catch (err) {
      setMessage(err.message);
    }
  }
  return (
    <main className="fixed top-[1rem]">
      <header>
        <div>
          <small>ARCADE / 01</small>
          <h1>Heart Snake</h1>
        </div>
        <div className="score">
          EGG{" "}
          <b>
            {s.burst ? "Egg burst" : s.delivered ? "Delivered" : s.carrying ? "On snake" : "On ground"}
          </b>
        </div>
      </header>
      <section
        className="board"
        onTouchStart={(e) =>
          (start.current = [e.touches[0].clientX, e.touches[0].clientY])
        }
        onTouchEnd={end}
        dangerouslySetInnerHTML={{ __html: scene(s, pulse, game.history[game.history.length - 1]) }}
      />
      {(s.won || s.lost) && (
        <p className="status">{s.won ? "Heart collected!" : "Try again!"}</p>
      )}
      <div className="actions">
        <button onClick={undo} disabled={!game.history.length}>
          Undo move
        </button>
        <button
          onClick={() => {
            setGame({ current: initial(), history: [] });
            setPulse(0);
            setMessage("");
          }}
        >
          Restart
        </button>
      </div>
      {(s.won || s.lost) && (
        <form className="actions" onSubmit={save}>
          <input
            aria-label="Player name"
            placeholder="Player name"
            required
            maxLength={24}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button disabled={message === "Score saved."}>Save score</button>
          <span role="status">{message}</span>
        </form>
      )}
      <div className="pad">
        {["up", "left", "down", "right"].map((d) => (
          <button key={d} className={d} aria-label={d} onClick={() => move(d)}>
            {{ up: "↑", left: "←", down: "↓", right: "→" }[d]}
          </button>
        ))}
      </div>
      <p className="hint">
        Move one step per input. Press Z or tap Undo move to reverse a step.
        Deliver the egg to the yellow plate, then reach the heart.
      </p>
    </main>
  );
}
