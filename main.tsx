import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { route, order, frames, follow, first } from "./journey";

import {
  chapters,
  projects,
  library,
  notes,
  mind,
  hardware,
  thoughts,
} from "./content";
import { Lab } from "./Lab";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/400.css";
import "./style.css";

const github = "https://github.com/Jeevamoorthy";
let audio: AudioContext | undefined;
function ping(i: number) {
  if (!audio) return;
  const o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime;
  o.frequency.value = 220 * 2 ** (i / 12);
  g.gain.value = 0.045;
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(t + 0.6);
}
const number = (n: number) => String(n + 1).padStart(2, "0");
function App() {
  const [stop, set] = useState(0),
    page = route[stop].page,
    [menu, toggle] = useState(false),
    [sound, mute] = useState(false),
    [, refresh] = useState(0),
    [fallback, fail] = useState(false);
  function update(i: number, patch: Partial<(typeof frames)[number]>) {
    Object.assign(frames[i], patch);
    refresh((v) => v + 1);
  }
  const adjacent = (direction: number) =>
    travel(
      direction > 0
        ? Math.floor(scrollY / innerHeight + 0.005) + 1
        : Math.ceil(scrollY / innerHeight - 0.005) - 1,
    );
  const go = (chapter: number) => travel(first(chapter));
  const travel = (i: number) => {
    toggle(false);
    window.scrollTo({
      top: Math.min(route.length - 1, Math.max(0, i)) * innerHeight,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };
  useEffect(() => {
    import("./scene")
      .then((m) => m.mount(document.querySelector("canvas")!))
      .catch(() => fail(true));
    return follow(set);
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
      if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key)) {
        e.preventDefault();
        adjacent(["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : -1);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [stop]);
  return (
    <main className={"p" + page + ([4, 5].includes(page) ? "" : " dark")}>
      <canvas aria-label="Interactive geometry. Drag horizontally to rotate." />
      <header>
        <button className="brand" onClick={() => go(0)}>
          <i />
          AETHER
        </button>
        <button
          className="sound"
          aria-pressed={sound}
          onClick={() => {
            if (sound) {
              audio?.close();
              audio = undefined;
            } else {
              audio = new AudioContext();
              ping(5);
            }
            mute(!sound);
          }}
        >
          <span>
            {[5, 12, 19, 10, 15, 7].map((v, i) => (
              <b key={i} style={{ height: v }} />
            ))}
          </span>
          Sound {sound ? "on" : "off"}
        </button>
        <button
          className="menu"
          aria-expanded={menu}
          onClick={() => toggle(!menu)}
        >
          {menu ? "Close" : "Index"} <em />
        </button>
      </header>
      {route.map(({ page, title }, index) => {
        const { step, n, open } = frames[index],
          data = [[], mind, hardware, projects, thoughts, notes, []][page],
          item = data[step];
        const select = (step: number) => update(index, { step });
        const tick = (n: number) => update(index, { n });
        const expand = (open: boolean) => update(index, { open });
        const next = () => {
          select((step + 1) % data.length);
          ping(step);
        };
        return (
          <div
            key={title}
            className={
              "panel p" +
              page +
              ([4, 5].includes(page) ? " paper" : " dark") +
              (page === 3 ? " physical" : "") +
              (index === stop ? " current" : "")
            }
            data-stop={index}
          >
            {fallback && [0, 1, 2, 6].includes(page) && (
              <div className="fallback">{layers()}</div>
            )}
            <section key={page + "-" + step} aria-label={chapters[page]}>
              <small className="eyebrow">
                <b /> {number(page)}　/　{chapters[page]}
                {page === 3 && "　·　" + number(index - 3) + " / 05"}
              </small>
              {page === 0 ? (
                <>
                  <h1>
                    JEEVA M<span>.</span>
                  </h1>
                  <h2>Engineering the unseen.</h2>
                  <p>
                    Artificial Intelligence <i>/</i> Systems <i>/</i>{" "}
                    Computational Experiments
                  </p>
                </>
              ) : page === 6 ? (
                <>
                  <h3>
                    There is always another system to build<span>.</span>
                  </h3>
                  <strong>Jeeva M</strong>
                  <small>
                    AI / ML Engineering · Software · Computational Systems
                  </small>
                  <p>Coimbatore, India</p>
                  <div className="links">
                    <a href="mailto:jeevamiofficial@gmail.com">Email ↗</a>
                    <a href={github}>GitHub ↗</a>
                    <a href="https://linkedin.com/in/jeeva-m-i">LinkedIn ↗</a>
                    <a href="/Jeeva.pdf">Résumé ↗</a>
                  </div>
                </>
              ) : (
                <>
                  <h3>
                    {item[0].replace(/\.$/, "")}
                    <span>.</span>
                  </h3>
                  {page === 5 && <small>{item[1]}</small>}
                  <p>{item[page === 5 ? 2 : 1]}</p>
                  {page === 3 && (
                    <>
                      <small>
                        {item[3]}　/　{item[2]}
                      </small>
                      {item[5] && <a href={github + "/" + item[5]}>Source ↗</a>}
                    </>
                  )}
                  {page !== 5 && page !== 3 && (
                    <button className="action" onClick={next}>
                      {number(step)} / 0{data.length}　 Next{" "}
                      {["", "topology", "layer", "project", "note"][page]}　 →
                    </button>
                  )}
                </>
              )}
            </section>
            {page === 0 && (
              <button className="figure" onClick={() => expand(!open)}>
                <u>{open ? "−" : "+"}</u> FIG. 01　/　 AETHER CORE
              </button>
            )}
            {page === 1 && (
              <small className="figure">126 NODES　/　 SIMULATION</small>
            )}
            {page === 2 && (
              <button
                className="pip"
                aria-pressed={open}
                onClick={() => expand(!open)}
              >
                {layers(step, open)}
                <small>
                  {open ? "Collapse" : "Explode"}　 {open ? "−" : "+"}
                </small>
              </button>
            )}
            {page === 3 && (
              <>
                <Lab id={step} n={n} next={() => tick(n + 1)} />
                <div className="tabs">
                  {order.map((i, rank) => (
                    <button
                      key={i}
                      title={projects[i][0]}
                      aria-label={projects[i][0]}
                      className={step === i ? "active" : ""}
                      onClick={() => {
                        travel(3 + rank);
                        tick(0);
                      }}
                    >
                      {number(rank)}
                    </button>
                  ))}
                </div>
              </>
            )}
            {page === 4 && (
              <aside>
                “
                {
                  [
                    "Where does the time go?",
                    "What fits in memory?",
                    "What did the test miss?",
                  ][step]
                }
                ”
                <small>
                  Jeeva M　 /　 B.Tech AI & Data Science
                  <br />
                  Bannari Amman Institute of Technology · 2023–2027
                </small>
              </aside>
            )}
            {page === 5 && (
              <article>
                {notes.map((x, i) => (
                  <button
                    key={i}
                    className={step === i ? "active" : ""}
                    onClick={() => select(i)}
                  >
                    <small>{number(i)}</small>
                    {x[0]}
                    <span>↗</span>
                  </button>
                ))}
                <div className="library">
                  <small>Project sources</small>
                  {library.map(([title, path]) => (
                    <a key={path} href={github + "/" + path}>
                      {title} ↗
                    </a>
                  ))}
                </div>
              </article>
            )}
          </div>
        );
      })}
      {route.slice(1, 8).map((r, i) => (
        <svg
          key={r.title}
          className="bridge"
          aria-hidden="true"
          viewBox="0 0 800 500"
          preserveAspectRatio="none"
          style={{ "--boundary": i + 1 } as React.CSSProperties}
        >
          {Array.from({ length: 20 }, (_, j) => {
            const k = j === 19 ? 0 : (j - 9) * 7,
              sign = i % 2 ? -1 : 1;
            return (
              <path
                key={j}
                pathLength="1"
                d={`M400 -10 C${400 + sign * 460 + k * 2} 170 ${410 - sign * 440 + k} 340 400 510`}
              />
            );
          })}
        </svg>
      ))}
      <footer>
        <div className="distance" />
        <button
          className="scroll"
          onClick={() => (page === 6 ? travel(0) : adjacent(1))}
        >
          <u>{page === 6 ? "↑" : "↓"}</u>
          <span>
            {page === 6
              ? "Back to entry"
              : stop === 0
                ? "Scroll to explore"
                : route[stop + 1].title}
          </span>{" "}
        </button>
        <nav>
          {chapters.map((c, i) => (
            <button
              title={c}
              aria-label={c}
              className={i === page ? "active" : ""}
              onClick={() => go(i)}
              key={c}
            />
          ))}
        </nav>
        <small>
          {number(stop)}　<i>/　11</i>
        </small>
        <button
          className="arrow"
          aria-label="Previous destination"
          disabled={!page}
          onClick={() => adjacent(-1)}
        >
          ←
        </button>
        <button
          className="arrow"
          aria-label="Next destination"
          disabled={page === 6}
          onClick={() => adjacent(1)}
        >
          →
        </button>
      </footer>
      {menu && (
        <div className="index">
          {chapters.map((c, i) => (
            <button
              className={i === page ? "active" : ""}
              key={c}
              onClick={() => go(i)}
            >
              <small>{number(i)}</small>
              {c}
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
function layers(active = 2, open = false) {
  return (
    <div className="stack">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <i
          key={i}
          className={5 - i === active ? "lit" : ""}
          style={{ top: i * (open ? 14 : 9) + 8 + "%" }}
        />
      ))}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
