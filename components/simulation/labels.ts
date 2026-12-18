import type { CellCyclePhase, CellType, DeliveryMethod, NucleaseId, RepairPath, SimulationStep } from "./types";

export type SimLocale = "en" | "ru";

/** Short step names from TZ section 5. These are UI labels, not the "what happens" texts. */
export const STEP_TITLES: Record<SimLocale, Record<SimulationStep, string>> = {
  en: {
    1: "Cell and nucleus",
    2: "DNA",
    3: "gRNA",
    4: "Cas9 binding",
    5: "Cut",
    6: "Repair",
    7: "Outcome",
    8: "Analysis",
  },
  ru: {
    1: "Клетка и ядро",
    2: "ДНК",
    3: "gRNA",
    4: "Связывание Cas9",
    5: "Разрез",
    6: "Репарация",
    7: "Результат",
    8: "Анализ",
  },
};

export const UI = {
  en: {
    steps: "Simulation steps",
    stepOf: (n: number) => `Step ${n} of 8`,
    prev: "Back",
    next: "Next",
    play: "Play",
    pause: "Pause",
    reset: "Reset",
    speed: "Speed",
    scene: "Scene",
    whatHappens: "What happens",
    keyMolecules: "Key molecules",
    sources: "Sources",
    repairChoice: "Choose a repair path",
    repairHint: "Pick a repair path to continue.",
    toAnalysis: "Open the analysis panel",
    params: "Experiment parameters",
    spacer: "Target sequence (20 nt)",
    locus: "Locus searched for the target and PAM",
    nuclease: "Nuclease",
    delivery: "Delivery",
    donor: "Donor template present",
    phase: "Cell-cycle phase",
    cellType: "Cell type",
    pamFound: (n: number) => (n === 1 ? "1 PAM site found" : `${n} PAM sites found`),
    pamNone: "No PAM site found for this target and nuclease.",
    spacerInvalid: "Enter exactly 20 nt using A, C, G and T.",
    site: "Site",
    strand: "strand",
    pam: "PAM",
    keyboard: "Keyboard: Left and Right arrows change step, Space plays or pauses, Home resets.",
    controls: "Simulation controls",
    dividing: "Dividing",
    postmitotic: "Postmitotic",
    yes: "Yes",
    no: "No",
  },
  ru: {
    steps: "Шаги симуляции",
    stepOf: (n: number) => `Шаг ${n} из 8`,
    prev: "Назад",
    next: "Вперёд",
    play: "Автоплей",
    pause: "Пауза",
    reset: "Сброс",
    speed: "Скорость",
    scene: "Сцена",
    whatHappens: "Что происходит",
    keyMolecules: "Ключевые молекулы",
    sources: "Источники",
    repairChoice: "Выберите путь репарации",
    repairHint: "Чтобы продолжить, выберите путь репарации.",
    toAnalysis: "Открыть панель анализа",
    params: "Параметры эксперимента",
    spacer: "Последовательность-мишень (20 нт)",
    locus: "Локус для поиска мишени и PAM",
    nuclease: "Нуклеаза",
    delivery: "Доставка",
    donor: "Есть донорная матрица",
    phase: "Фаза клеточного цикла",
    cellType: "Тип клеток",
    pamFound: (n: number) => `Найдено PAM-сайтов: ${n}`,
    pamNone: "Для этой мишени и нуклеазы PAM-сайт не найден.",
    spacerInvalid: "Введите ровно 20 нт из букв A, C, G и T.",
    site: "Сайт",
    strand: "цепь",
    pam: "PAM",
    keyboard: "Клавиатура: стрелки влево и вправо меняют шаг, пробел включает или ставит на паузу, Home сбрасывает.",
    controls: "Управление симуляцией",
    dividing: "Делящиеся",
    postmitotic: "Постмитотические",
    yes: "Да",
    no: "Нет",
  },
} as const;

export const NUCLEASE_LABELS: Record<NucleaseId, string> = {
  SpCas9: "SpCas9",
  "SpCas9-HF1": "SpCas9-HF1",
  eSpCas9: "eSpCas9",
  SaCas9: "SaCas9",
  Cas12a: "Cas12a",
};

export const DELIVERY_OPTIONS: DeliveryMethod[] = ["RNP", "plasmid", "mRNA+LNP"];
export const PHASE_OPTIONS: CellCyclePhase[] = ["G0", "G1", "S", "G2", "M"];
export const CELL_TYPE_OPTIONS: CellType[] = ["dividing", "postmitotic"];
export const REPAIR_OPTIONS: RepairPath[] = ["NHEJ", "MMEJ", "HDR"];

export const DELIVERY_LABELS: Record<SimLocale, Record<DeliveryMethod, string>> = {
  en: { RNP: "RNP", plasmid: "Plasmid", "mRNA+LNP": "mRNA + LNP" },
  ru: { RNP: "RNP", plasmid: "Плазмида", "mRNA+LNP": "мРНК + LNP" },
};

/**
 * Synthetic example locus used only to start the simulation with a visible PAM.
 * It is not taken from a genome.
 */
export const EXAMPLE_SPACER = "ACGTACGTACGTACGTACGT";
export const EXAMPLE_LOCUS = "GGCATTCAGGCATT" + EXAMPLE_SPACER + "TGG" + "CATTGCAGTCAGGCATTA";
