import { useOffer, Extras, FAQ } from "./Offer";
import { Book, Hero, reveal } from "./Hero";
import { useEffect, useLayoutEffect, useState } from "react";
import { useMenu } from "./useMenu";
import { createRoot } from "react-dom/client";
import { motion, MotionConfig, AnimatePresence } from "motion/react";
import {
  ArrowUp,
  Menu,
  X,
  MapPin,
  Compass,
  Bike,
  Layers,
  Clock,
} from "lucide-react";
import { brand, content, links, models, specs, type Copy } from "./content";
import BikeDetails from "./BikeDetails";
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

function Logo() {
  return (
    <a className="logo" href="#home">
      {brand}
    </a>
  );
}
function Header({ t }: { t: Copy }) {
  const { open, setOpen, container, trigger } = useMenu<HTMLElement>();
  const [active, mark] = useState(""),
    [dark, shade] = useState(false);
  useLayoutEffect(() => {
    const selector = [...links, "collection"].map((id) => "#" + id).join(",");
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
    function update() {
      shade(scrollY > 25);
      let current = "";
      for (const section of targets) {
        if (section.getBoundingClientRect().top > 120) break;
        current = section.id;
      }
      mark(current);
    }
    update();
    window.addEventListener("scroll", update);
    const observer = new ResizeObserver(update);
    targets.forEach((section) => observer.observe(section));
    return () => {
      window.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const desktop = matchMedia("(min-width: 851px)");
    const dismiss = () => setOpen(false);
    desktop.addEventListener("change", dismiss);
    return () => desktop.removeEventListener("change", dismiss);
  }, [open, setOpen]);
  const items = links.map((id, i) => (
    <a
      key={id}
      href={"#" + id}
      aria-current={active === id ? "location" : undefined}
    >
      {t.nav[i]}
    </a>
  ));
  return (
    <header
      ref={container}
      className={dark || open ? "dark" : ""}
      onClick={(e) => {
        if ((e.target as Element).closest("a, .social")) setOpen(false);
      }}
    >
      <div className="bar">
        <Logo />
        <nav>{items}</nav>
        <Extras />

        <Book t={t} />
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
            {items.slice(0, 3)}
            <a
              href="#collection"
              aria-current={active === "collection" ? "location" : undefined}
            >
              {t.address}
            </a>
            {items.slice(3)}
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
function Showcase({
  t,
  offer,
}: {
  t: Copy;
  offer: ReturnType<typeof useOffer>;
}) {
  return (
    <motion.section {...appear} id="bikes" className="split">
      <div className="modelIntro">
        <div className="eyebrow">{t.nav[0]}</div>
        <h2>Выберите модель</h2>
        <div className="models" role="group" aria-label="Выберите модель">
          {models.map((m) => (
            <button
              key={m}
              aria-pressed={offer.bike === m}
              onClick={() => offer.choose(m)}
            >
              {m.replace("Wenbox ", "")}
            </button>
          ))}
        </div>
      </div>
      <BikeDetails key={offer.bike} alt={offer.bike + " - " + t.photo} />
      <div className="modelInfo">
        <p>{t.description}</p>
        <div className="specs">
          <h3>{offer.bike}</h3>
          <motion.dl
            key={offer.bike}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
          >
            {t.spec.map((s, i) => (
              <div className="flex justify-between" key={i}>
                <dt>{s}</dt>
                <dd>{specs[i]}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
        <Book t={t} />
      </div>
    </motion.section>
  );
}
function About({ t }: { t: Copy }) {
  return (
    <section id="about">
      <div className="benefits">
        <h2 className="eyebrow">{t.why}</h2>
        <div className="grid md:grid-cols-2 gap-10">
          {[Compass, Layers, Bike, Clock].map((Icon, i) => (
            <motion.article {...appear} key={i}>
              <Icon />
              <h3>{t.benefits[i][0]}</h3>
              <p>{t.benefits[i][1]}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
function App() {
  const t = content,
    offer = useOffer();
  return (
    <MotionConfig reducedMotion="user">
      <Header t={t} />
      <main>
        <Hero t={t} />
        <Showcase t={t} offer={offer} />
        <Booking t={t} offer={offer} />
        <Office />
        <Collection />
        <About t={t} />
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
