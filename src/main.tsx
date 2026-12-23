import { useOffer, Extras, FAQ } from "./Offer";
import { Book, Hero, reveal } from "./Hero";
import { useEffect, useState } from "react";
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
import {
  brand,
  model,
  content,
  links,
  models,
  specs,
  type Copy,
} from "./content";
import BikeDetails from "./BikeDetails";
import Booking from "./Booking";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/600.css";
import "@fontsource/onest/500.css";
import "./style.css";
import "./city.css";
import "./glass.css";
import "./lights.css";

function Logo() {
  return (
    <a className="logo" href="#home">
      {brand}
    </a>
  );
}
function Header({ t }: { t: Copy }) {
  const [open, toggle] = useState(false),
    [active, mark] = useState(""),
    [dark, shade] = useState(false);
  useEffect(() => {
    function update() {
      shade(scrollY > 25);
      mark(
        ["bikes", "rates", "contacts", "about"]
          .filter(
            (id) =>
              document.getElementById(id)!.getBoundingClientRect().top <= 120,
          )
          .pop() || "",
      );
    }
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") toggle(false);
    }
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("keydown", close);
    };
  }, []);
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
      className={dark || open ? "dark" : ""}
      onClick={(e) => {
        if ((e.target as Element).closest("a, .social")) toggle(false);
      }}
    >
      <div className="bar">
        <Logo />
        <nav>{items}</nav>
        <Extras />

        <Book t={t} />
        <button
          className="menu"
          aria-label={t.menu}
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            className="drawer"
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
function Showcase({
  t,
  offer,
}: {
  t: Copy;
  offer: ReturnType<typeof useOffer>;
}) {
  return (
    <motion.section {...appear} id="bikes" className="split">
      <BikeDetails key={offer.bike} alt={model + " — " + t.photo} />
      <div>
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
      <motion.div {...appear} className="statement">
        <div className="eyebrow">{t.nav[2]} · Ночная смена</div>
        <h2>{t.about}</h2>
        <p>{t.mission}</p>
      </motion.div>
      <div className="benefits">
        <h3 className="eyebrow">{t.why}</h3>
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
