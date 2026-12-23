import "./street.css";

// Coordinates in the first photo, in percentages of the frame.
const drops = [
  [42, 84],
  [88, 75],
  [15, 88],
  [52, 79],
  [78, 91],
  [90, 67],
  [46, 91],
  [65, 92],
  [40, 77],
  [86, 84],
  [49, 86],
  [11, 80],
];

function AlleyCat({ flashes }: { flashes: number }) {
  return (
    <div className="alley" data-squint={flashes > 0} data-twitch={flashes > 1}>
      {[0,1,2,3,4,5,6,7,8].map(i => {
        const progress = i / 8;
        const time = progress < .45 ? progress * 9 : 7.04 + (progress - .45) * 9;
        return (
          <svg key={i} className="wetPaw" viewBox="0 0 16 16" style={{
            left: 19 - progress * 18 + "%",
            top: 65.2 + progress * 9.2 + (i % 2 ? .4 : -.4) + "%",
            animationDelay: time + 1 + "s",
          }}>
            <path d="M3 12Q8 1 13 12Q14 15 8 14Q2 15 3 12"/>
            {[2,6,10,14].map(x => <ellipse key={x} cx={x} cy={x % 12 === 2 ? 7 : 4} rx="1.5" ry="2"/>)}
          </svg>
        );
      })}
      <svg className="alleyCat" viewBox="0 0 120 80">
        <defs>
          <linearGradient id="fur" x2="0" y2="1">
            <stop stopColor="#ffc17a"/>
            <stop offset=".22" stopColor="#ac592c"/>
            <stop offset="1" stopColor="#452419"/>
          </linearGradient>
        </defs>
        <ellipse cx="46" cy="74" rx="45" ry="5" fill="#060506" opacity=".8"/>
        <g id="tabby">
          <path className="catTail" d="M75 41 Q94 42 98 18 Q101 3 113 10"
            fill="none" stroke="#ad6538" strokeWidth="7" strokeLinecap="round"/>
          {[26, 69, 30, 75].map((x, i) => (
            <g key={x} transform={`translate(${x} 45)`}>
              <path className={i % 3 ? "paw" : "paw opposite"}
                d={i % 2 ? "M-9 0 Q-10 11 1 17 L0 25 Q-8 26 -6 29 H5 L7 14 L5 0" :
                  "M-5 0 L-3 25 Q-9 25 -8 29 H2 L6 0"}
                fill={i < 2 ? "#3d241d" : "url(#fur)"}/>
            </g>
          ))}
          <g className="catBack">
          <path fill="url(#fur)" d="M14 30 Q31 34 57 29 Q85 22 81 46 L64 54 Q48 48 32 55 Q16 55 14 30"/>
          <path fill="#502215" opacity=".6" d="M40 32l5 11 1-12m7 0 4 9 2-10m6 0 3 8 3-9"/>
          </g>
          <g className="catFace">
            <path className="catEar" fill="#d58a55" d="M5 26 L5 14 L16 24Z"/>
            <path className="catEar rightEar" fill="#d58a55" d="M19 24 L31 13 L29 29Z"/>
            <path fill="url(#fur)" d="M5 31 Q5 20 18 21 Q31 20 29 32 Q27 44 14 43 Q4 40 5 31"/>
            <path fill="#eeceac" d="M8 36 Q13 32 20 36 Q17 45 8 36"/>
            <path d="M11 35h5l-3 3" fill="#231919"/>
            <g className="catEyes" fill="#fff3ab">
              <ellipse cx="9" cy="30" rx="2" ry="1.7"/>
              <ellipse cx="20" cy="30" rx="2.6" ry="1.9"/>
            </g>
          </g>
        </g>
        <use href="#tabby" transform="translate(0 104) scale(1 -.4)" opacity=".23" style={{filter:"blur(3px)"}}/>
      </svg>
    </div>
  );
}

export default function Street({ flashes }: { flashes: number }) {
  return (
    <div className="streetMotion" aria-hidden="true">
      <AlleyCat flashes={flashes} />
      <div className="canopy">
        {Array.from({ length: 16 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 93) + "%",
              top: ((i * 61) % 94) + "%",
              animationDelay: -i * 0.71 + "s",
            }}
          />
        ))}
      </div>
      <div className="sidewalk">
        <svg className="rover" viewBox="0 0 120 202">
          <defs>
            <linearGradient id="cargoBox" x2=".2" y2="1">
              <stop stopColor="#fff4dd" />
              <stop offset=".58" stopColor="#d8d1c5" />
              <stop offset="1" stopColor="#847971" />
            </linearGradient>
            <radialGradient id="roverBeam">
              <stop stopColor="#fffcdd" />
              <stop offset="1" stopColor="#ffcca0" stopOpacity="0" />
            </radialGradient>
            <pattern
              id="wetRoad"
              width="14"
              height="9"
              patternUnits="userSpaceOnUse"
            >
              <path d="M0 1H14M3 5H12" stroke="white" strokeWidth="2" />
            </pattern>
            <mask id="roadGlints">
              <path fill="url(#wetRoad)" d="M0 139H120V202H0Z" />
            </mask>
          </defs>
          <ellipse
            cx="57"
            cy="139"
            rx="56"
            ry="6"
            fill="#06070a"
            opacity=".8"
          />
          <g mask="url(#roadGlints)" opacity=".55">
            <ellipse cx="94" cy="150" rx="14" ry="51" fill="url(#roverBeam)" />
            <ellipse
              cx="49"
              cy="147"
              rx="34"
              ry="25"
              fill="url(#roverBeam)"
              opacity=".38"
            />
          </g>
          <g className="roverFlag">
            <path d="M22 74L19 4" stroke="#ada593" strokeWidth="2" />
            <path d="M19 3Q10 1 1 7L3 25Q9 20 20 22Z" fill="#ffd12e" />
          </g>
          <rect
            x="69"
            y="58"
            width="20"
            height="13"
            rx="4"
            fill="#121216"
            stroke="#706960"
          />
          <path d="M69 61H89" stroke="#fdd39c" strokeWidth="2" />
          <path
            d="M11 78Q11 69 22 68L75 66Q101 65 104 76L109 115Q109 129 94 131H17Z"
            fill="#141417"
          />
          <path d="M12 80H84L91 126H15Z" fill="url(#cargoBox)" />
          <path d="M12 79L82 78L88 124H65L60 79Z" fill="#ffc627" />
          <path
            d="M11 78Q9 69 21 68L75 66Q95 66 102 73L83 75Z"
            fill="#efb91c"
          />
          <path d="M82 78L103 74L107 103L86 109Z" fill="#24252a" />
          <path d="M14 80H81L104 77" stroke="#fff4d8" strokeWidth="3" />
          <path d="M12 113L86 114L105 109L104 129H10Z" fill="#252428" />
          <text
            x="17"
            y="104"
            fontFamily="Arial,sans-serif"
            fontWeight="bold"
            fontSize="16"
            letterSpacing="-.8"
            fill="#171310"
          >
            Яндекс
          </text>
          <path d="M10 89V104" stroke="#ff4324" strokeWidth="4" />
          <g className="roverFlash">
          <ellipse
            cx="98"
            cy="98"
            rx="21"
            ry="16"
            fill="url(#roverBeam)"
            opacity=".58"
          />
          <path
            d="M88 98L104 95"
            stroke="#fff"
            strokeWidth="4"
            strokeLinecap="round"
          />
          </g>
          {[20, 49, 78].map((x) => (
            <g key={x}>
              <circle
                cx={x}
                cy="127"
                r="13"
                fill="#0a0a0c"
                stroke="#34302d"
                strokeWidth="2"
              />
              <circle cx={x} cy="127" r="6.5" fill="#645948" stroke="#c3a478" />
              <circle cx={x} cy="127" r="3" fill="#141418" />
            </g>
          ))}
        </svg>
      </div>
      {drops.map(([x, y], i) => (
        <i
          className="rainRing"
          key={x}
          style={{
            left: x + "%",
            top: y + "%",
            animationDelay: -i * 0.87 + "s",
          }}
        />
      ))}
    </div>
  );
}
