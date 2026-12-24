import { Summary, Pricing, today, type Offer } from "./Offer";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion, useInView } from "motion/react";
import { LoaderCircle, ArrowUpRight, ArrowDown, Check } from "lucide-react";
import { type Copy } from "./content";
import { Steps } from "./Steps";
const names = ["name", "tel", "email", "comments"];
function Bill({ o }: { o: Offer }) {
  const paper = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const printed = useInView(frame, { once: true, amount: 0.1 });
  useEffect(() => {
    const node = paper.current!;
    const wrapper = frame.current!;
    const resize = new ResizeObserver(() => {
      wrapper.style.height = node.offsetHeight + "px";
    });
    resize.observe(node);
    return () => resize.disconnect();
  }, []);
  return (
    <div className="billFrame" ref={frame}>
      <div className="bill" ref={paper} data-printed={printed}>
        <p className="selectedBike">{o.bike}</p>
        <h3>{o.buy ? o.plan.name : "Аренда"}</h3>
        <Summary o={o} />
        <span className="barcode" aria-hidden="true" />
      </div>
    </div>
  );
}
export default function Booking({ t, offer: o }: { t: Copy; offer: Offer }) {
  const [errors, set] = useState<string[]>([]),
    [state, change] = useState("idle");
  useEffect(() => {
    change("idle");
    set((previous) => previous.filter((name) => names.includes(name)));
  }, [o.bike, o.buy, o.id, o.date]);
  useEffect(() => {
    if (state !== "busy") return;
    const timer = window.setTimeout(() => change("done"), 700);
    return () => window.clearTimeout(timer);
  }, [state, o.bike, o.buy, o.id, o.date]);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state !== "idle") return;
    const form = e.currentTarget,
      data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const name = value("name");
    const phone = value("tel");
    const email = value("email");
    const invalid = [
      !/^\p{L}[\p{L}’'.-]*(?:\s+\p{L}[\p{L}’'.-]*)+$/u.test(name),
      !/^\+?[\d() -]+$/.test(phone) ||
        !/^\d{10,15}$/.test(phone.replace(/\D/g, "")),
      email !== "" &&
        (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email) ||
          !(form.elements.namedItem("email") as HTMLInputElement).validity
            .valid),
    ].flatMap((bad, i) => (bad ? [names[i]] : []));
    if (o.date <= today()) invalid.unshift("start");
    set(invalid);
    if (invalid.length) {
      if (invalid[0] === "start")
        form.querySelector<HTMLButtonElement>(".pickup button")?.focus();
      else (form.elements.namedItem(invalid[0]) as HTMLElement).focus();
      return;
    }
    change("busy");
  }
  return (
    <form id="rates" className="split" noValidate onSubmit={submit}>
      <Pricing offer={o} errors={errors} />
      <Bill o={o} />
      <div id="contacts">
        <svg
          className="brushTrail"
          viewBox="0 0 640 86"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M637 5C516 18 452 13 323 16S71 11 22 33Q-9 50 42 69Q6 48 32 40C92 20 237 29 326 23S548 22 637 5Z" />
          <path
            opacity=".6"
            d="M619 13Q509 26 310 26T33 39Q68 25 269 24T619 13M491 11Q245 13 185 15Q232 9 491 11"
          />
          <path d="M21 62Q41 66 44 69L35 51Q38 49 51 71Q51 76 46 75Q18 67 21 62" />
        </svg>
        <Steps current="contacts" />
        <h3>Оставить заявку</h3>
        <p>{t.demo}</p>
        <fieldset disabled={state !== "idle"} className="contactFields">
          {names.map((name, i) => {
            const bad = errors.includes(name);
            const props = {
              name,
              id: name,
              required: i < 2,
              "aria-invalid": bad,
              "aria-describedby": bad ? name + "Error" : undefined,
              onChange: () => {
                if (bad) set((previous) => previous.filter((x) => x !== name));
              },
            };
            return (
              <div key={name}>
                <label htmlFor={name}>{t.fields[i]}</label>
                {i === 3 ? (
                  <textarea {...props} rows={2} />
                ) : (
                  <input
                    {...props}
                    type={["text", "tel", "email"][i]}
                    inputMode={i === 1 ? "tel" : i === 2 ? "email" : "text"}
                    enterKeyHint="next"
                    autoCapitalize={i === 0 ? "words" : "none"}
                    autoComplete={name}
                  />
                )}
                {bad && (
                  <motion.small
                    id={name + "Error"}
                    role="alert"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {t.errors[i]}
                  </motion.small>
                )}
              </div>
            );
          })}
        </fieldset>

        <div role="status">
          {state === "done" && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-2"
            >
              <Check />
              {t.done}
            </motion.p>
          )}
        </div>
        {state === "done" ? (
          <div className="bookingNext">
            <a className="cta" href="#office">
              Посмотреть офис <ArrowDown size={18} />
            </a>
            <button type="button" onClick={() => change("idle")}>
              {t.edit}
            </button>
          </div>
        ) : (
          <button
            key="submit"
            type="submit"
            className="cta"
            disabled={state === "busy"}
          >
            {state === "busy" ? (
              <>
                {t.busy}
                <LoaderCircle className="motion-safe:animate-spin" />
              </>
            ) : (
              <>
                {t.submit}
                <ArrowUpRight size={18} />
              </>
            )}
          </button>
        )}
      </div>
    </form>
  );
}
