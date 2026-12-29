import type { ReactNode } from 'react';

/* The day is the app's picture of time: the sun stands over the past, the moon over now. */

const Svg = ({ box, fit = 'xMidYMid slice', children }: { box: string; fit?: string; children: ReactNode }) => (
  <svg viewBox={box} preserveAspectRatio={fit} aria-hidden="true">
    {children}
  </svg>
);

const Tree = ({ x, y, color }: { x: number; y: number; color: string }) => (
  <path
    d={`M${x} ${y}v-44m-13 13 13 15 12-18`}
    fill="none"
    stroke={color}
    strokeWidth="3.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

const House = ({ x, y, roof, wall }: { x: number; y: number; roof: string; wall: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M10 0v-44h64V0" fill={wall} />
    <path d="m0-42 42-33 42 33Z" fill={roof} />
    <rect x="19" y="-33" width="15" height="18" rx="2" fill="#f4dfaa" />
    <rect x="48" y="-32" width="15" height="32" rx="2" fill={roof} />
  </g>
);

export const Sun = () => (
  <svg className="sun" viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="9" fill="currentColor" />
    <path
      d="M20 2v5m0 26v5M2 20h5m26 0h5M7 7l4 4m18 18 4 4M7 33l4-4M29 11l4-4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const HeroScene = () => (
  <Svg box="0 0 200 190" fit="xMaxYMax slice">
    <circle cx="142" cy="48" r="28" fill="#fff2bd" />
    <path d="M0 190C40 150 70 110 112 102S160 74 200 78V190Z" fill="#c47a44" />
    <path d="M10 190C52 134 92 142 122 128s50-30 78-24v86Z" fill="#76876a" />
    <path d="M88 190c14-26 42-38 60-39s34 7 52 3v36Z" fill="#3e5a49" />
    <path d="M146 192c-32-20-14-34 4-41" fill="none" stroke="#e3c98e" strokeWidth="9" />
    <path d="M182 106V76m-8 8 8 9 8-13" fill="none" stroke="#354e3e" strokeWidth="2.5" strokeLinecap="round" />
  </Svg>
);

const topicScenes: Record<string, ReactNode> = {
  second: (
    <>
      <rect width="120" height="80" fill="#e9ca82" />
      <circle cx="84" cy="24" r="14" fill="#fff4c4" />
      <path d="M0 58Q38 14 78 54L120 34V80H0" fill="#9da47b" />
      <path d="M0 74Q50 46 120 66V80H0" fill="#536e53" />
    </>
  ),
  third: (
    <>
      <rect width="120" height="80" fill="#dca88d" />
      <circle cx="36" cy="38" r="15" fill="#f7d9a3" />
      <path d="M0 58Q52 30 120 48V80H0" fill="#a06c55" />
      <path d="M0 72Q66 48 120 64V80H0" fill="#5d6b58" />
      <path d="M72 82C58 70 66 62 76 52" fill="none" stroke="#e7c596" strokeWidth="5" />
    </>
  ),
  mixed: (
    <>
      <rect width="60" height="80" fill="#e9ca82" />
      <rect x="60" width="60" height="80" fill="#456561" />
      <circle cx="34" cy="26" r="12" fill="#fff4c4" />
      <path d="M88 12a13 13 0 1 0 12 19 14 14 0 0 1-12-19" fill="#f4dfaa" />
      <path d="M0 56Q40 30 120 50V80H0" fill="#819682" />
      <path d="M0 72Q76 46 120 66V80H0" fill="#2e5049" />
    </>
  ),
  deduction: (
    <>
      <rect width="120" height="80" fill="#8aa5a0" />
      <path d="M44 32a10 10 0 0 1 3-20 14 14 0 0 1 26 2 9 9 0 0 1 2 18Z" fill="#f3f0df" />
      <path d="m48 40-4 9m16-9-4 9m16-9-4 9" stroke="#f3f0df" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M0 62Q48 40 120 56V80H0" fill="#5d7e73" />
      <path d="M0 74Q60 58 120 70V80H0" fill="#2c4945" />
      <ellipse cx="66" cy="70" rx="15" ry="3" fill="#b9cfc6" />
    </>
  ),
  regret: (
    <>
      <rect width="120" height="80" fill="#54506a" />
      <circle cx="60" cy="50" r="19" fill="#e9a76e" />
      <path d="M0 56Q36 40 66 52T120 46V80H0" fill="#8a5f62" />
      <path d="M0 72Q58 54 120 68V80H0" fill="#33404a" />
      <path d="M26 66V46m-6 6 6 7 6-9" fill="none" stroke="#33404a" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
};

export const TopicScene = ({ id }: { id: string }) => <Svg box="0 0 120 80">{topicScenes[id]}</Svg>;

const moon = 'M264 34a23 23 0 1 0 24 32 26 26 0 0 1-24-32';
const deckScenes: Record<string, ReactNode> = {
  it: (
    <>
      <rect width="340" height="205" fill="#263f45" />
      <path d={moon} fill="#f0d897" />
      <g fill="#d7ddbb">
        <circle cx="193" cy="43" r="1.5" />
        <circle cx="302" cy="98" r="1.5" />
        <circle cx="39" cy="56" r="1.5" />
        <circle cx="114" cy="36" r="1.2" />
      </g>
      <path d="M0 145Q63 83 142 131T340 128V205H0" fill="#5d7e73" />
      <path d="M0 171Q68 127 162 166T340 152V205H0" fill="#8ea48b" />
      <path d="M0 193Q108 153 340 194V205H0" fill="#b6bfa0" />
      <path d="M146 160c13 14 30 24 56 50" fill="none" stroke="#e8d6aa" strokeWidth="12" />
      <House x={97} y={160} roof="#2c4945" wall="#d5b88b" />
      <Tree x={58} y={164} color="#36564c" />
      <Tree x={290} y={170} color="#36564c" />
      <path d="m216 95-8 13h10l-8 13" fill="none" stroke="#e6c277" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  meetings: (
    <>
      <rect width="340" height="205" fill="#dca88d" />
      <circle cx="170" cy="92" r="44" fill="#f7d9a3" />
      <path d="M0 134Q90 88 176 128T340 112V205H0" fill="#b57b5c" />
      <path d="M0 168Q92 122 176 160T340 146V205H0" fill="#8d9a76" />
      <path d="M0 192Q120 160 340 188V205H0" fill="#56725d" />
      <path d="M96 164q74 42 158-4" fill="none" stroke="#f2dbab" strokeWidth="10" strokeLinecap="round" />
      <House x={40} y={160} roof="#7a4736" wall="#f2dfbf" />
      <House x={220} y={156} roof="#3e5a49" wall="#e9cf9f" />
      <Tree x={322} y={160} color="#3e5a49" />
    </>
  ),
  everyday: (
    <>
      <rect width="340" height="205" fill="#e9ca82" />
      <circle cx="262" cy="58" r="28" fill="#fff4c4" />
      <path d="M0 132Q80 70 164 124T340 104V205H0" fill="#c98f58" />
      <path d="M0 164Q84 116 178 156T340 140V205H0" fill="#9da47b" />
      <path d="M0 190Q130 150 340 184V205H0" fill="#536e53" />
      <path d="M172 210c-40-22 46-32 10-54" fill="none" stroke="#f2dbab" strokeWidth="12" />
      <House x={62} y={160} roof="#a64c30" wall="#fbeccb" />
      <Tree x={226} y={162} color="#3e5a49" />
      <Tree x={296} y={166} color="#3e5a49" />
    </>
  ),
};

export const DeckScene = ({ id }: { id: string }) => <Svg box="0 0 340 205">{deckScenes[id]}</Svg>;

export const Hills = () => (
  <Svg box="0 0 390 170" fit="none">
    <path d="M0 60Q74 0 166 64T390 36V170H0" fill="#dfac7d" />
    <path d="M0 92Q98 52 179 100T390 72V170H0" fill="#a6ae83" />
    <path d="M0 134Q102 104 209 138T390 122V170H0" fill="#6f8868" />
  </Svg>
);

export const TimeHills = () => (
  <Svg box="0 0 340 90" fit="none">
    <path className="hill-far" d="M0 26Q64 0 128 24T340 14V90H0" />
    <path className="hill-near" d="M0 56Q85 30 166 54T340 42V90H0" />
  </Svg>
);
