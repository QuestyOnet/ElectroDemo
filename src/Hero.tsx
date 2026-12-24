import { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { model, photos, rental, type Copy } from "./content";
import Street from "./Street";
import NightDetails from "./NightDetails";
export function Book({ t }: { t: Copy }) {
  return (
    <a className="cta" href="#rates">
      <span>{t.book}</span>
      <span className="shortBook">Тарифы</span>
      <ArrowDown size={18} />
    </a>
  );
}
export const reveal = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7 } },
};
function RunningDog() {
  return (
    <div className="dogPath" aria-hidden="true">
      <svg className="dog" viewBox="0 0 140 86">
        <ellipse cx="70" cy="79" rx="43" ry="3" fill="#060503" opacity=".7" />
        <g className="stride" fill="#241910" stroke="#ad8054" strokeWidth=".85">
          {[0, 1].map((side) => (
            <g key={side} className={side ? "near" : "far"}>
              <path
                className="fore"
                d="M43 32Q39 42 46 53L40 72L34 73Q30 79 44 77L54 53L56 35Z"
              />
              <path
                className="hind"
                d="M91 31Q79 43 85 51L100 61L94 72L88 73Q84 79 98 77L107 59L99 49Q114 33 91 31Z"
              />
            </g>
          ))}
          <path d="M100 29 Q116 26 124 15 Q135 5 132 18 Q120 36 102 37Z" />
          <path d="M19 19L29 5L32 20Q44 21 51 27C68 31 89 21 102 29Q113 37 102 46Q95 48 86 43C68 40 56 56 43 46L28 34L14 34L5 27L18 24Z" />
          <path d="M29 22L37 10L36 26Z" />
          <circle cx="23" cy="24" r="1.5" fill="#fff" />
          <path d="M40 23L32 38" stroke="#ff944d" strokeWidth="3" />
        </g>
      </svg>
    </div>
  );
}
// Coordinates in the clear sky of each 1536 × 1024 photograph.
const skies = [
  [
    [599, 70],
    [624, 102],
    [650, 117],
    [670, 72],
    [691, 104],
    [713, 58],
    [741, 92],
    [755, 124],
    [716, 139],
    [765, 65],
    [617, 86],
    [683, 129],
    [805, 219],
    [777, 241],
    [747, 274],
    [815, 254],
    [773, 295],
    [843, 205],
    [784, 268],
  ],
  [
    [987, 61],
    [965, 83],
    [983, 118],
    [946, 134],
    [931, 108],
    [918, 156],
    [963, 159],
    [927, 187],
    [910, 220],
    [958, 113],
    [984, 90],
    [1005, 49],
    [947, 72],
  ],
];
function Stars({ index }: { index: number }) {
  return (
    <svg className="stars" aria-hidden="true" viewBox="0 0 1536 1024">
      {skies[index].map(([x, y], i) => (
        <g key={i} opacity={0.35 + ((i * 13) % 11) / 22}>
          {i % 5 === 1 && <circle cx={x} cy={y} r={3.5} opacity={0.12} />}
          <circle
            cx={x}
            cy={y}
            r={i % 5 === 1 ? 1.65 : 0.75 + (i % 4) * 0.17}
            style={{ animationDelay: -i * 1.17 + "s" }}
          />
        </g>
      ))}
    </svg>
  );
}
function ScenePhoto({ src, alt }: { src: string; alt: string }) {
  const photo = useRef<HTMLImageElement>(null);
  const layer = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const image = photo.current;
    if (
      !image ||
      !window.Worker ||
      !window.OffscreenCanvas ||
      !window.createImageBitmap
    )
      return;
    const canvas = layer.current!;
    let worker: Worker | undefined;
    const resize = new ResizeObserver(() => {
      canvas.hidden = image.clientWidth * window.devicePixelRatio <= 1536;
      if (canvas.hidden || worker) return;
      const task = new Worker(new URL("./detail.worker.ts", import.meta.url), {
        type: "module",
      });
      worker = task;
      task.onmessage = ({ data }: MessageEvent<ImageBitmap>) => {
        canvas.width = data.width;
        canvas.height = data.height;
        canvas.getContext("2d")?.drawImage(data, 0, 0);
        data.close();
        task.terminate();
      };
      image
        .decode()
        .then(() => createImageBitmap(image))
        .then((bitmap) => {
          if (!worker) bitmap.close();
          else task.postMessage({ bitmap, scale: 1.5 }, [bitmap]);
        })
        .catch(() => task.terminate());
    });
    resize.observe(image);
    return () => {
      resize.disconnect();
      worker?.terminate();
      worker = undefined;
    };
  }, [src]);
  return (
    <>
      <img
        ref={photo}
        draggable={false}
        fetchPriority="high"
        src={src}
        alt={alt}
      />
      <canvas className="sceneDetail" aria-hidden="true" ref={layer} />
    </>
  );
}
export function Hero({ t, phone }: { t: Copy; phone: boolean }) {
  const [index, select] = useState(0);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      entry.target.classList.toggle("offscreen", !entry.isIntersecting),
    );
    observer.observe(document.getElementById("home")!);
    return () => observer.disconnect();
  }, []);
  const [lights, setLights] = useState([true, true]);
  const [lit, setLit] = useState(true);
  const [flashes, setFlashes] = useState(0);
  const touch = useRef<[number, number] | null>(null);
  function step(direction: number) {
    select((current) => (current + photos.length + direction) % photos.length);
  }
  const { scrollY } = useScroll(),
    y = useTransform(scrollY, [0, 900], [0, 48]),
    reduce = useReducedMotion();
  return (
    <section id="home">
      <div className="sceneFade">
        <motion.div
          onTouchStart={(e) => {
            touch.current =
              e.touches.length === 1
                ? [e.touches[0].clientX, e.touches[0].clientY]
                : null;
          }}
          onTouchCancel={() => {
            touch.current = null;
          }}
          onTouchEnd={(e) => {
            if (!touch.current) return;
            const x = e.changedTouches[0].clientX - touch.current[0],
              y = e.changedTouches[0].clientY - touch.current[1];
            touch.current = null;
            if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) {
              step(x < 0 ? 1 : -1);
            }
          }}
          className="visual"
          style={{ y: reduce ? 0 : y }}
        >
          <AnimatePresence>
            <motion.div
              className={"frame frame-" + index}
              key={index}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.55 }}
            >
              <ScenePhoto src={photos[index]} alt={t.alt[index]} />
              <Stars index={index} />
              {index === 0 && (
                <>
                  <span aria-hidden="true" className="streetShade" />
                  <Street flashes={lit ? flashes : 0} />
                  <RunningDog />
                  <a
                    href="#rates"
                    className="seatLink"
                    aria-label="Выбрать тариф"
                  />
                </>
              )}
              {lights.map((on, i) => (
                <div className={"post post" + i} key={i}>
                  <button
                    type="button"
                    aria-label={i ? "Средний фонарь" : "Ближний фонарь"}
                    aria-pressed={on}
                    title={on ? "Выключить фонарь" : "Включить фонарь"}
                    onClick={() =>
                      setLights((prev) => prev.map((v, j) => (j === i ? !v : v)))
                    }
                  />
                  <div aria-hidden="true" />
                </div>
              ))}
              {index === 0 && (
                <>
                  <div aria-hidden="true" className="cityLife">
                    <span className="towerDot" />
                    <span className="windowLight" />
                    <span className="ripple" />
                  </div>
                  <button
                    className="headlight"
                    type="button"
                    aria-label="Фара"
                    aria-pressed={lit}
                    title={lit ? "Выключить фару" : "Включить фару"}
                    onClick={() => {
                      if (!lit) setFlashes(n => n + 1);
                      setLit(v => !v);
                    }}
                  />
                  <div aria-hidden="true" className="litLens" />
                  <span className="lamp" aria-hidden="true" />
                  <span className="beam" aria-hidden="true" />
                  <NightDetails lights={lights} lit={lit} />
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
      <motion.div
        className="copy"
        initial={reduce ? false : "hidden"}
        animate="show"
        transition={{ staggerChildren: 0.12 }}
      >
        <motion.div variants={reveal} className="eyebrow">
          <span>
            {t.tag} • {t.city}
          {!phone && <a className="heroAddress" href="#collection">{t.address}</a>}
          </span>
        </motion.div>
        <h1>
          {t.headline.map((line, index) => (
            <motion.span key={line} variants={reveal}>
              {index > 0 && " "}
              {line}
              {line === t.headline[2] && (
                <svg
                  className="ink"
                  aria-hidden="true"
                  viewBox="0 0 400 28"
                  fill="currentColor"
                >
                  <path d="M2 21Q100 1 270 4Q369 4 397 11C282 6 139 12 13 24L20 21Z" />
                  <path
                    opacity=".74"
                    d="M74 24Q204 6 359 13Q200 12 74 24M285 3L374 6L345 5Z"
                  />
                </svg>
              )}
            </motion.span>
          ))}
        </h1>
        <motion.p variants={reveal}>
          {model} · <strong>{rental.daily} ₽ в день</strong>
          <br />
          {t.intro}
        </motion.p>
        <motion.div variants={reveal} className="actions">
          {!phone && <Book t={t} />}
          <a href="#bikes" className={phone ? "cta" : undefined}>
            {t.explore}
            <ArrowDown size={16} />
          </a>
        </motion.div>
      </motion.div>
      <div className="base">
        <a href="#bikes" className="scroll">
          <ArrowDown size={18} />
          {t.down}
        </a>
        <div className="gallery">
          <div className="counter" aria-live="polite">
            0{index + 1}
            <div>
              <span
                style={{
                  width: 100 / photos.length + "%",
                  transform: "translateX(" + index * 100 + "%)",
                }}
              />
            </div>
            0{photos.length}
          </div>
          {[ArrowLeft, ArrowRight].map((Icon, i) => (
            <button
              key={i}
              aria-label={i ? t.next : t.prev}
              onClick={() => {
                step(i ? 1 : -1);
              }}
            >
              <Icon size={20} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
