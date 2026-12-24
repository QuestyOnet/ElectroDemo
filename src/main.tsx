import { useOffer, FAQ } from "./Offer";
import { Steps } from "./Steps";
import { Book, Hero, reveal } from "./Hero";
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { useMenu } from "./useMenu";
import { createRoot } from "react-dom/client";
import { motion, MotionConfig, AnimatePresence } from "motion/react";
import {
  ArrowUp,
  Check,
  Menu,
  X,
  MapPin,
  Compass,
  Bike,
  Layers,
  Clock,
} from "lucide-react";
import { brand, content, links, modelColors, models, specs, type Copy } from "./content";
import BikeDetails from "./BikeDetails";
import { StatValue } from "./BikeStats";
import Booking from "./Booking";
import Collection, { Office } from "./Collection";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/600.css";
import "@fontsource/onest/500.css";
import "./style.css";
import "./city.css";
import "./glass.css";
import "./lights.css";
import "./mobile.css";
import "./modelExtras.css";
import "./tilt.css";
import "./receipt.css";

const phoneQuery = matchMedia("(max-width: 740px)");
function subscribePhone(update: () => void) {
  phoneQuery.addEventListener("change", update);
  return () => phoneQuery.removeEventListener("change", update);
}

function Logo() {
  return (
    <a className="logo" href="#home">
      {brand}
    </a>
  );
}
function Header({ t, phone }: { t: Copy; phone: boolean }) {
  const { open, setOpen, container, trigger } = useMenu<HTMLElement>();
  const [mobile, setMobile] = useState(() => matchMedia("(max-width: 850px)").matches);
  const [active, mark] = useState(""),
    [dark, shade] = useState(false);
  useLayoutEffect(() => {
    const selector = [...links, "contacts", "collection"].map((id) => "#" + id).join(",");
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(selector),
    );
    const initial = targets.find(({ id }) => location.hash === "#" + id);
    if (initial) {
      initial.scrollIntoView({ behavior: "instant" });
      document.fonts.ready.then(() => {
        // Correct font reflow only while the target is still at the header.
        const top = initial.getBoundingClientRect().top;
        if (top >= 0 && top <= 120 && location.hash === "#" + initial.id)
          initial.scrollIntoView({ behavior: "instant" });
      });
    }
    // A choice can be made before its section reaches the sticky header.
    let choice: { section: HTMLElement; scroll: number } | undefined;
    function selectStep(event: Event) {
      if (!(event.target instanceof Element)) return;
      const control = event.target.closest(".models button, .terms button, .modelPicker [role=option]");
      const section = control?.closest<HTMLElement>("#bikes, #rates");
      if (!section) return;
      choice = { section, scroll: scrollY };
      update();
    }
    function update() {
      shade(scrollY > 25);
      let current = "";
      for (const section of targets) {
        if (section.getBoundingClientRect().top > 120) break;
        current = section.id;
      }
      if (choice && (choice.section.getBoundingClientRect().top <= 120 ||
          scrollY < choice.scroll - 32 || scrollY === 0)) {
        choice = undefined;
      }
      mark(choice?.section.id ?? current);
    }
    update();
    window.addEventListener("scroll", update);
    document.addEventListener("click", selectStep);
    document.addEventListener("change", selectStep);
    const observer = new ResizeObserver(update);
    targets.forEach((section) => observer.observe(section));
    return () => {
      window.removeEventListener("scroll", update);
      document.removeEventListener("click", selectStep);
      document.removeEventListener("change", selectStep);
      observer.disconnect();
    };
  }, [phone]);
  useEffect(() => {
    const desktop = matchMedia("(min-width: 851px)");
    const dismiss = () => {
      setMobile(!desktop.matches);
      setOpen(false);
    };
    desktop.addEventListener("change", dismiss);
    return () => desktop.removeEventListener("change", dismiss);
  }, [setOpen]);
  const section = active === "collection" ? "office" : active === "contacts" ? "rates" : active;
  const next = !active ? ["bikes", "Выбрать модель"]
    : active === "rates" ? ["contacts", "Оставить заявку"]
    : active === "contacts" ? ["office", "Офис и контакты"]
    : ["rates", t.book];
  const navigation = phone ? ["bikes", "about", "rates", "office"] : links;
  const items = navigation.map((id) => (
    <a
      key={id}
      href={"#" + id}
      aria-current={section === id ? "location" : undefined}
    >
      {t.nav[links.indexOf(id)]}
    </a>
  ));
  return (
    <header
      ref={container}
      className={dark || open ? "dark" : ""}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) setOpen(false);
      }}
    >
      <div className="bar">
        <Logo />
        <nav>{items}</nav>
        {phone && (!active || open) ? null : mobile ? <a className="cta" href={"#" + next[0]}>{next[1]}</a> : <Book t={t} />}
        <button
          ref={trigger}
          className="menu"
          aria-label={t.menu}
          aria-expanded={open}
          aria-controls={open ? "mobile-navigation" : undefined}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            className="drawer"
            id="mobile-navigation"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {items}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
const appear = {
  variants: reveal,
  initial: "hidden",
  whileInView: "show",
  viewport: { once: true, amount: 0.12 },
};
function tiltCard(event: React.PointerEvent<HTMLButtonElement>) {
  const { currentTarget: card, pointerType, clientX, clientY } = event;
  if (pointerType !== "mouse" && event.type !== "pointerdown") return;
  const rect = card.getBoundingClientRect();
  const axis = (v: number) => Math.min(1, Math.max(-1, v * 2 - 1));
  const x = axis((clientX - rect.left) / rect.width);
  const y = axis((clientY - rect.top) / rect.height);
  const limit = pointerType === "mouse" ? 6 : 3;
  card.style.setProperty("--rx", -y * limit + "deg");
  card.style.setProperty("--ry", x * limit + "deg");
  card.style.setProperty("--shine-x", 50 + x * 50 + "%");
  card.style.setProperty("--shift", x * 3 + "px");
}
function releaseCard({ currentTarget }: React.PointerEvent<HTMLButtonElement>) {
  for (const prop of ["--rx", "--ry", "--shine-x", "--shift"])
    currentTarget.style.removeProperty(prop);
}
function Showcase({
  phone,
  t,
  offer,
}: {
  t: Copy;
  phone: boolean;
  offer: ReturnType<typeof useOffer>;
}) {
  const color = modelColors[offer.bike];
  const advice = (
    <p className="modelAdvice">
      Перед покупкой можно пройти <strong>тест-драйв</strong>. На подробной
      консультации подберём модель под твои маршруты и нагрузку.
    </p>
  );
  const specifications = (
    <div className="specs">
      <h3>{offer.bike}</h3>
      <dl>
        {[0, 4].map((i) => (
          <div className="flex justify-between" key={i}>
            <dt>
              {t.spec[i]}
              {i === 0 && <span className="batteryScale" aria-hidden="true" />}
            </dt>
            <StatValue value={specs[i]} />
          </div>
        ))}
      </dl>
    </div>
  );
  return (
    <motion.section {...appear} id="bikes" className="split">
      <div className="modelIntro">
        <Steps current="bikes" />
        <h2>Выберите модель</h2>
        {!phone && advice}
        <div className="models" role="group" aria-label="Выберите модель">
          {models.map((m) => (
            <button
              key={m}
              aria-description={modelColors[m].name}
              aria-pressed={offer.bike === m}
              onPointerMove={tiltCard}
              onPointerDown={tiltCard}
              onPointerUp={releaseCard}
              onPointerCancel={releaseCard}
              onPointerLeave={releaseCard}
              onClick={() => offer.choose(m)}
            >
              {phone ? (
                <i aria-hidden style={{ backgroundColor: modelColors[m].swatch }} />
              ) : (
                <img
                  loading="lazy"
                  alt=""
                  data-model={modelColors[m].id}
                  src={import.meta.env.BASE_URL + "bike.webp"}
                />
              )}
              {!phone && offer.bike === m && <Check size={18} strokeWidth={3} aria-hidden />}
              <span>{m}</span>
            </button>
          ))}
        </div>
        <div className="modelColor" role="status">
          <span aria-hidden="true" style={{ backgroundColor: color.swatch }} />
          {color.name}
        </div>
      </div>
      <BikeDetails model={offer.bike} />
      <div className="modelInfo">
        {phone ? (
          <details>
            <summary>Подробнее о модели</summary>
            {specifications}
            <p>{t.description}</p>
            {advice}
          </details>
        ) : (
          <>
            <p>{t.description}</p>
            {specifications}
            <Book t={t} />
          </>
        )}
      </div>
    </motion.section>
  );
}
function About({ t, phone }: { t: Copy; phone: boolean }) {
  return (
    <section id="about">
      <div className="benefits">
        <h2 className="eyebrow">{t.why}</h2>
        <div className="grid md:grid-cols-2 gap-10">
          {[Compass, Layers, Bike, Clock].map((Icon, i) => (
            <motion.article {...appear} key={i}>
              {phone ? (
                <details>
                  <summary><Icon aria-hidden />{t.benefits[i][0]}</summary>
                  <p>{t.benefits[i][1]}</p>
                </details>
              ) : (
                <>
                  <Icon />
                  <h3>{t.benefits[i][0]}</h3>
                  <p>{t.benefits[i][1]}</p>
                </>
              )}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
function App() {
  const phone = useSyncExternalStore(subscribePhone, () => phoneQuery.matches);
  const t = content,
    offer = useOffer();
  return (
    <MotionConfig reducedMotion="user">
      <Header phone={phone} t={t} />
      <main>
        <Hero phone={phone} t={t} />
        <Showcase phone={phone} t={t} offer={offer} />
        {phone && <About phone={phone} t={t} />}
        <Booking t={t} offer={offer} />
        <Office phone={phone} />
        <Collection phone={phone} />
        {!phone && <About phone={phone} t={t} />}
        <FAQ />
      </main>
      <footer>
        <Logo />
        <span className="flex gap-2">
          <MapPin size={17} />
          {t.city}
        </span>
        <a href="#home">
          {t.top}
          <ArrowUp size={16} />
        </a>
      </footer>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
