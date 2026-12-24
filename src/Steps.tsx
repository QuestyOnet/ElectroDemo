import { ArrowRight } from "lucide-react";

const steps = [
  ["bikes", "Модель"],
  ["rates", "Тариф"],
  ["contacts", "Заявка"],
] as const;

export function Steps({ current }: { current: (typeof steps)[number][0] }) {
  return (
    <ol className="steps" aria-label="Этапы оформления">
      {steps.map(([id, label], index) => (
        <li key={id}>
          {index > 0 && <ArrowRight size={14} aria-hidden="true" />}
          <a href={"#" + id} aria-current={current === id ? "step" : undefined}>
            {label}
          </a>
        </li>
      ))}
    </ol>
  );
}
