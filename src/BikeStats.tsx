import { Gauge, Route, Zap } from "lucide-react";
import { specs } from "./content";

const items = [
  { Icon: Route, label: "Запас хода", value: specs[1] },
  { Icon: Gauge, label: "Скорость", value: specs[2] },
  { Icon: Zap, label: "Зарядка", value: specs[3] },
];

export function BikeStats() {
  return (
    <dl className="bikeStats" aria-label="Ключевые характеристики">
      {items.map(({ Icon, label, value }) => (
        <div key={label}>
          <dt>
            <Icon size={18} aria-hidden="true" />
            {label}
          </dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
