import { useState, type ReactNode } from "react";
import "./night.css";

// Each event gets a new quiet interval. CSS pauses the clock off screen.
function Occasion({ name, wait, children }: {
  name: string;
  wait: number;
  children?: ReactNode;
}) {
  const [delay, setDelay] = useState(() => Math.random() * wait);
  return (
    <span key={delay} className={name} style={{ animationDelay: delay + "s" }}
      onAnimationEnd={event => {
        if (event.target === event.currentTarget) setDelay(3 + Math.random() * wait);
      }}>
      {children}
    </span>
  );
}

export default function NightDetails({ lights, lit }: { lights: boolean[]; lit: boolean }) {
  const target = lights[0] ? "nearPost" : lights[1] ? "middlePost" : lit ? "lens" : "mirror";
  return (
    <div className="nightDetails" aria-hidden="true" data-lit={lit}>
      <span className={"moth " + target}>
        <span className="orbit"><i /></span>
      </span>
      <Occasion name="flatWindow" wait={22}>
        <i className="resident" />
        <i className="drapes" />
      </Occasion>
      <Occasion name="lensDrop" wait={11}/>
      <Occasion name="windLeaf" wait={16}/>
    </div>
  );
}
