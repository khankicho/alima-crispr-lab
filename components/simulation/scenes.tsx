import { NUCLEASES } from "./nucleases";
import { normalizeSequence as normalizeSeq, reverseComplement as reverseComp } from "./sequence";
import type { SimLocale } from "./labels";
import type { PamSite, RepairPath, SimulationStep } from "./types";

const T = {
  en: {
    membrane: "plasma membrane",
    cytoplasm: "cytoplasm",
    nucleus: "nucleus",
    envelope: "nuclear envelope",
    nucleolus: "nucleolus",
    pore: "nuclear pore",
    zoom: "zoom into the nucleus",
    chromatin: "chromatin: DNA on nucleosomes",
    chromosome: "condensed chromosome",
    helix: "B-DNA double helix",
    backbone: "sugar-phosphate backbone",
    major: "major groove",
    minor: "minor groove",
    hbonds: "A–T: 2 H-bonds, G–C: 3 H-bonds",
    spacer: "spacer (guide), 20 nt",
    scaffold: "scaffold (tracrRNA-derived)",
    cas12aScaffold: "direct repeat",
    seed: "seed, 8–12 nt next to the PAM",
    fromPam: "pairing starts at the PAM and extends through the seed",
    scan: "Cas9–gRNA scans DNA for a PAM",
    grna: "gRNA",
    cas9: "Cas9",
    rloop: "R-loop: displaced non-target strand",
    pairing: "gRNA–target strand duplex",
    unwind: "DNA unwound",
    target: "target strand",
    nonTarget: "non-target strand",
    blunt: "blunt-ended DSB, 3 bp on the PAM-proximal side",
    staggered: "staggered DSB distal to the PAM, 5′ overhang",
    cutNt: "cuts the non-target strand",
    cutT: "cuts the target strand",
    fork: "DSB: which repair path?",
    nhejSteps: ["Ku70/80", "DNA-PKcs", "LIG4/XRCC4"],
    nhejOut: "indels, often +1 insertion; frameshift can knock out a gene",
    mmejSteps: ["resection", "microhomology annealing", "flap removal, ligation"],
    mmejOut: "deletions between short homologies",
    hdrSteps: ["end resection", "RAD51 filament", "donor template (ssODN / plasmid)"],
    hdrOut: "precise edit; mainly in S/G2",
    chosen: "chosen",
    pool: "pool of edited cells",
    wt: "WT allele",
    indel: "indel allele",
    precise: "precise edit",
    mosaic: "mosaic pool: cells carry different alleles",
    analysis: "continue to the analysis panel",
    noPam: "no PAM for this target",
    micro: "microhomology",
    donor: "donor",
  },
  ru: {
    membrane: "плазматическая мембрана",
    cytoplasm: "цитоплазма",
    nucleus: "ядро",
    envelope: "ядерная оболочка",
    nucleolus: "ядрышко",
    pore: "ядерная пора",
    zoom: "приближение к ядру",
    chromatin: "хроматин: ДНК на нуклеосомах",
    chromosome: "конденсированная хромосома",
    helix: "двойная спираль B-ДНК",
    backbone: "сахарофосфатный остов",
    major: "большая бороздка",
    minor: "малая бороздка",
    hbonds: "A–T: 2 водородные связи, G–C: 3",
    spacer: "спейсер (гид), 20 нт",
    scaffold: "скаффолд (из tracrRNA)",
    cas12aScaffold: "прямой повтор",
    seed: "seed, 8–12 нт рядом с PAM",
    fromPam: "спаривание начинается от PAM и идёт через seed",
    scan: "Cas9–gRNA сканирует ДНК в поисках PAM",
    grna: "gRNA",
    cas9: "Cas9",
    rloop: "R-петля: вытесненная нецелевая цепь",
    pairing: "дуплекс gRNA и цепи-мишени",
    unwind: "ДНК расплетена",
    target: "цепь-мишень",
    nonTarget: "нецелевая цепь",
    blunt: "DSB с тупыми концами, за 3 п.н. до PAM",
    staggered: "ступенчатый DSB дистально от PAM, 5′-выступ",
    cutNt: "режет нецелевую цепь",
    cutT: "режет цепь-мишень",
    fork: "DSB: какой путь репарации?",
    nhejSteps: ["Ku70/80", "DNA-PKcs", "LIG4/XRCC4"],
    nhejOut: "индели, часто вставка +1; сдвиг рамки может выключить ген",
    mmejSteps: ["резекция", "отжиг микрогомологий", "удаление флэпов, лигирование"],
    mmejOut: "делеции между короткими гомологиями",
    hdrSteps: ["резекция концов", "филамент RAD51", "донорная матрица (ssODN / плазмида)"],
    hdrOut: "точная правка; в основном в S/G2",
    chosen: "выбрано",
    pool: "пул отредактированных клеток",
    wt: "аллель WT",
    indel: "аллель с инделом",
    precise: "точная правка",
    mosaic: "мозаичный пул: клетки несут разные аллели",
    analysis: "переход к панели анализа",
    noPam: "для этой мишени нет PAM",
    micro: "микрогомология",
    donor: "донор",
  },
  kk: {
    membrane: "плазмалық мембрана",
    cytoplasm: "цитоплазма",
    nucleus: "ядро",
    envelope: "ядро қабықшасы",
    nucleolus: "ядрошық",
    pore: "ядролық тесік",
    zoom: "ядроға жақындау",
    chromatin: "хроматин: нуклеосомалардағы ДНҚ",
    chromosome: "конденсацияланған хромосома",
    helix: "B-ДНҚ қос спиралі",
    backbone: "қант-фосфат қаңқасы",
    major: "үлкен ойық",
    minor: "кіші ойық",
    hbonds: "A–T: 2 сутектік байланыс, G–C: 3",
    spacer: "спейсер (гид), 20 нт",
    scaffold: "скаффолд (tracrRNA-дан)",
    cas12aScaffold: "тура қайталау",
    seed: "seed, PAM жанындағы 8–12 нт",
    fromPam: "жұптасу PAM-нан басталып, seed арқылы жүреді",
    scan: "Cas9–gRNA PAM іздеп ДНҚ-ны сканерлейді",
    grna: "gRNA",
    cas9: "Cas9",
    rloop: "R-ілмек: ығыстырылған нысана емес тізбек",
    pairing: "gRNA мен нысана-тізбектің дуплексі",
    unwind: "ДНҚ тарқатылған",
    target: "нысана-тізбек",
    nonTarget: "нысана емес тізбек",
    blunt: "доғал ұшты DSB, PAM-ға дейін 3 н.ж.",
    staggered: "PAM-нан алыс сатылы DSB, 5′-шығыңқы ұш",
    cutNt: "нысана емес тізбекті кеседі",
    cutT: "нысана-тізбекті кеседі",
    fork: "DSB: қай репарация жолы?",
    nhejSteps: ["Ku70/80", "DNA-PKcs", "LIG4/XRCC4"],
    nhejOut: "инделдер, жиі +1 инсерция; рамканың жылжуы генді өшіруі мүмкін",
    mmejSteps: ["резекция", "микрогомологиялардың жұптасуы", "флэптерді жою, лигирлеу"],
    mmejOut: "қысқа гомологиялар арасындағы делециялар",
    hdrSteps: ["ұштардың резекциясы", "RAD51 филаменті", "донорлық матрица (ssODN / плазмида)"],
    hdrOut: "дәл өзгеріс; негізінен S/G2 фазасында",
    chosen: "таңдалды",
    pool: "редакцияланған жасушалар пулы",
    wt: "WT аллелі",
    indel: "инделі бар аллель",
    precise: "дәл өзгеріс",
    mosaic: "мозаикалық пул: жасушалар әртүрлі аллельдер алып жүреді",
    analysis: "талдау панеліне өту",
    noPam: "бұл нысана үшін PAM жоқ",
    micro: "микрогомология",
    donor: "донор",
  },
} as const;

type Labels = (typeof T)[SimLocale];

const BASE_FILL: Record<string, string> = { A: "#dbeafe", T: "#fee2e2", G: "#d1fae5", C: "#fef3c7" };
const BASE_INK: Record<string, string> = { A: "#1e3a8a", T: "#991b1b", G: "#065f46", C: "#854d0e" };
const FONT = "ui-sans-serif, system-ui, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

const COMP: Record<string, string> = { A: "T", T: "A", G: "C", C: "G", U: "A" };
function complementOf(seq: string) {
  return seq.split("").map((b) => COMP[b] ?? b).join("");
}

interface BaseOpts {
  fill?: string;
  stroke?: string;
  rna?: boolean;
  dim?: boolean;
}

function Base({ b, x, y, w, h = 20, o = {} }: { b: string; x: number; y: number; w: number; h?: number; o?: BaseOpts }) {
  const letter = o.rna && b === "T" ? "U" : b;
  return (
    <g opacity={o.dim ? 0.45 : 1}>
      <rect x={x + 0.6} y={y} width={w - 1.2} height={h} rx={3} fill={o.fill ?? BASE_FILL[b] ?? "#f4f4f5"} stroke={o.stroke ?? "#a1a1aa"} strokeWidth={o.stroke ? 1.6 : 0.8} />
      <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" fontFamily={MONO} fontSize={Math.min(13, w * 0.62)} fontWeight={700} fill={BASE_INK[b] ?? "#18181b"}>
        {letter}
      </text>
    </g>
  );
}

function Strand({ seq, x, y, w, h, highlight, rna }: { seq: string; x: number; y: number; w: number; h?: number; highlight?: (i: number) => BaseOpts | null; rna?: boolean }) {
  return (
    <g>
      {seq.split("").map((b, i) => (
        <Base key={i} b={b} x={x + i * w} y={y} w={w} h={h} o={{ rna, ...(highlight?.(i) ?? {}) }} />
      ))}
    </g>
  );
}

/** Hydrogen bonds between paired bases: 2 for A–T, 3 for G–C. */
function HBonds({ top, x, y1, y2, w }: { top: string; x: number; y1: number; y2: number; w: number }) {
  return (
    <g stroke="#71717a" strokeWidth={1}>
      {top.split("").map((b, i) => {
        const cx = x + i * w + w / 2;
        const n = b === "G" || b === "C" ? 3 : 2;
        const offs = n === 3 ? [-3, 0, 3] : [-1.8, 1.8];
        return offs.map((o) => <line key={`${i}-${o}`} x1={cx + o} y1={y1} x2={cx + o} y2={y2} />);
      })}
    </g>
  );
}

function Label({ x, y, children, fill = "#27272a", size = 13, anchor = "middle", weight = 500 }: { x: number; y: number; children: React.ReactNode; fill?: string; size?: number; anchor?: "start" | "middle" | "end"; weight?: number }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontSize={size} fontWeight={weight} fill={fill}>
      {children}
    </text>
  );
}

export interface SceneProps {
  step: SimulationStep;
  locale: SimLocale;
  spacer: string;
  site: PamSite | null;
  locus: string;
  nuclease: keyof typeof NUCLEASES;
  repairPath: RepairPath | null;
  progress: number;
}

const ARROWS = (
  <defs>
    <marker id="sim-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
      <path d="M0 0 L9 4.5 L0 9 z" fill="#111827" />
    </marker>
    <marker id="sim-arrow-blue" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
      <path d="M0 0 L9 4.5 L0 9 z" fill="#1d4ed8" />
    </marker>
    <radialGradient id="sim-bead" cx="32%" cy="28%" r="72%">
      <stop offset="0" stopColor="#f3e8ff" />
      <stop offset="0.42" stopColor="#c4b5fd" />
      <stop offset="1" stopColor="#5b21b6" />
    </radialGradient>
    <radialGradient id="sim-bead-deep" cx="32%" cy="28%" r="72%">
      <stop offset="0" stopColor="#ddd6fe" />
      <stop offset="0.5" stopColor="#8b5cf6" />
      <stop offset="1" stopColor="#3b0764" />
    </radialGradient>
    <radialGradient id="sim-ku" cx="35%" cy="30%" r="70%">
      <stop offset="0" stopColor="#fecdd3" />
      <stop offset="0.55" stopColor="#fb7185" />
      <stop offset="1" stopColor="#9f1239" />
    </radialGradient>
    <radialGradient id="sim-pk" cx="35%" cy="30%" r="70%">
      <stop offset="0" stopColor="#fde68a" />
      <stop offset="0.55" stopColor="#f59e0b" />
      <stop offset="1" stopColor="#92400e" />
    </radialGradient>
    <radialGradient id="sim-lig" cx="35%" cy="30%" r="70%">
      <stop offset="0" stopColor="#bbf7d0" />
      <stop offset="0.55" stopColor="#34d399" />
      <stop offset="1" stopColor="#065f46" />
    </radialGradient>
    <linearGradient id="sim-stage" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#102033" />
      <stop offset="1" stopColor="#07111c" />
    </linearGradient>
    <linearGradient id="sim-cas9" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#e0f2fe" />
      <stop offset="1" stopColor="#bae6fd" />
    </linearGradient>
    <radialGradient id="sim-nuc" cx="0.35" cy="0.35" r="0.8">
      <stop offset="0" stopColor="#eef2ff" />
      <stop offset="1" stopColor="#c7d2fe" />
    </radialGradient>
    <radialGradient id="sim-rec-lobe" cx="32%" cy="26%" r="78%">
      <stop offset="0" stopColor="#6f9d92" />
      <stop offset="0.42" stopColor="#0f766e" />
      <stop offset="1" stopColor="#0b3330" />
    </radialGradient>
    <radialGradient id="sim-nuc-lobe" cx="34%" cy="24%" r="78%">
      <stop offset="0" stopColor="#f3b27a" />
      <stop offset="0.48" stopColor="#c2410c" />
      <stop offset="1" stopColor="#6c2a0e" />
    </radialGradient>
    <linearGradient id="sim-bone-ink" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#78716c" />
      <stop offset="0.45" stopColor="#3f3a34" />
      <stop offset="1" stopColor="#1c1917" />
    </linearGradient>
    <linearGradient id="sim-bone-copper" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#e7c79a" />
      <stop offset="0.5" stopColor="#a16207" />
      <stop offset="1" stopColor="#6b3f0a" />
    </linearGradient>
    <radialGradient id="sim-ku-ring" cx="32%" cy="28%" r="75%">
      <stop offset="0" stopColor="#f0b27a" />
      <stop offset="0.55" stopColor="#c2410c" />
      <stop offset="1" stopColor="#7c2d12" />
    </radialGradient>
    <radialGradient id="sim-pk-body" cx="34%" cy="26%" r="78%">
      <stop offset="0" stopColor="#f6c98a" />
      <stop offset="0.5" stopColor="#b45309" />
      <stop offset="1" stopColor="#6b3f0a" />
    </radialGradient>
    <radialGradient id="sim-rad-bead" cx="32%" cy="28%" r="72%">
      <stop offset="0" stopColor="#7dbeb0" />
      <stop offset="0.5" stopColor="#0f766e" />
      <stop offset="1" stopColor="#0b3330" />
    </radialGradient>
    <linearGradient id="sim-card" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbf6ea" />
      <stop offset="1" stopColor="#efe2c8" />
    </linearGradient>
    <filter id="sim-depth" x="-18%" y="-18%" width="140%" height="150%">
      <feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#44403c" floodOpacity="0.32" />
    </filter>
  </defs>
);

export function Scene(props: SceneProps) {
  const t = T[props.locale];
  const { step } = props;
  return (
    <svg viewBox="0 0 720 420" role="img" className="block h-auto w-full" style={{ maxWidth: "100%" }}>
      <title>{props.locale === "ru" ? `Сцена шага ${step}` : props.locale === "kk" ? `${step}-қадам сахнасы` : `Scene for step ${step}`}</title>
      {ARROWS}
      <style>{`@media (prefers-reduced-motion: no-preference) { .sim-rloop { animation: sim-lift 3.4s ease-in-out infinite; } .sim-cut { animation: sim-pulse 2.2s ease-in-out infinite; } .sim-helix { animation: sim-drift 5.5s ease-in-out infinite; } .sim-open-l { animation: sim-part-l 3.6s ease-in-out infinite; } .sim-open-r { animation: sim-part-r 3.6s ease-in-out infinite; } .sim-ku { animation: sim-settle 4.2s ease-in-out infinite; } .sim-donor { animation: sim-approach 4.4s ease-in-out infinite; } .sim-join { animation: sim-pulse 3s ease-in-out infinite; } } @keyframes sim-lift { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } } @keyframes sim-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } } @keyframes sim-drift { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } } @keyframes sim-part-l { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(-7px); } } @keyframes sim-part-r { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(7px); } } @keyframes sim-settle { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(3px); } } @keyframes sim-approach { 0%, 100% { transform: translateY(6px); } 50% { transform: translateY(-2px); } }`}</style>
      <rect className="sim-bg" x="0" y="0" width="720" height="420" fill={step === 4 || step === 5 || step === 6 ? "#f3ead7" : "#ffffff"} />
      {(step === 4 || step === 5 || step === 6) && (
        <g className="sim-frame">
          <rect x="10" y="10" width="700" height="400" rx="18" fill="none" stroke="#c4b08a" strokeWidth="1.5" />
          <rect x="18" y="18" width="684" height="384" rx="14" fill="none" stroke="#e4d3b0" strokeWidth="1" />
        </g>
      )}
      {step === 1 && <CellScene t={t} progress={props.progress} />}
      {step === 2 && <DnaScene t={t} spacer={props.spacer} progress={props.progress} />}
      {step === 3 && <GrnaScene {...props} t={t} />}
      {step === 4 && <BindingScene {...props} t={t} />}
      {step === 5 && <CutScene {...props} t={t} />}
      {step === 6 && <RepairScene t={t} chosen={props.repairPath} />}
      {step === 7 && <OutcomeScene t={t} chosen={props.repairPath} />}
      {step === 8 && <AnalysisScene t={t} />}
    </svg>
  );
}

/* ---------- geometry of the target window ---------- */

interface Win {
  /** Top row: the strand that carries the protospacer sequence and the PAM (non-target strand), 5'->3' left to right when plus. */
  top: string;
  bottom: string;
  pamStart: number;
  pamLen: number;
  spacerStart: number;
  seedStart: number;
  seedLen: number;
  cutTop: number;
  cutBottom: number;
  staggered: boolean;
  pamSide: "3prime" | "5prime";
}

/**
 * Draw the protospacer with its PAM. For a minus-strand site the window is reversed so the
 * picture keeps the conventional orientation with the PAM on its biological side.
 */
function makeWindow(spacer: string, site: PamSite | null, nuclease: SceneProps["nuclease"], locus: string, flankLen = 0): Win {
  const spec = NUCLEASES[nuclease];
  const sp = spacer.length === 20 ? spacer : "NNNNNNNNNNNNNNNNNNNN";
  const pamLen = spec.pamPattern.length;
  const pam = site?.pamSequence ?? "·".repeat(pamLen);
  const proto = sp;
  const flip = site?.protospacerStrand === "minus";
  if (flip && locus) {
    // plus-strand bases across the window, reversed for display
  }
  void flip;
  const threePrime = spec.pamSide === "3prime";
  let flank = "";
  if (flankLen > 0 && !threePrime) {
    const seq = normalizeSeq(locus);
    if (site && site.protospacerStrand === "plus") flank = seq.slice(site.protospacerEnd, site.protospacerEnd + flankLen);
    else if (site && site.protospacerStrand === "minus") {
      flank = reverseComp(seq.slice(Math.max(0, site.protospacerStart - flankLen), site.protospacerStart));
    }
    flank = flank.padEnd(flankLen, "·");
  }
  const top = threePrime ? proto + pam : pam + proto + flank;
  const spacerStart = threePrime ? 0 : pamLen;
  const pamStart = threePrime ? 20 : 0;
  const seedLen = 10;
  const seedStart = threePrime ? spacerStart + 20 - seedLen : spacerStart;
  let cutTop: number;
  let cutBottom: number;
  if (spec.cut.kind === "blunt") {
    const d = spec.cut.offsetFromPamProximalEnd;
    cutTop = threePrime ? spacerStart + 20 - d : spacerStart + d;
    cutBottom = cutTop;
  } else {
    cutTop = spacerStart + spec.cut.nonTargetFromPamDistalEnd;
    cutBottom = spacerStart + spec.cut.targetFromPamDistalEnd;
  }
  return {
    top,
    bottom: complementOf(top.replace(/·/g, "N")).replace(/N/g, "·"),
    pamStart,
    pamLen,
    spacerStart,
    seedStart,
    seedLen,
    cutTop,
    cutBottom,
    staggered: spec.cut.kind === "staggered",
    pamSide: spec.pamSide,
  };
}

function windowHighlight(w: Win, opts: { seed?: boolean } = {}) {
  return (i: number): BaseOpts | null => {
    if (i >= w.pamStart && i < w.pamStart + w.pamLen) return { fill: "#fecaca", stroke: "#b91c1c" };
    if (opts.seed && i >= w.seedStart && i < w.seedStart + w.seedLen) return { fill: "#bbf7d0", stroke: "#047857" };
    return null;
  };
}

/* ---------- step 1 ---------- */

function CellScene({ t, progress }: { t: Labels; progress: number }) {
  const z = 1 + Math.min(1, Math.max(0, progress)) * 0.9;
  return (
    <g>
      <g transform={`translate(${400 - 400 * z} ${215 - 215 * z}) scale(${z})`}>
        {/* cell body with membrane */}
        <path d="M70 220 C 60 90, 230 40, 400 48 C 600 56, 680 140, 660 230 C 640 330, 470 380, 310 366 C 150 352, 80 320, 70 220 Z" fill="#eff6ff" stroke="#1e40af" strokeWidth="7" />
        <path d="M78 220 C 70 98, 232 50, 400 58 C 592 66, 670 144, 651 228" fill="none" stroke="#93c5fd" strokeWidth="2" />
        {/* organelles */}
        <g fill="#fde68a" stroke="#b45309" strokeWidth="1.5">
          <ellipse cx="170" cy="150" rx="34" ry="13" transform="rotate(-25 170 150)" />
          <ellipse cx="560" cy="290" rx="36" ry="13" transform="rotate(20 560 290)" />
          <ellipse cx="210" cy="300" rx="30" ry="11" transform="rotate(15 210 300)" />
        </g>
        <g fill="none" stroke="#b45309" strokeWidth="1">
          <path d="M146 150 q12 -6 24 0 t24 0" transform="rotate(-25 170 150)" />
          <path d="M536 290 q12 -6 24 0 t24 0" transform="rotate(20 560 290)" />
        </g>
        {/* ER */}
        <path d="M520 110 q30 14 0 28 q-30 14 0 28 q30 14 0 28" fill="none" stroke="#7c3aed" strokeWidth="2.5" opacity="0.7" />
        <path d="M540 104 q30 14 0 28 q-30 14 0 28 q30 14 0 28" fill="none" stroke="#7c3aed" strokeWidth="2.5" opacity="0.7" />
        {/* nucleus */}
        <circle cx="390" cy="210" r="112" fill="url(#sim-nuc)" stroke="#3730a3" strokeWidth="5" />
        <circle cx="390" cy="210" r="104" fill="none" stroke="#818cf8" strokeWidth="1.5" strokeDasharray="3 9" />
        {[200, 230, 260, 300, 330].map((a) => {
          const r = (a * Math.PI) / 180;
          return <circle key={a} cx={390 + 108 * Math.cos(r)} cy={210 + 108 * Math.sin(r)} r="5" fill="#ffffff" stroke="#3730a3" strokeWidth="1.5" />;
        })}
        {/* chromatin inside nucleus */}
        <path d="M320 190 q15 -18 30 0 t30 0 t30 0 M315 240 q18 -16 36 0 t36 0 t36 0 M345 160 q14 12 28 0" fill="none" stroke="#6d28d9" strokeWidth="2.5" opacity="0.8" />
        <circle cx="420" cy="232" r="30" fill="#a5b4fc" stroke="#4338ca" strokeWidth="2" />
        <Label x={390} y={130} fill="#312e81" weight={600}>{t.nucleus}</Label>
        <Label x={420} y={236} size={11} fill="#1e1b4b">{t.nucleolus}</Label>
      </g>
      <Label x={150} y={34} anchor="start" fill="#1e3a8a" weight={600}>{t.membrane}</Label>
      <Label x={70} y={400} anchor="start" fill="#1e40af">{t.cytoplasm}</Label>
      <Label x={650} y={400} anchor="end" fill="#3730a3" size={12}>{t.pore}</Label>
      <line x1="640" y1="392" x2="560" y2="330" stroke="#3730a3" strokeWidth="1" />
      <g>
        <Label x={560} y={34} fill="#4c1d95" size={12}>{t.zoom}</Label>
        <line x1="520" y1="42" x2="470" y2="90" stroke="#4c1d95" strokeWidth="1.5" markerEnd="url(#sim-arrow)" />
      </g>
    </g>
  );
}

/* ---------- step 2 ---------- */

function DnaScene({ t, spacer, progress }: { t: Labels; spacer: string; progress: number }) {
  const seq = (spacer.length === 20 ? spacer : "ACGTACGTACGTACGTACGT").slice(0, 20);
  const comp = complementOf(seq);
  // helix unwinds as the step progresses
  const amp = 34 * (1 - Math.min(1, Math.max(0, progress)) * 0.85);
  const x0 = 300;
  const x1 = 690;
  const mid = 150;
  const pts = 90;
  const strand = (phase: number) =>
    Array.from({ length: pts + 1 }, (_, k) => {
      const x = x0 + ((x1 - x0) * k) / pts;
      const y = mid + amp * Math.sin((k / pts) * Math.PI * 6 + phase);
      return `${k === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
  const w = 20;
  const bx = 300;
  return (
    <g>
      {/* chromatin: beads on a string */}
      <path d="M30 120 C 60 80, 90 160, 120 120 S 180 80, 210 120" fill="none" stroke="#a78bfa" strokeWidth="3" />
      {[[55, 100], [95, 140], [135, 100], [175, 140]].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="17" fill="#c4b5fd" stroke="#6d28d9" strokeWidth="1.5" />
          <path d={`M${cx - 15} ${cy} a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0`} fill="none" stroke="#7c3aed" strokeWidth="2" />
        </g>
      ))}
      <Label x={120} y={185} size={12}>{t.chromatin}</Label>

      {/* chromosome */}
      <g>
        <path d="M95 225 C 70 250, 70 300, 95 330 C 105 345, 115 345, 118 330 L 118 290 L 128 290 L 128 330 C 131 345, 141 345, 150 330 C 175 300, 175 250, 150 225 C 141 212, 131 212, 128 225 L 128 262 L 118 262 L 118 225 C 115 212, 105 212, 95 225 Z" fill="#ddd6fe" stroke="#6d28d9" strokeWidth="2" />
        <circle cx="123" cy="276" r="6" fill="#6d28d9" />
      </g>
      <Label x={123} y={370} size={12}>{t.chromosome}</Label>
      <line x1="215" y1="250" x2="285" y2="170" stroke="#6d28d9" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#sim-arrow)" />

      {/* helix */}
      <Label x={(x0 + x1) / 2} y={40} weight={600}>{t.helix}</Label>
      {Array.from({ length: 40 }, (_, k) => {
        const x = x0 + ((x1 - x0) * k) / 39;
        const y1 = mid + amp * Math.sin((k / 39) * Math.PI * 6);
        const y2 = mid + amp * Math.sin((k / 39) * Math.PI * 6 + Math.PI);
        return <line key={k} x1={x} y1={y1} x2={x} y2={y2} stroke="#d4d4d8" strokeWidth="2" />;
      })}
      <path d={strand(0)} fill="none" stroke="#4f46e5" strokeWidth="4" strokeLinecap="round" />
      <path d={strand(Math.PI)} fill="none" stroke="#0ea5e9" strokeWidth="4" strokeLinecap="round" />
      <Label x={x0 + 62} y={mid - amp - 14} size={11} fill="#52525b">{amp > 12 ? t.major : ""}</Label>

      {/* base-pair level */}
      <line x1={bx - 8} y1={262} x2={bx + 20 * w + 8} y2={262} stroke="#52525b" strokeWidth="4" strokeLinecap="round" />
      <line x1={bx - 8} y1={330} x2={bx + 20 * w + 8} y2={330} stroke="#52525b" strokeWidth="4" strokeLinecap="round" />
      <Label x={bx - 14} y={266} anchor="end" size={13} weight={700}>{"5′"}</Label>
      <Label x={bx + 20 * w + 14} y={266} anchor="start" size={13} weight={700}>{"3′"}</Label>
      <Label x={bx - 14} y={334} anchor="end" size={13} weight={700}>{"3′"}</Label>
      <Label x={bx + 20 * w + 14} y={334} anchor="start" size={13} weight={700}>{"5′"}</Label>
      <HBonds top={seq} x={bx} y1={286} y2={306} w={w} />
      <Strand seq={seq} x={bx} y={266} w={w} />
      <Strand seq={comp} x={bx} y={310} w={w} />
      <Label x={(bx + bx + 20 * w) / 2} y={356} size={12} fill="#3f3f46">{t.backbone}</Label>
      <Label x={(bx + bx + 20 * w) / 2} y={378} size={12} fill="#3f3f46">{t.hbonds}</Label>
      {/* backbone ticks */}
      <g stroke="#52525b" strokeWidth="1">
        {Array.from({ length: 20 }, (_, i) => (
          <g key={i}>
            <line x1={bx + i * w + w / 2} y1={262} x2={bx + i * w + w / 2} y2={266} />
            <line x1={bx + i * w + w / 2} y1={330} x2={bx + i * w + w / 2} y2={330} />
          </g>
        ))}
      </g>
    </g>
  );
}

/* ---------- step 3 ---------- */

function GrnaScene(props: SceneProps & { t: Labels }) {
  const { t } = props;
  const spec = NUCLEASES[props.nuclease];
  const w = makeWindow(props.spacer, props.site, props.nuclease, props.locus);
  const size = 22;
  const x0 = 360 - ((20 + w.pamLen) * size) / 2 + (spec.pamSide === "5prime" ? 36 : 0);
  const topY = 215;
  const botY = 250;
  const guideY = 150;
  const threePrime = w.pamSide === "3prime";
  const guideSeq = (props.spacer.length === 20 ? props.spacer : "NNNNNNNNNNNNNNNNNNNN");
  const scaffoldX = threePrime ? x0 + w.spacerStart * size - 150 : x0 + (w.spacerStart + 20) * size + 8;
  const seedX = x0 + w.seedStart * size;
  const pamX = x0 + w.pamStart * size;
  // arrow from PAM toward the seed
  const arrowFrom = threePrime ? pamX + w.pamLen * size : pamX;
  const arrowTo = threePrime ? seedX + 10 : seedX + w.seedLen * size - 10;
  return (
    <g>
      {/* scanning complex */}
      <g transform="translate(30 22)">
        <path d="M0 30 C 0 5, 110 0, 130 18 C 150 36, 130 62, 70 64 C 20 66, 0 52, 0 30 Z" fill="url(#sim-cas9)" stroke="#0369a1" strokeWidth="2" />
        <Label x={66} y={38} size={13} fill="#075985" weight={700}>{props.nuclease === "Cas12a" ? "Cas12a" : t.cas9}</Label>
        <path d="M125 44 q30 10 50 -6 q10 18 -6 24" fill="none" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
      </g>
      <Label x={250} y={58} anchor="start" size={13}>{props.nuclease === "Cas12a" ? t.scan.replace("Cas9", "Cas12a") : t.scan}</Label>
      <line x1="250" y1="70" x2="420" y2="70" stroke="#111827" strokeWidth="1.5" strokeDasharray="5 4" markerEnd="url(#sim-arrow)" />

      {/* guide RNA */}
      <rect x={x0 + w.spacerStart * size - 4} y={guideY - 26} width={20 * size + 8} height={22} rx={6} fill="#fde68a" opacity="0" />
      <Strand
        seq={guideSeq}
        x={x0 + w.spacerStart * size}
        y={guideY}
        w={size}
        rna
        highlight={(i) => {
          const gi = w.spacerStart + i;
          return gi >= w.seedStart && gi < w.seedStart + w.seedLen ? { stroke: "#047857", fill: "#bbf7d0" } : { stroke: "#b45309" };
        }}
      />
      <line x1={x0 + w.spacerStart * size} y1={guideY + 24} x2={x0 + (w.spacerStart + 20) * size} y2={guideY + 24} stroke="#d97706" strokeWidth="3" />
      <Label x={x0 + (w.spacerStart + 10) * size} y={guideY - 8} size={13} fill="#92400e" weight={600}>{t.spacer}</Label>
      {/* scaffold hairpins */}
      <g fill="none" stroke="#be185d" strokeWidth="3">
        {threePrime ? (
          <>
            <path d={`M${x0 + w.spacerStart * size} ${guideY + 10} C ${scaffoldX + 110} ${guideY + 10}, ${scaffoldX + 110} ${guideY - 40}, ${scaffoldX + 80} ${guideY - 50} C ${scaffoldX + 60} ${guideY - 58}, ${scaffoldX + 50} ${guideY - 36}, ${scaffoldX + 70} ${guideY - 30}`} />
            <path d={`M${scaffoldX + 80} ${guideY - 50} C ${scaffoldX + 70} ${guideY - 80}, ${scaffoldX + 110} ${guideY - 84}, ${scaffoldX + 104} ${guideY - 56}`} />
          </>
        ) : (
          <path d={`M${scaffoldX - 8} ${guideY + 10} q 30 0 30 -24 q 0 -24 22 -10 q 10 30 -20 34`} />
        )}
      </g>
      <Label x={threePrime ? 24 : scaffoldX + 30} y={guideY + 44} anchor={threePrime ? "start" : "middle"} size={12} fill="#9d174d">{props.nuclease === "Cas12a" ? t.cas12aScaffold : t.scaffold}</Label>
      <Label x={x0 - 12} y={guideY + 15} anchor="end" size={12} weight={600}>{t.grna}</Label>

      {/* pairing ticks between guide and target strand (bottom row) */}
      <g stroke="#9ca3af" strokeWidth="1" strokeDasharray="2 2">
        {Array.from({ length: 20 }, (_, i) => {
          const x = x0 + (w.spacerStart + i) * size + size / 2;
          return <line key={i} x1={x} y1={guideY + 26} x2={x} y2={botY - 2} />;
        })}
      </g>

      {/* DNA */}
      <Strand seq={w.top} x={x0} y={topY} w={size} highlight={windowHighlight(w, { seed: true })} />
      <HBonds top={w.top.replace(/·/g, "N")} x={x0} y1={topY + 21} y2={botY - 1} w={size} />
      <Strand seq={w.bottom} x={x0} y={botY} w={size} highlight={(i) => {
        // target strand bases opposite the seed
        return i >= w.seedStart && i < w.seedStart + w.seedLen ? { stroke: "#047857" } : null;
      }} />
      <Label x={x0 - 10} y={topY + 15} anchor="end" size={11}>{threePrime ? "5′" : "5′"}</Label>
      <Label x={x0 + (20 + w.pamLen) * size + 8} y={topY + 15} anchor="start" size={11}>{"3′"}</Label>
      <Label x={x0 - 10} y={botY + 15} anchor="end" size={11}>{"3′"}</Label>
      <Label x={x0 + (20 + w.pamLen) * size + 8} y={botY + 15} anchor="start" size={11}>{"5′"}</Label>
      <Label x={x0 - 34} y={topY + 15} anchor="end" size={11} fill="#52525b">{""}</Label>

      {/* brackets */}
      <path d={`M${pamX} ${topY - 6} v-6 h${w.pamLen * size} v6`} fill="none" stroke="#b91c1c" strokeWidth="1.5" />
      <Label x={threePrime ? pamX + (w.pamLen * size) / 2 + 6 : pamX + (w.pamLen * size) / 2 - 6} y={guideY - 8} size={12} fill="#991b1b" weight={700}>
        PAM 5′-{spec.pamPattern}-3′{props.site ? "" : ` (${t.noPam})`}
      </Label>
      <line x1={pamX + (w.pamLen * size) / 2} y1={guideY - 2} x2={pamX + (w.pamLen * size) / 2} y2={topY - 14} stroke="#b91c1c" strokeWidth="1" />
      <path d={`M${seedX} ${botY + 26} v6 h${w.seedLen * size} v-6`} fill="none" stroke="#047857" strokeWidth="1.5" />
      <Label x={seedX + (w.seedLen * size) / 2} y={botY + 48} size={12} fill="#065f46" weight={600}>{t.seed}</Label>

      <Label x={x0 + (20 + w.pamLen) * size + 8} y={topY + 32} anchor="start" size={10} fill="#52525b">{""}</Label>
      <line x1={arrowFrom} y1={355} x2={arrowTo} y2={355} stroke="#111827" strokeWidth="2" markerEnd="url(#sim-arrow)" />
      <Label x={360} y={385} size={13}>{t.fromPam}</Label>
      <Label x={x0 + 4} y={topY - 18} anchor="start" size={11} fill="#52525b">{""}</Label>
      <Label x={30} y={topY + 15} anchor="start" size={11} fill="#3f3f46">{t.nonTarget}</Label>
      <Label x={30} y={botY + 15} anchor="start" size={11} fill="#3f3f46">{t.target}</Label>
    </g>
  );
}


/* ---------- step 4 ---------- */

const BASE_COLOR: Record<string, string> = { A: "#0f766e", T: "#b45309", G: "#1d4ed8", C: "#be123c", U: "#b45309" };

function PaperHelix({
  seq,
  x,
  y,
  w = 22,
  gap,
}: {
  seq: string;
  x: number;
  y: number;
  w?: number;
  gap?: (i: number) => boolean;
}) {
  const comp = complementOf(seq.replace(/·/g, "N")).replace(/N/g, "·");
  const n = Math.max(seq.length, 1);
  const cy = y + 12;
  const amp = 20;
  const turns = Math.max(2.2, n / 10.5);
  const at = (i: number) => {
    const phase = (i / n) * turns * Math.PI * 2;
    return {
      x: x + i * w,
      a: cy + amp * Math.sin(phase),
      b: cy - amp * Math.sin(phase),
      front: Math.cos(phase) >= 0,
    };
  };
  const samples = Array.from({ length: n * 8 + 1 }, (_, k) => ({ i: k / 8, ...at(k / 8) }));
  const strand = (key: "a" | "b", front: boolean) => {
    const parts: string[] = [];
    let d = "";
    let prev: (typeof samples)[number] | null = null;
    const flush = () => {
      if (d.includes("L")) parts.push(d);
      d = "";
    };
    for (const p of samples) {
      const idx = p.i;
      const broken = Boolean(gap?.(Math.min(n - 1, Math.max(0, Math.floor(idx))))) && idx > 0.2 && idx < n - 0.2;
      const isFront = key === "a" ? p.front : !p.front;
      if (broken) {
        flush();
        prev = null;
        continue;
      }
      if (isFront !== front) {
        if (d) d += ` L${p.x.toFixed(1)} ${p[key].toFixed(1)}`;
        flush();
        prev = p;
        continue;
      }
      if (!d) {
        const start: (typeof samples)[number] = prev ?? p;
        d = `M${start.x.toFixed(1)} ${start[key].toFixed(1)}`;
        if (start !== p) d += ` L${p.x.toFixed(1)} ${p[key].toFixed(1)}`;
      } else {
        d += ` L${p.x.toFixed(1)} ${p[key].toFixed(1)}`;
      }
      prev = p;
    }
    flush();
    return parts.filter((part) => {
      const xs = [...part.matchAll(/[ML](-?\d+(?:\.\d+)?) /g)].map((m) => Number(m[1]));
      return xs.length > 1 && Math.max(...xs) - Math.min(...xs) >= 6;
    });
  };
  return (
    <g className="sim-helix">
      {strand("a", false).map((d, i) => (
        <path key={`ba${i}`} d={d} fill="none" stroke="#44403c" strokeWidth="7" strokeLinecap="round" opacity="0.45" />
      ))}
      {strand("b", false).map((d, i) => (
        <path key={`bb${i}`} d={d} fill="none" stroke="#a16207" strokeWidth="7" strokeLinecap="round" opacity="0.4" />
      ))}
      {strand("a", true).map((d, i) => (
        <path key={`fa${i}`} d={d} fill="none" stroke="#292524" strokeWidth="8" strokeLinecap="round" />
      ))}
      {strand("b", true).map((d, i) => (
        <path key={`fb${i}`} d={d} fill="none" stroke="#b45309" strokeWidth="8" strokeLinecap="round" />
      ))}
      {strand("a", true).map((d, i) => (
        <path key={`ha${i}`} d={d} fill="none" stroke="#fafaf9" strokeWidth="2" strokeLinecap="round" opacity="0.5" transform="translate(0 -2)" />
      ))}
      {strand("b", true).map((d, i) => (
        <path key={`hb${i}`} d={d} fill="none" stroke="#fff7ed" strokeWidth="2" strokeLinecap="round" opacity="0.55" transform="translate(0 -2)" />
      ))}
      {seq.split("").map((b, i) => {
        if (gap?.(i)) return null;
        const p = at(i + 0.5);
        const c = comp[i] ?? "·";
        return (
          <g key={i}>
            <line x1={p.x} y1={p.a} x2={p.x} y2={p.b} stroke="#a8a29e" strokeWidth="1.6" />
            <rect x={p.x - 6.5} y={cy - 16} width={13} height={14} rx={2.5} fill={BASE_COLOR[b] ?? "#a8a29e"} />
            <rect x={p.x - 6.5} y={cy + 2} width={13} height={14} rx={2.5} fill={BASE_COLOR[c] ?? "#a8a29e"} />
            <text x={p.x} y={cy - 5.5} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fffaf0" fontFamily={MONO}>{b}</text>
            <text x={p.x} y={cy + 12.5} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fffaf0" fontFamily={MONO}>{c}</text>
          </g>
        );
      })}
    </g>
  );
}

function BindingScene(props: SceneProps & { t: Labels }) {
  const { t } = props;
  const spec = NUCLEASES[props.nuclease];
  const w = makeWindow(props.spacer, props.site, props.nuclease, props.locus);
  const protein = props.nuclease === "Cas12a" ? "Cas12a" : t.cas9;
  const seq = w.top;
  const size = 24;
  const x0 = 360 - (seq.length * size) / 2;
  const y = 214;
  const pamX = x0 + (w.pamStart + w.pamLen / 2) * size;
  const seedX = x0 + (w.seedStart + w.seedLen / 2) * size;
  return (
    <g>
      {/* sculpted clamp, side view: recognition lobe and nuclease lobe */}
      <ellipse cx="210" cy="318" rx="120" ry="16" fill="#44403c" opacity="0.12" />
      <ellipse cx="520" cy="318" rx="120" ry="16" fill="#44403c" opacity="0.12" />
      <g filter="url(#sim-depth)">
      <path d="M78 250 C 70 120, 180 58, 300 86 C 340 96, 352 150, 330 196 C 312 232, 250 246, 214 292 C 176 338, 96 332, 78 250 Z" fill="url(#sim-rec-lobe)" />
      <path d="M104 236 C 104 146, 184 96, 276 112 C 300 140, 292 186, 250 214 C 214 238, 168 286, 128 276 Z" fill="#115e59" opacity="0.35" />
      <ellipse cx="168" cy="128" rx="36" ry="18" fill="#ecfdf5" opacity="0.22" />
      <path d="M642 246 C 654 118, 540 54, 424 84 C 382 96, 370 150, 394 198 C 414 236, 474 248, 510 294 C 548 340, 628 330, 642 246 Z" fill="url(#sim-nuc-lobe)" />
      <path d="M616 232 C 616 144, 538 94, 450 112 C 426 142, 436 188, 478 216 C 514 240, 558 286, 598 274 Z" fill="#9a3412" opacity="0.28" />
      <ellipse cx="548" cy="124" rx="34" ry="16" fill="#fff7ed" opacity="0.28" />
      </g>
      <path d="M300 86 C 340 70, 384 70, 424 84" fill="none" stroke="#44403c" strokeWidth="8" strokeLinecap="round" />

      <PaperHelix seq={seq} x={x0 + size / 2} y={y - 8} w={size} />

      {/* guide RNA as a crimson ribbon under the ladder, paired with the target strand */}
      <path
        d={`M${x0 + w.spacerStart * size} ${y + 58} C ${x0 + (w.spacerStart + 6) * size} ${y + 78}, ${x0 + (w.spacerStart + 13) * size} ${y + 42}, ${x0 + (w.spacerStart + 20) * size} ${y + 60}`}
        fill="none"
        stroke="#9f1239"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d={`M${x0 + w.spacerStart * size} ${y + 58} C ${x0 + (w.spacerStart + 6) * size} ${y + 78}, ${x0 + (w.spacerStart + 13) * size} ${y + 42}, ${x0 + (w.spacerStart + 20) * size} ${y + 60}`}
        fill="none"
        stroke="#fecdd3"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* displaced non-target strand: one gold ribbon lifted off the duplex */}
      <g className="sim-rloop">
        <path
          d={`M${x0 + w.spacerStart * size} ${y - 22} C ${x0 + (w.spacerStart + 5) * size} ${y - 96}, ${x0 + (w.spacerStart + 15) * size} ${y - 96}, ${x0 + (w.spacerStart + 20) * size} ${y - 22}`}
          fill="none"
          stroke="#f3ead7"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d={`M${x0 + w.spacerStart * size} ${y - 22} C ${x0 + (w.spacerStart + 5) * size} ${y - 96}, ${x0 + (w.spacerStart + 15) * size} ${y - 96}, ${x0 + (w.spacerStart + 20) * size} ${y - 22}`}
          fill="none"
          stroke="#a16207"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>

      <rect x={x0 + w.pamStart * size + size / 2} y={y - 16} width={w.pamLen * size + 2} height={44} rx={7} fill="none" stroke="#9f1239" strokeWidth="2.5" />
      <rect x={x0 + w.seedStart * size} y={y + 48} width={w.seedLen * size} height={6} rx={3} fill="#0f766e" />

      <Label x={156} y={118} size={16} fill="#ecfdf5" weight={700}>REC</Label>
      <Label x={592} y={292} size={16} fill="#fff7ed" weight={700}>NUC</Label>
      <Label x={360} y={44} size={20} fill="#1c1917" weight={700}>{protein}</Label>
      <rect x={x0 + (w.spacerStart + 10) * size - 148} y={58} width={296} height={24} rx={12} fill="#f3ead7" opacity="0.92" />
      <Label x={x0 + (w.spacerStart + 10) * size} y={75} size={13} fill="#854d0e" weight={700}>{t.rloop}</Label>
      <Label x={x0 + (w.spacerStart + 10) * size} y={y + 96} size={14} fill="#9f1239" weight={700}>{t.grna}</Label>
      <Label x={Math.min(pamX + 18, 640)} y={y - 42} size={13} fill="#9f1239" weight={700}>PAM {spec.pamPattern}</Label>
      <Label x={seedX} y={y + 118} size={13} fill="#115e59" weight={700}>{t.seed}</Label>
      <Label x={168} y={318} size={14} fill="#ecfdf5" weight={700}>{spec.targetStrandNuclease}</Label>
      <Label x={556} y={318} size={14} fill="#fff7ed" weight={700}>{spec.nonTargetStrandNuclease}</Label>
      <Label x={70} y={y + 4} size={13} fill="#44403c" weight={700}>{"5′"}</Label>
      <Label x={656} y={y + 4} size={13} fill="#44403c" weight={700}>{"3′"}</Label>
      <Label x={360} y={392} size={14} fill="#44403c">{t.pairing}</Label>
    </g>
  );
}

/* ---------- step 5 ---------- */

function CutScene(props: SceneProps & { t: Labels }) {
  const { t } = props;
  const spec = NUCLEASES[props.nuclease];
  const w = makeWindow(props.spacer, props.site, props.nuclease, props.locus, props.nuclease === "Cas12a" ? 4 : 0);
  const seq = w.top;
  const size = w.staggered ? 20 : 22;
  const x0 = w.staggered ? 86 : 360 - (seq.length * size) / 2;
  const y = 200;
  const cutIndex = (pos: number) => x0 + pos * size;
  const ct = cutIndex(w.cutTop);
  const cb = cutIndex(w.cutBottom);
  const pamX = x0 + (w.pamStart + w.pamLen / 2) * size;
  return (
    <g>
      <ellipse cx="210" cy="322" rx="120" ry="16" fill="#44403c" opacity="0.12" />
      <ellipse cx="520" cy="322" rx="120" ry="16" fill="#44403c" opacity="0.12" />
      <g filter="url(#sim-depth)">
      <path d="M78 250 C 70 120, 180 58, 300 86 C 340 96, 352 150, 330 196 C 312 232, 250 246, 214 292 C 176 338, 96 332, 78 250 Z" fill="url(#sim-rec-lobe)" />
      <path d="M104 236 C 104 146, 184 96, 276 112 C 300 140, 292 186, 250 214 C 214 238, 168 286, 128 276 Z" fill="#115e59" opacity="0.32" />
      <ellipse cx="168" cy="128" rx="36" ry="18" fill="#ecfdf5" opacity="0.2" />
      <path d="M642 246 C 654 118, 540 54, 424 84 C 382 96, 370 150, 394 198 C 414 236, 474 248, 510 294 C 548 340, 628 330, 642 246 Z" fill="url(#sim-nuc-lobe)" />
      <path d="M616 232 C 616 144, 538 94, 450 112 C 426 142, 436 188, 478 216 C 514 240, 558 286, 598 274 Z" fill="#9a3412" opacity="0.26" />
      <ellipse cx="548" cy="124" rx="34" ry="16" fill="#fff7ed" opacity="0.26" />
      </g>
      <PaperHelix seq={seq} x={x0 + size / 2} y={y - 8} w={size} gap={(i) => Math.abs(x0 + (i + 0.5) * size - ct) < size * 0.7 || Math.abs(x0 + (i + 0.5) * size - cb) < size * 0.7} />
      <rect x={x0 + w.pamStart * size + size / 2} y={y - 16} width={w.pamLen * size + 2} height={44} rx={7} fill="none" stroke="#9f1239" strokeWidth="2.5" />
      <Label x={pamX} y={y - 28} size={14} fill="#9f1239" weight={700}>PAM</Label>

      <line className="sim-cut" x1={ct} y1={y - 28} x2={ct} y2={y + 8} stroke="#9f1239" strokeWidth="3" />
      <line className="sim-cut" x1={cb} y1={y + 18} x2={cb} y2={y + 54} stroke="#9f1239" strokeWidth="3" />

      <path d={`M${ct - 54} 78 C ${ct - 60} 42, ${ct + 58} 40, ${ct + 52} 80 C ${ct + 46} 112, ${ct - 48} 114, ${ct - 54} 78 Z`} fill="#9a3412" />
      <Label x={ct} y={84} size={15} fill="#fff7ed" weight={700}>{spec.nonTargetStrandNuclease}</Label>
      <Label x={ct} y={128} size={13} fill="#fff7ed" weight={600}>{t.cutNt}</Label>
      <line x1={ct} y1={112} x2={ct} y2={y - 30} stroke="#9a3412" strokeWidth="2" />

      <path d={`M${cb - 54} 330 C ${cb - 60} 294, ${cb + 58} 292, ${cb + 52} 332 C ${cb + 46} 364, ${cb - 48} 366, ${cb - 54} 330 Z`} fill="#134e4a" />
      <Label x={cb} y={336} size={15} fill="#ecfdf5" weight={700}>{spec.targetStrandNuclease}</Label>
      <Label x={cb} y={382} size={13} fill="#134e4a">{t.cutT}</Label>
      <line x1={cb} y1={y + 56} x2={cb} y2={300} stroke="#134e4a" strokeWidth="2" />

      {!w.staggered && w.pamSide === "3prime" && (
        <g stroke="#9f1239" strokeWidth="1.6">
          <path d={`M${ct} ${y + 62} v8 h${x0 + 20 * size - ct} v-8`} fill="none" />
          <Label x={(ct + x0 + 20 * size) / 2} y={y + 86} size={13} fill="#9f1239" weight={700}>3 bp</Label>
        </g>
      )}
      <Label x={x0 - 16} y={y + 4} anchor="end" size={13} fill="#44403c" weight={700}>{"5′"}</Label>
      <Label x={x0 + seq.length * size + 16} y={y + 4} anchor="start" size={13} fill="#44403c" weight={700}>{"3′"}</Label>
      <Label x={w.pamSide === "5prime" ? 560 : 150} y={168} size={13} fill="#ecfdf5" weight={600}>{t.nonTarget}</Label>
      <Label x={150} y={262} size={13} fill="#ecfdf5" weight={600}>{t.target}</Label>
      <Label x={360} y={406} size={15} fill="#1c1917" weight={600}>{w.staggered ? t.staggered : t.blunt}</Label>
    </g>
  );
}

/* ---------- step 6 ---------- */

function HelixBit({ seq, x, y, scale = 0.58 }: { seq: string; x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <PaperHelix seq={seq} x={0} y={0} w={20} />
    </g>
  );
}

function RepairScene({ t, chosen }: { t: Labels; chosen: RepairPath | null }) {
  const cols: RepairPath[] = ["NHEJ", "MMEJ", "HDR"];
  return (
    <g>
      <g className="sim-open-l">
        <HelixBit seq="ACGTA" x={236} y={36} scale={0.62} />
      </g>
      <g className="sim-open-r">
        <HelixBit seq="CGTAC" x={424} y={36} scale={0.62} />
      </g>
      <line className="sim-cut" x1={352} y1={34} x2={352} y2={70} stroke="#9f1239" strokeWidth="2.4" strokeLinecap="round" />
      <line className="sim-cut" x1={368} y1={34} x2={368} y2={70} stroke="#9f1239" strokeWidth="2.4" strokeLinecap="round" />
      <Label x={360} y={92} size={15} fill="#1c1917" weight={700}>{t.fork}</Label>

      {cols.map((id, idx) => {
        const cx = 128 + idx * 232;
        const active = chosen === id;
        const dim = chosen !== null && !active;
        return (
          <g key={id} opacity={dim ? 0.42 : 1}>
            <rect x={cx - 108} y={104} width={216} height={292} rx={16} fill="url(#sim-card)" stroke={active ? "#9f1239" : "#d6c4a1"} strokeWidth={active ? 2.4 : 1.2} filter="url(#sim-depth)" />
            <path d={`M360 96 C 360 112, ${cx} 108, ${cx} 118`} fill="none" stroke={active ? "#9f1239" : "#a8a29e"} strokeWidth={active ? 2.6 : 1.5} />
            <Label x={cx} y={134} size={17} fill="#1c1917" weight={700}>{id}</Label>
            {active && <Label x={cx + 52} y={134} size={11} fill="#9f1239" weight={700}>{t.chosen}</Label>}

            {id === "NHEJ" && (
              <g>
                <g className="sim-open-l"><HelixBit seq="ACGT" x={cx - 98} y={150} /></g>
                <g className="sim-open-r"><HelixBit seq="TGCA" x={cx + 52} y={150} /></g>
                <g className="sim-ku" filter="url(#sim-depth)">
                  <ellipse cx={cx - 50} cy={164} rx={16} ry={24} fill="none" stroke="url(#sim-ku-ring)" strokeWidth="7" />
                  <ellipse cx={cx + 50} cy={164} rx={16} ry={24} fill="none" stroke="url(#sim-ku-ring)" strokeWidth="7" />
                  <ellipse cx={cx - 54} cy={156} rx={5} ry={7} fill="#fff7ed" opacity="0.4" />
                  <ellipse cx={cx + 46} cy={156} rx={5} ry={7} fill="#fff7ed" opacity="0.4" />
                </g>
                <Label x={cx} y={206} size={12} fill="#9a3412" weight={700}>Ku70/80</Label>
                <g filter="url(#sim-depth)">
                  <ellipse cx={cx} cy={236} rx={46} ry={18} fill="url(#sim-pk-body)" />
                  <ellipse cx={cx - 12} cy={230} rx={16} ry={6} fill="#fff7ed" opacity="0.28" />
                </g>
                <Label x={cx} y={240} size={11} fill="#fffbeb" weight={700}>DNA-PKcs</Label>
                <HelixBit seq="ACGT" x={cx - 78} y={268} />
                <rect className="sim-join" x={cx - 6} y={274} width={12} height={22} rx={3} fill="#9f1239" />
                <HelixBit seq="TGCA" x={cx + 10} y={268} />
                <g filter="url(#sim-depth)">
                  <circle cx={cx + 78} cy={280} r={13} fill="url(#sim-rad-bead)" />
                </g>
                <Label x={cx + 78} y={284} size={9} fill="#ecfdf5" weight={700}>LIG4</Label>
                <Label x={cx - 8} y={318} size={12} fill="#134e4a" weight={700}>LIG4/XRCC4</Label>
              </g>
            )}

            {id === "MMEJ" && (
              <g>
                <HelixBit seq="ACGT" x={cx - 96} y={146} />
                <path d={`M${cx - 48} 158 C ${cx - 28} 150, ${cx - 8} 166, ${cx + 8} 156`} fill="none" stroke="#a16207" strokeWidth="4" strokeLinecap="round" />
                <rect x={cx - 28} y={148} width={20} height={14} rx={3} fill="#facc15" stroke="#a16207" />
                <path d={`M${cx + 18} 176 C ${cx + 34} 168, ${cx + 48} 182, ${cx + 62} 172`} fill="none" stroke="#a16207" strokeWidth="4" strokeLinecap="round" />
                <rect x={cx + 28} y={166} width={20} height={14} rx={3} fill="#facc15" stroke="#a16207" />
                <HelixBit seq="GCA" x={cx + 58} y={154} />
                <Label x={cx} y={208} size={12} fill="#854d0e" weight={700}>{t.micro}</Label>
                <path d={`M${cx - 16} 216 C ${cx - 16} 232, ${cx + 16} 232, ${cx + 16} 216`} fill="none" stroke="#a16207" strokeWidth="2.5" />
                <HelixBit seq="ACGT" x={cx - 74} y={250} />
                <rect className="sim-join" x={cx - 8} y={256} width={16} height={22} rx={3} fill="#facc15" stroke="#a16207" />
                <HelixBit seq="TGCA" x={cx + 12} y={250} />
                <Label x={cx} y={310} size={12} fill="#854d0e">{t.mmejSteps[2]}</Label>
              </g>
            )}

            {id === "HDR" && (
              <g>
                <HelixBit seq="ACG" x={cx - 98} y={146} />
                <path d={`M${cx - 54} 168 C ${cx - 24} 154, ${cx + 16} 182, ${cx + 48} 166`} fill="none" stroke="#7c6a52" strokeWidth="5" strokeLinecap="round" />
                <path d={`M${cx - 54} 166 C ${cx - 24} 152, ${cx + 16} 180, ${cx + 48} 164`} fill="none" stroke="#f3ead7" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
                {[0, 1, 2, 3, 4].map((i) => (
                  <circle key={i} cx={cx - 38 + i * 16} cy={164 + Math.sin(i * 0.9) * 6} r={6.4} fill="url(#sim-rad-bead)" stroke="#0b3330" strokeWidth="0.6" />
                ))}
                <HelixBit seq="GCA" x={cx + 50} y={146} />
                <Label x={cx} y={206} size={12} fill="#134e4a" weight={700}>RAD51</Label>
                <g className="sim-donor">
                  <path d={`M${cx - 62} 246 C ${cx - 22} 226, ${cx + 18} 266, ${cx + 64} 242`} fill="none" stroke="#9f1239" strokeWidth="8" strokeLinecap="round" />
                  <path d={`M${cx - 62} 244 C ${cx - 22} 224, ${cx + 18} 264, ${cx + 64} 240`} fill="none" stroke="#fecdd3" strokeWidth="2.2" strokeLinecap="round" />
                </g>
                <Label x={cx} y={282} size={12} fill="#9f1239" weight={700}>{t.donor}</Label>
                <HelixBit seq="ACGT" x={cx - 74} y={292} />
                <rect className="sim-join" x={cx - 8} y={298} width={16} height={22} rx={3} fill="#0f766e" />
                <HelixBit seq="TGCA" x={cx + 12} y={292} />
              </g>
            )}

            <foreignObject x={cx - 100} y={348} width={200} height={42}>
              <div style={{ fontFamily: FONT, fontSize: 12, lineHeight: "15px", textAlign: "center", color: "#44403c" }}>
                {id === "NHEJ" ? t.nhejOut : id === "MMEJ" ? t.mmejOut : t.hdrOut}
              </div>
            </foreignObject>
          </g>
        );
      })}
    </g>
  );
}

/* ---------- step 7 ---------- */

function OutcomeScene({ t, chosen }: { t: Labels; chosen: RepairPath | null }) {
  // Illustrative pool only: composition is a schematic of the chosen path, not a predicted frequency.
  const cells: string[] =
    chosen === "HDR"
      ? ["precise", "wt", "indel", "wt", "precise", "indel", "wt", "precise", "wt", "wt", "precise", "indel"]
      : chosen === "MMEJ"
        ? ["indel", "indel", "wt", "indel", "del", "wt", "indel", "del", "wt", "indel", "del", "indel"]
        : ["indel", "wt", "indel", "indel", "ins", "wt", "indel", "ins", "indel", "indel", "wt", "ins"];
  const fill: Record<string, string> = { wt: "#e4e4e7", indel: "#fecaca", ins: "#fecaca", del: "#fed7aa", precise: "#bbf7d0" };
  return (
    <g>
      <Label x={360} y={34} size={15} weight={600}>{t.pool}</Label>
      {cells.map((c, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const cx = 180 + col * 120;
        const cy = 100 + row * 90;
        return (
          <g key={i}>
            <ellipse cx={cx} cy={cy} rx={46} ry={34} fill="#f8fafc" stroke="#334155" strokeWidth="2" />
            <circle cx={cx} cy={cy} r={20} fill={fill[c]} stroke="#475569" strokeWidth="1.5" />
            {/* allele marks inside nucleus */}
            <line x1={cx - 12} y1={cy - 3} x2={cx + 12} y2={cy - 3} stroke="#4f46e5" strokeWidth="2.5" />
            <line x1={cx - 12} y1={cy + 4} x2={cx + 12} y2={cy + 4} stroke="#4f46e5" strokeWidth="2.5" />
            {c === "ins" && <rect x={cx - 2} y={cy - 7} width={4} height={8} fill="#b91c1c" />}
            {c === "del" && <rect x={cx - 4} y={cy + 1} width={8} height={6} fill="#ffffff" stroke="#b91c1c" strokeDasharray="2 1" />}
            {c === "indel" && <rect x={cx - 2} y={cy - 7} width={4} height={8} fill="#b91c1c" />}
            {c === "precise" && <rect x={cx - 5} y={cy - 7} width={10} height={14} fill="#047857" opacity="0.8" />}
          </g>
        );
      })}
      <g transform="translate(60 372)">
        <rect x={0} y={-12} width={18} height={14} fill="#e4e4e7" stroke="#475569" />
        <Label x={24} y={0} anchor="start" size={12}>{t.wt}</Label>
        <rect x={130} y={-12} width={18} height={14} fill="#fecaca" stroke="#475569" />
        <Label x={154} y={0} anchor="start" size={12}>{t.indel}</Label>
        <rect x={270} y={-12} width={18} height={14} fill="#bbf7d0" stroke="#475569" />
        <Label x={294} y={0} anchor="start" size={12}>{t.precise}</Label>
      </g>
      <Label x={660} y={400} anchor="end" size={12} fill="#3f3f46">{t.mosaic}</Label>
    </g>
  );
}

/* ---------- step 8 ---------- */

function AnalysisScene({ t }: { t: Labels }) {
  return (
    <g>
      <rect x="110" y="50" width="500" height="290" rx="14" fill="#fafafa" stroke="#334155" strokeWidth="2" />
      <rect x="110" y="50" width="500" height="34" rx="14" fill="#e2e8f0" />
      <Label x={360} y={73} size={14} weight={600}>{t.analysis}</Label>
      <line x1="160" y1="300" x2="570" y2="300" stroke="#334155" strokeWidth="1.5" />
      <line x1="160" y1="110" x2="160" y2="300" stroke="#334155" strokeWidth="1.5" />
      {[60, 110, 40, 150, 90, 30].map((h, i) => (
        <rect key={i} x={185 + i * 62} y={300 - h} width="40" height={h} fill={i === 3 ? "#60a5fa" : "#bfdbfe"} stroke="#1e3a8a" />
      ))}
      <Label x={360} y={390} size={13}>{t.analysis}</Label>
    </g>
  );
}
