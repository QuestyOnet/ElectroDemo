import { Gauge, Route, Zap } from "lucide-react";
import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { specs } from "./content";

const items = [
  { Icon: Route, label: "Запас хода", value: specs[1] },
  { Icon: Gauge, label: "Скорость", value: specs[2] },
  { Icon: Zap, label: "Зарядка", value: specs[3] },
];

export function StatValue({ value }: { value: string }) {
  const digits = useRef<HTMLSpanElement>(null);
  const visible = useInView(digits, { once: true });
  const reduced = useReducedMotion();
  useEffect(() => {
    const node = digits.current;
    if (!node || !visible || reduced) return;
    const count = animate(0, 1, {
      duration: 0.9,
      ease: "easeOut",
      onUpdate(progress) {
        node.textContent = value.replace(/\d+/g, (n) =>
          String(Math.round(Number(n) * progress)).padStart(n.length, "\u2007"),
        );
      },
    });
    return () => {
      count.stop();
      node.textContent = value;
    };
  }, [visible, reduced, value]);
  return (
    <dd aria-label={value}>
      <span ref={digits} aria-hidden="true" className="statValue">{value}</span>
    </dd>
  );
}

export function BikeStats() {
  return (
    <dl className="bikeStats" aria-label="Ключевые характеристики">
      {items.map(({ Icon, label, value }) => (
        <div key={label}>
          <dt>
            <Icon size={18} aria-hidden="true" />
            {label}
          </dt>
          <StatValue value={value} />
        </div>
      ))}
    </dl>
  );
}
