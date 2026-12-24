import { useEffect, useState, useRef, useLayoutEffect } from "react";
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import "./bike.css";
import { BikeStats } from "./BikeStats";

const sourceSize = 1254;
const cropSize = Math.round(sourceSize / 2.15);
const zoom = sourceSize / cropSize;
// Snap both renderers to the same source pixels to prevent a jump after zoom.
function cropStart(percent: number) {
  return Math.round((sourceSize * percent) / 100 - cropSize / 2);
}
function offset(percent: number) {
  return (
    (((sourceSize - cropSize) / 2 - cropStart(percent)) * 100) / sourceSize
  );
}
const parts = [
  {
    x: 34,
    y: 19,
    title: "Кольцевая фара",
    text: "В центре расположен проектор, по краю проходит световое кольцо",
  },
  {
    x: 66,
    y: 35,
    title: "Длинное сиденье",
    text: "На ровной части сиденья можно сместиться ближе к рулю или дальше от него",
  },
  {
    x: 81,
    y: 52,
    title: "Задняя подвеска",
    text: "Оранжевая пружина смягчает удары, когда заднее колесо проходит неровности",
  },
  {
    x: 29,
    y: 71,
    title: "Дисковый тормоз",
    text: "При торможении колодки внутри оранжевого суппорта сжимают диск",
  },
];

const angles = [
  { title: "Обзор", file: "bike.webp" },
  { title: "Сбоку", file: "bike-side.webp" },
  { title: "Спереди", file: "bike-front.webp" },
  { title: "Сзади", file: "bike-rear.webp" },
];

export default function BikeDetails({ model }: { model: string }) {
  const [angle, setAngle] = useState(0);
  const view = angles[angle];
  return (
    <figure className="bikeDetails">
      {angle === 0 ? (
        <Inspection alt={model + ", вид спереди в три четверти"} />
      ) : (
        <div>
          <div className="inspection alternateView">
            <img key={view.file} src={import.meta.env.BASE_URL + view.file}
              alt={model + ", " + view.title.toLowerCase()} />
          </div>
          <div className="partControls">
            <button type="button" aria-label="Предыдущий ракурс" onClick={() => setAngle(angle - 1)}>
              <ArrowLeft size={18} />
            </button>
            <span aria-live="polite">Визуализация · {view.title}</span>
            <button type="button" aria-label="Следующий ракурс" onClick={() => setAngle((angle + 1) % angles.length)}>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}
      <div className="bikeAngles" role="group" aria-label="Ракурс велосипеда">
        {angles.map(({ title }, i) => (
          <button type="button" key={title} aria-pressed={angle === i} onClick={() => setAngle(i)}>
            {title}
          </button>
        ))}
      </div>
      <BikeStats />
    </figure>
  );
}

function Inspection({ alt }: { alt: string }) {
  const [index, select] = useState(-1);
  const [preview, setPreview] = useState(-1);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const lastPin = useRef<HTMLButtonElement | null>(null);
  const close = useRef<HTMLButtonElement>(null);
  const part = parts[index];
  const photo = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [enhanced, setEnhanced] = useState(false);
  const [settled, setSettled] = useState(false);
  useLayoutEffect(() => {
    setEnhanced(false);
    if (!part) return;
    setSettled(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const fallback = window.setTimeout(() => setSettled(true), 720);
    return () => window.clearTimeout(fallback);
  }, [part]);
  useEffect(() => {
    const image = photo.current;
    if (
      !part ||
      !image ||
      !window.Worker ||
      !window.OffscreenCanvas ||
      !window.createImageBitmap
    )
      return;
    let cancelled = false;
    const worker = new Worker(new URL("./detail.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.onmessage = ({ data }: MessageEvent<ImageBitmap>) => {
      const target = canvas.current;
      if (!cancelled && target) {
        target.width = data.width;
        target.height = data.height;
        const ctx = target.getContext("2d");
        if (ctx) {
          ctx.drawImage(data, 0, 0);
          setEnhanced(true);
        }
      }
      data.close();
      worker.terminate();
    };
    image
      .decode()
      .then(() => {
        if (cancelled) return;
        return createImageBitmap(
          image,
          cropStart(part.x),
          cropStart(part.y),
          cropSize,
          cropSize,
        );
      })
      .then((bitmap) => {
        if (!bitmap) return;
        if (cancelled) bitmap.close();
        else worker.postMessage(bitmap, [bitmap]);
      })
      .catch(() => worker.terminate());
    return () => {
      cancelled = true;
      worker.terminate();
    };
  }, [part]);
  useLayoutEffect(() => {
    if (!lastPin.current) return;
    if (part) close.current?.focus({ preventScroll: true });
    else {
      lastPin.current.focus({ preventScroll: true });
      lastPin.current = null;
    }
  }, [!!part]);
  return (
    <div
      onKeyDown={(e) => {
        if (!part) return;
        if (e.key === "Escape") select(-1);
        if (e.key === "ArrowLeft")
          select((index + parts.length - 1) % parts.length);
        if (e.key === "ArrowRight") select((index + 1) % parts.length);
      }}
    >
      <div
        className={settled && enhanced ? "inspection enhanced" : "inspection"}
        onTouchStart={(e) => {
          const point = e.touches[0];
          swipe.current =
            part && e.touches.length === 1
              ? { x: point.clientX, y: point.clientY }
              : null;
        }}
        onTouchCancel={() => {
          swipe.current = null;
        }}
        onTouchEnd={(e) => {
          const start = swipe.current;
          swipe.current = null;
          if (!part || !start) return;
          const dx = e.changedTouches[0].clientX - start.x;
          const dy = e.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5)
            select((index + parts.length + (dx < 0 ? 1 : -1)) % parts.length);
        }}
      >
        <div className="bikePhoto">
          <img
            ref={photo}
            onTransitionEnd={(e) => {
              if (e.propertyName === "transform") setSettled(true);
            }}
            width={sourceSize}
            height={sourceSize}
            loading="lazy"
            src={import.meta.env.BASE_URL + "bike.webp"}
            alt={alt}
            style={{
              transform: part
                ? `scale(${zoom}) translate(${offset(part.x)}%,${offset(part.y)}%)`
                : "none",
            }}
          />
          <canvas aria-hidden="true" ref={canvas} />
        </div>
        {!part && parts[preview] && (
          <div
            className="partLight"
            aria-hidden="true"
            style={{
              maskImage: `radial-gradient(ellipse ${preview === 1 ? "21% 10%" : "13% 14%"} at ${parts[preview].x}% ${parts[preview].y}%, black 47%, transparent)`,
            }}
          />
        )}
        {parts.map(({ x, y, title }, i) => (
          <button
            type="button"
            className="partPin"
            key={title}
            style={{ left: x + "%", top: y + "%" }}
            hidden={!!part}
            aria-label={title + " крупным планом"}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setPreview(i);
            }}
            onPointerLeave={() => setPreview(-1)}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) setPreview(i);
            }}
            onBlur={() => setPreview(-1)}
            onClick={(e) => {
              setPreview(-1);
              lastPin.current = e.currentTarget;
              select(i);
            }}
          >
            <Plus size={16} />
          </button>
        ))}
        <button
          type="button"
          ref={close}
          className="overview"
          aria-label="Показать весь велосипед"
          tabIndex={part ? 0 : -1}
          aria-hidden={!part}
          onClick={() => {
            select(-1);
          }}
        >
          <X size={20} />
        </button>
      </div>
      <div className="partControls">
        <button
          type="button"
          aria-label="Предыдущая деталь"
          onClick={() => select(index <= 0 ? parts.length - 1 : index - 1)}
        >
          <ArrowLeft size={18} />
        </button>
        <span aria-live="polite">
          {part
            ? part.title
            : (parts[preview]?.title ??
              "Нажмите на +, чтобы рассмотреть детали")}
        </span>
        <button
          type="button"
          aria-label="Следующая деталь"
          onClick={() => select((index + 1) % parts.length)}
        >
          <ArrowRight size={18} />
        </button>
      </div>
      <p aria-live="polite">{(part ?? parts[preview])?.text}</p>
    </div>
  );
}
