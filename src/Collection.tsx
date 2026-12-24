import { ArrowUpRight, MapPin } from "lucide-react";
import { useState } from "react";
import { content } from "./content";
import { Extras } from "./Offer";
import rover from "./peek-rover.svg";
import "./collection.css";

const address = content.city + ", " + content.address;
const route = `https://yandex.ru/maps/?mode=routes&rtext=~${content.pickupCoordinates}&rtt=pd`;

const views = [
  { title: "Вход", file: "office.webp", alt: "Вход в офис DEMO с улицы, слева от двери стоят два электровелосипеда" },
  { title: "Внутри", file: "office-inside.webp", alt: "Внутри офиса DEMO слева стойка администратора, справа электровелосипеды" },
];

export function Office({ phone }: { phone: boolean }) {
  const [view, setView] = useState(views[0]);
  return (
    <section id="office" aria-labelledby="office-title">
      <a className="officeAddress" href="#collection">
        <MapPin size={18} /> {content.address} <ArrowUpRight size={16} />
      </a>
      <h2 id="office-title">{phone ? "Получение велосипеда" : "Наш офис"}</h2>
      {!phone && <p>Перед поездкой согласуй время выдачи с менеджером.</p>}
      <div className="officeViews" role="group" aria-label="Вид офиса">
        {views.map((item) => (
          <button
            type="button"
            key={item.file}
            aria-pressed={item === view}
            onClick={() => setView(item)}
          >
            {item.title}
          </button>
        ))}
      </div>
      <figure>
        <img
          src={import.meta.env.BASE_URL + view.file}
          alt={view.alt}
          width={1536}
          height={1024}
          loading="lazy"
        />
        <figcaption>Визуализация офиса</figcaption>
      </figure>
    </section>
  );
}

export default function Collection({ phone }: { phone: boolean }) {
  return (
    <section id="collection" aria-labelledby="collection-title">
      <div>
        <h2 id="collection-title" className={phone ? "sr-only" : undefined}>{content.address}</h2>
        <ol>
          <li>
            <span>
              Выбери велосипед и <a href="#rates">тариф</a>
            </span>
          </li>
          <li>
            <span className="collectionDesktop">Согласуй время получения с менеджером</span>
            <span className="collectionMobile">Согласуй время с менеджером</span>
          </li>
          <li>
            <span className="collectionDesktop">Приезжай с оригиналом паспорта и забирай велосипед</span>
            <span className="collectionMobile">Забери велосипед с оригиналом паспорта</span>
          </li>
        </ol>
        <Extras />
      </div>
      <div className="collectionMap">
        <svg viewBox="0 0 560 310" aria-hidden="true">
          <defs>
            <pattern
              id="blocks"
              width="79"
              height="52"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-27)"
            >
              <path
                d="M0 0H79V52H0Z M30 0V52 M30 22H79"
                fill="none"
                stroke="#31343b"
                strokeWidth="2"
              />
            </pattern>
            <radialGradient id="pinGlow">
              <stop stopColor="#ff8533" stopOpacity=".36" />
              <stop offset="1" stopColor="#ff8533" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="560" height="310" fill="url(#blocks)" />
          <g
            fill="none"
            stroke="#464950"
            strokeWidth="5"
            strokeLinejoin="round"
          >
            <path d="M-25 43L190 118L288 147L420 71L575 25 M148 -7L252 120L365 229L549 299 M-5 168L120 165L189 132L295 -9 M64 -6L99 80L126 165L122 315 M378 -8L327 74L269 137L198 271" />
            <path
              d="M4 -16Q64 172 295 91L554 209 M240 5L332 123L486 244L573 245 M460 -5L409 70L358 140L328 186"
              strokeWidth="2"
            />
          </g>
          <path
            d="M144 224L252 137L351 226L203 258Z"
            fill="#222e2b"
            stroke="#48514d"
            strokeWidth="2"
          />
          <path d="M258 125L282 110L352 190L330 201Z" fill="#554239" />
          <path d="M343 204L414 179L487 209L415 226Z" fill="#253731" />
          <path
            d="M-24 154C70 170 63 309 236 272S411 205 591 297"
            stroke="#161a20"
            strokeWidth="49"
            fill="none"
          />
          <path
            d="M-24 154C70 170 63 309 236 272S411 205 591 297"
            stroke="#233f54"
            strokeWidth="35"
            fill="none"
          />
          <path
            d="M71 160L46 251 M149 222L125 323 M348 200L360 318 M509 191L453 320"
            stroke="#484c53"
            strokeWidth="6"
          />
          <g fill="#b9bdc6" fontSize="15" fontWeight="600">
            <text x="203" y="214">
              Кремль
            </text>
            <text x="389" y="150">
              ГУМ
            </text>
            <text x="42" y="85" transform="rotate(19 42 85)">
              Моховая ул.
            </text>
            <text x="354" y="100" transform="rotate(-27 354 100)">
              Никольская ул.
            </text>
            <text
              x="202"
              y="288"
              transform="rotate(-13 202 288)"
              fill="#9fc6dd"
            >
              Москва-река
            </text>
          </g>
          <path d="M6 191 Q57 166 121 196 T196 164" fill="none"
            stroke="#ffb47c" strokeWidth="3" strokeDasharray="4 7" strokeLinecap="round" />
          <image href={rover} x="150" y="106" width="70" height="66" />
          <circle cx="270" cy="127" r="79" fill="url(#pinGlow)" />
          <circle cx="270" cy="127" r="28" fill="#ff994e22" stroke="#ff994e" />
          <circle
            cx="270"
            cy="127"
            r="10"
            fill="#ff994e"
            stroke="#ffe2c6"
            strokeWidth="3"
          />
        </svg>
        <div className="collectionInfo">
          <div>
            <small>Временная точка · Схема</small>
            <strong>
              <MapPin size={17} />
              {address}
            </strong>
          </div>
          <a href={route} target="_blank" rel="noopener noreferrer">
            Построить маршрут <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}
