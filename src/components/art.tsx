/* Hand-drawn SVG illustrations used across the site. All decorative (aria-hidden). */

export function CampusArt({ night }: { night?: boolean }) {
  return (
    <svg viewBox="0 0 600 470" className={`campus block w-full h-auto ${night ? "campus-night" : ""}`} aria-hidden="true">
      <path className="c-sky" d="M70 120 C120 30 300 0 430 40 C560 80 600 220 560 330 C520 440 330 470 190 440 C60 410 10 220 70 120Z" />
      <g className="c-stars" fill="#fff">{[[150, 110], [210, 60], [118, 190], [250, 120], [370, 70], [420, 180], [520, 190], [340, 40], [90, 240]].map(([x, y], i) => <circle key={x} className="c-star" style={{ animationDelay: `${i * 0.35}s` }} cx={x} cy={y} r={i % 3 ? 2 : 3} />)}</g>
      <g className="c-moon"><circle cx="470" cy="90" r="32" fill="#e8f0ff" /><circle cx="460" cy="82" r="6" fill="#cfdefc" /><circle cx="480" cy="98" r="8" fill="#cfdefc" /></g>
      <g className="c-day"><g className="c-sun"><circle cx="470" cy="90" r="34" fill="#ffd23f" /><circle className="a-pulse" cx="470" cy="90" r="50" fill="#ffd23f" opacity=".25" /></g></g>
      <g className="c-birds" fill="none" stroke="#0a0a0a" strokeWidth="2.5" strokeLinecap="round">
        {[[0, 0], [26, 14], [48, -4]].map(([x, y], i) => <path key={x} className="c-wing" style={{ animationDelay: `${i * 0.12}s` }} d={`M${x} ${y}q7-9 13 0q6-9 13 0`} />)}
      </g>
      <g className="depth-1"><g className="a-drift"><ellipse cx="120" cy="80" rx="42" ry="16" fill="#fff" /><ellipse cx="150" cy="70" rx="28" ry="18" fill="#fff" /></g>
      <g className="a-drift2"><ellipse cx="380" cy="130" rx="36" ry="13" fill="#fff" /><ellipse cx="404" cy="122" rx="22" ry="14" fill="#fff" /></g>
      </g>
      <ellipse cx="300" cy="392" rx="270" ry="22" fill="#0a0a0a" opacity=".08" />
      <g className="c-grow c-tree"><circle cx="88" cy="300" r="44" fill="#5cc08a" /><circle cx="70" cy="318" r="30" fill="#3fa874" /><rect x="84" y="330" width="9" height="56" rx="3" fill="#8a5a3c" /></g>
      <g className="c-grow c-tree" style={{ animationDelay: ".15s" }}><circle cx="514" cy="296" r="46" fill="#5cc08a" /><circle cx="534" cy="316" r="30" fill="#3fa874" /><rect x="509" y="330" width="9" height="56" rx="3" fill="#8a5a3c" /></g>
      <g className="c-grow" style={{ animationDelay: ".2s" }}><rect x="128" y="272" width="84" height="110" rx="6" fill="#fff8ec" /><rect x="388" y="272" width="84" height="110" rx="6" fill="#fff8ec" />
      <rect x="196" y="272" width="16" height="110" fill="#f1e3c9" /><rect x="456" y="272" width="16" height="110" fill="#f1e3c9" />
      {[142, 170, 402, 430].map((x) => [290, 326].map((y) => <rect key={x + "-" + y} x={x} y={y} width="18" height="22" rx="3" fill="#bcd7f5" />))}
      {/* Windows switch on one after another, as if students are inside. */}
      {[[142, 290], [430, 326], [170, 326], [402, 290]].map(([x, y], i) => <rect key={"lit" + x} className="c-lit" style={{ animationDelay: `${1.5 + i * 1.3}s` }} x={x} y={y} width="18" height="22" rx="3" fill="#ffd23f" />)}
      </g>
      <g className="c-grow" style={{ animationDelay: ".35s" }}><rect x="200" y="236" width="200" height="146" fill="#fffaf2" /><rect x="372" y="236" width="28" height="146" fill="#f1e3c9" />
      </g>
      <g className="c-drop" style={{ animationDelay: ".8s" }}><path d="M188 240 L300 188 L412 240 Z" fill="#ffcf9e" /><path d="M300 188 L412 240 H360 Z" fill="#f2b67c" />
      <circle cx="300" cy="222" r="12" fill="#fff" stroke="#0a0a0a" strokeWidth="2" /><path d="M300 222v-7" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round" /><path className="c-hand" d="M300 222l6 3" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g className="c-drop" style={{ animationDelay: "1s" }}><rect x="262" y="152" width="76" height="38" fill="#fffaf2" /><rect x="318" y="152" width="20" height="38" fill="#f1e3c9" />
      <path d="M256 154 A44 44 0 0 1 344 154 Z" fill="#2b59ff" /><path d="M300 110 A44 44 0 0 1 344 154 H318 A40 40 0 0 0 300 110Z" fill="#1c3fd1" />
      <rect x="297" y="88" width="6" height="24" fill="#0a0a0a" /><path className="a-wave" d="M303 88 h26 l-6 7 6 7 h-26z" fill="#ff6b4a" /></g>
      {[214, 248, 340, 374].map((x, i) => <rect key={x} className="c-grow" style={{ animationDelay: `${0.6 + i * 0.08}s` }} x={x} y="250" width="12" height="104" rx="3" fill="#fff" stroke="#ead9bd" />)}
      <rect x="282" y="300" width="36" height="54" rx="18" fill="#0a0a0a" />
      <rect x="182" y="354" width="236" height="14" fill="#eef2f9" /><rect x="168" y="368" width="264" height="14" fill="#e2e8f3" />
      <path d="M282 382 H318 L390 470 H210Z" fill="#ffe2b8" /><path d="M300 392 V462" stroke="#fff" strokeWidth="4" strokeDasharray="12 12" />
      <g className="c-walk-l"><g transform="translate(206 388)">
        <ellipse cx="14" cy="72" rx="24" ry="5" fill="#0a0a0a" opacity=".15" /><rect x="2" y="38" width="9" height="34" rx="4" fill="#0a0a0a" /><rect x="15" y="38" width="9" height="34" rx="4" fill="#0a0a0a" />
        <rect x="-8" y="8" width="12" height="24" rx="4" fill="#2b59ff" /><path d="M0 8q13-9 26 0v34H0z" fill="#ff6b4a" />
        <path className="a-arm" d="M24 12 L40 -12" stroke="#8a5a3c" strokeWidth="6" strokeLinecap="round" />
        <circle cx="13" cy="-4" r="11" fill="#8a5a3c" /><path d="M2 -6q11-14 22 0q-3-12-11-12T2 -6z" fill="#0a0a0a" />
      </g></g>
      <g className="c-walk-r"><g transform="translate(372 392)">
        <ellipse cx="14" cy="70" rx="24" ry="5" fill="#0a0a0a" opacity=".15" /><rect x="2" y="36" width="9" height="34" rx="4" fill="#3f4b6b" /><rect x="15" y="36" width="9" height="34" rx="4" fill="#3f4b6b" />
        <path d="M0 6q13-9 26 0v34H0z" fill="#2b59ff" /><rect x="20" y="14" width="14" height="18" rx="3" fill="#fff" stroke="#0a0a0a" strokeWidth="1.5" />
        <circle cx="13" cy="-6" r="11" fill="#c98b5f" /><path d="M2 -8q11-10 22 0v6q-11-8-22 0z" fill="#0a0a0a" />
      </g></g>
      <g className="depth-2"><g className="a-toss"><path d="M150 170 l26 -10 26 10 -26 10z" fill="#0a0a0a" /><path d="M176 170 v14" stroke="#ffd23f" strokeWidth="3" /><circle cx="176" cy="186" r="3" fill="#ffd23f" /></g></g>
    </svg>
  );
}

export function CallArt() {
  return (
    <svg viewBox="0 0 500 320" className="block w-full h-auto" aria-hidden="true">
      <rect x="60" y="20" width="380" height="240" rx="18" fill="#0a0a0a" /><rect x="74" y="34" width="352" height="212" rx="10" fill="#dcefff" />
      <rect x="84" y="44" width="164" height="192" rx="10" fill="#fff3df" /><rect x="252" y="44" width="164" height="192" rx="10" fill="#d4f5e3" />
      <circle cx="166" cy="120" r="30" fill="#8a5a3c" /><path d="M136 114q30-40 60 0q-6-30-30-30t-30 30z" fill="#0a0a0a" /><path d="M116 236q0-62 50-62t50 62z" fill="#2b59ff" />
      <circle cx="334" cy="126" r="28" fill="#c98b5f" /><path d="M306 122q28-34 56 0v-6q-28-22-56 0z" fill="#0a0a0a" /><path d="M286 236q0-58 48-58t48 58z" fill="#ff6b4a" />
      <path d="M30 260 H470 L450 286 H50Z" fill="#c9d4e6" />
      <circle className="a-pulse" cx="410" cy="58" r="6" fill="#ff6b4a" />
    </svg>
  );
}

export function BuildingsArt() {
  return (
    <svg viewBox="0 0 340 220" className="block w-full h-auto" aria-hidden="true">
      <ellipse cx="170" cy="204" rx="160" ry="12" fill="#0a0a0a" opacity=".08" />
      <g className="a-rise"><rect x="20" y="96" width="70" height="104" rx="6" fill="#fff" /><path d="M14 98 L55 70 L96 98Z" fill="#b7337a" /><rect x="46" y="170" width="18" height="30" rx="9" fill="#0a0a0a" /></g>
      <g className="a-rise" style={{ animationDelay: ".15s" }}><rect x="110" y="70" width="120" height="130" rx="6" fill="#fffaf2" /><path d="M102 72 L170 38 L238 72Z" fill="#ffcf9e" /><rect x="148" y="10" width="4" height="30" fill="#0a0a0a" /><path className="a-wave" d="M152 10 h22 l-5 6 5 6 h-22z" fill="#ff6b4a" /><rect x="156" y="150" width="28" height="50" rx="14" fill="#0a0a0a" /></g>
      <g className="a-rise" style={{ animationDelay: ".3s" }}><rect x="250" y="56" width="70" height="144" rx="6" fill="#2b59ff" /><rect x="276" y="168" width="18" height="32" rx="4" fill="#0a0a0a" /></g>
    </svg>
  );
}

export function GaugeArt() {
  return (
    <svg viewBox="0 0 300 220" className="block w-full h-auto" aria-hidden="true">
      <path d="M30 150 A120 120 0 0 1 270 150" fill="none" stroke="#fff" strokeWidth="34" strokeLinecap="round" />
      <path d="M30 150 A120 120 0 0 1 90 46" fill="none" stroke="#ff9f43" strokeWidth="34" strokeLinecap="round" />
      <path d="M95 43 A120 120 0 0 1 205 43" fill="none" stroke="#3b82f6" strokeWidth="34" />
      <path d="M210 46 A120 120 0 0 1 270 150" fill="none" stroke="#1fae6a" strokeWidth="34" strokeLinecap="round" />
      <g style={{ animation: "gauge 5s ease-in-out infinite", transformOrigin: "150px 150px" }}><path d="M146 150 L150 50 L154 150Z" fill="#0a0a0a" /></g>
      <circle cx="150" cy="150" r="14" fill="#0a0a0a" /><circle cx="150" cy="150" r="5" fill="#ffd23f" />
      <style>{`@keyframes gauge{0%,100%{transform:rotate(-50deg)}50%{transform:rotate(40deg)}}`}</style>
    </svg>
  );
}

export function NetworkArt() {
  const nodes: [number, number, string][] = [[80, 70, "#2b59ff"], [270, 64, "#ff6b4a"], [96, 190, "#178a57"], [262, 186, "#b7337a"]];
  return (
    <svg viewBox="0 0 340 240" className="block w-full h-auto" aria-hidden="true">
      <path d="M80 70 L170 120 L270 64 M170 120 L96 190 M170 120 L262 186" stroke="#2563eb" strokeWidth="3" fill="none" strokeDasharray="6 6">
        <animate attributeName="stroke-dashoffset" from="0" to="-24" dur="1.2s" repeatCount="indefinite" />
      </path>
      <circle className="a-pulse" cx="170" cy="120" r="36" fill="#2563eb" opacity=".35" /><circle cx="170" cy="120" r="34" fill="#0a0a0a" /><path d="M152 118 h36 M152 130 h22" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      {nodes.map(([x, y, c], i) => (
        <g key={x} className="n-node" style={{ "--i": i } as React.CSSProperties}><circle cx={x} cy={y} r="26" fill={c} /><circle cx={x} cy={y - 6} r="9" fill="#fff" /><path d={`M${x - 16} ${y + 16}q16-18 32 0`} fill="#fff" /></g>
      ))}
      <circle className="a-pulse" cx="290" cy="44" r="7" fill="#1fae6a" />
    </svg>
  );
}

export function BriefcaseArt() {
  return (
    <svg viewBox="0 0 320 230" className="block w-full h-auto" aria-hidden="true">
      <ellipse cx="160" cy="214" rx="140" ry="10" fill="#0a0a0a" opacity=".08" />
      <rect x="60" y="70" width="200" height="140" rx="18" fill="#c28a00" /><rect x="60" y="70" width="200" height="56" rx="18" fill="#d99c06" />
      <rect x="122" y="40" width="76" height="36" rx="10" fill="none" stroke="#8a6200" strokeWidth="10" /><rect x="146" y="112" width="28" height="26" rx="6" fill="#ffd23f" />
      <g className="a-bob"><rect x="216" y="18" width="84" height="104" rx="10" fill="#fff" stroke="#e3e8f3" strokeWidth="2" /><rect x="230" y="34" width="56" height="8" rx="4" fill="#0a0a0a" />
        <path d="M232 62 l7 7 13-14 M232 88 l7 7 13-14" stroke="#1fae6a" strokeWidth="4" fill="none" strokeLinecap="round" /></g>
    </svg>
  );
}

export function ChartArt() {
  return (
    <svg viewBox="0 0 300 220" className="block w-full h-auto" aria-hidden="true">
      <rect x="20" y="200" width="260" height="4" rx="2" fill="#e2b8a4" />
      {[[36, 130, 70, "#ffc2a6"], [88, 100, 100, "#ff9f7a"], [140, 70, 130, "#ff6b4a"], [192, 40, 160, "#e0452b"]].map(([x, y, h, c], i) => (
        <rect key={i} className="a-rise" style={{ animationDelay: `${i * 0.15}s` }} x={x as number} y={y as number} width="38" height={h as number} rx="8" fill={c as string} />
      ))}
      <g className="a-bob"><g transform="translate(236 6) rotate(40)"><path d="M14 0 C26 10 26 34 20 46 H8 C2 34 2 10 14 0Z" fill="#fff" /><circle cx="14" cy="20" r="6" fill="#2b59ff" /><path d="M9 46 h10 l-5 14z" fill="#ffd23f" /></g></g>
    </svg>
  );
}

export function ExamArt() {
  return (
    <svg viewBox="0 0 300 220" className="block w-full h-auto" aria-hidden="true">
      <ellipse cx="150" cy="208" rx="120" ry="9" fill="#0a0a0a" opacity=".08" />
      <rect x="60" y="20" width="180" height="186" rx="14" fill="#fff" /><rect x="110" y="10" width="80" height="24" rx="8" fill="#00897b" />
      {[64, 100, 136].map((y) => <g key={y}><circle cx="86" cy={y} r="8" fill="none" stroke="#00897b" strokeWidth="3" /><rect x="104" y={y - 4} width="100" height="8" rx="4" fill="#e3e8f3" /></g>)}
      <circle cx="86" cy="64" r="4" fill="#00897b" />
      <rect x="86" y="170" width="128" height="22" rx="11" fill="#ff6b4a" />
      <circle className="a-pulse" cx="252" cy="40" r="22" fill="#ffd23f" /><path d="M252 30v10l7 5" stroke="#0a0a0a" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function TypeArt({ type }: { type: string }) {
  const map: Record<string, [string, string]> = {
    IIT: ["transparent", "#0a0a0a"], NIT: ["transparent", "#0a0a0a"], IIIT: ["transparent", "#2563eb"],
    State: ["transparent", "#2563eb"], Private: ["transparent", "#0a0a0a"], Management: ["transparent", "#2563eb"],
  };
  const [bg, c] = map[type] ?? map.State;
  return (
    <svg viewBox="0 0 320 200" className="block w-full h-auto" style={{ background: bg }} aria-hidden="true">
      <rect x="-400" y="168" width="1120" height="60" fill={c} opacity=".22" />
      <g className="t-base"><rect x="100" y="96" width="120" height="74" fill="#fffaf2" /><rect className="t-door" x="150" y="130" width="20" height="38" rx="10" fill="#0a0a0a" /></g>
      <g className="t-roof"><path d="M90 98 L160 66 L230 98Z" fill={c} />
      <rect x="138" y="40" width="44" height="28" fill="#fffaf2" /><path d="M134 42 A26 26 0 0 1 186 42Z" fill={c} /></g>
      <circle cx="52" cy="140" r="26" fill="#5cc08a" /><circle cx="276" cy="142" r="24" fill="#5cc08a" />
      <circle className="a-pulse" cx="262" cy="46" r="18" fill="#ffd23f" />
    </svg>
  );
}
