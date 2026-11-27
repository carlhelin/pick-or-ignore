import { useEffect, useState } from "react";
import { Game } from "./components/Game";
import { loadGameData } from "./data";
import type { GameData } from "./types";

interface AppProps {
  loader?: () => Promise<GameData>;
  random?: () => number;
}

type LoadState =
  | { status: "loading" }
  | { status: "ready"; data: GameData }
  | { status: "failed" };

/** Loads the game data, then shows the game or a friendly error (PRD-UX-003). */
export function App({ loader = loadGameData, random = Math.random }: AppProps) {
  const [load, setLoad] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    loader()
      .then((data) => {
        if (active) setLoad({ status: "ready", data });
      })
      .catch((reason: unknown) => {
        console.error("Could not load Pick or Ignore data.", reason);
        if (active) setLoad({ status: "failed" });
      });
    return () => {
      active = false;
    };
  }, [loader]);

  if (load.status === "failed") {
    return (
      <main className="screen">
        <section className="error-card" role="alert">
          <h1>Game could not start</h1>
          <p>The spelling words could not be loaded. Please close the game and try again.</p>
        </section>
      </main>
    );
  }

  if (load.status === "loading") {
    return (
      <main className="screen">
        <section className="loading-card" aria-live="polite">Loading Pick or Ignore…</section>
      </main>
    );
  }

  return <Game data={load.data} random={random} />;
}
