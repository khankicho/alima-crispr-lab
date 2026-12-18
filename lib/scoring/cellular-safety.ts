/**
 * Parameter-driven cellular safety assessment (qualitative warnings, no invented numbers).
 *
 * Primary sources:
 *   - Haapaniemi E et al. (2018) Nat Med 24:927-930. DOI: 10.1038/s41591-018-0049-z (p53 response)
 *   - Ihry RJ et al. (2018) Nat Med 24:939-946. DOI: 10.1038/s41591-018-0050-6 (p53 in hPSCs)
 *   - Kosicki M et al. (2018) Nat Biotechnol 36:765-771. DOI: 10.1038/nbt.4192 (large deletions)
 *   - Stadtmauer EA et al. (2020) Science 367:eaba7365. DOI: 10.1126/science.aba7365 (multiplex translocations)
 *   - Charlesworth CT et al. (2019) Nat Med 25:249-254. DOI: 10.1038/s41591-018-0326-x (Cas9 immunity)
 *   - Wagner DL et al. (2019) Nat Med 25:242-248. DOI: 10.1038/s41591-018-0204-6 (SpCas9 T-cell immunity)
 */

import { CITATIONS } from "./citations";
import type {
  AnalysisParams,
  CellularSafetyResult,
  SafetyLevel,
  SafetyWarning,
} from "./types";

/**
 * Produces qualitative cellular safety warnings tied directly to the user's
 * selected editing parameters (nuclease, delivery, donor, cell cycle, cell type,
 * and multiplexing). Deliberately avoids fabricating ungrounded numerical risk percentages.
 */
export function assessCellularSafety(
  params: Pick<
    AnalysisParams,
    | "nuclease"
    | "delivery"
    | "hasDonor"
    | "cellCyclePhase"
    | "cellType"
    | "multiplexTargets"
  >
): CellularSafetyResult {
  const multiplexTargets = Math.max(1, Math.floor(params.multiplexTargets ?? 1));
  const warnings: SafetyWarning[] = [];

  // 1. p53-mediated DNA damage response
  const p53Triggers: string[] = ["DSB-inducing nuclease (" + params.nuclease + ")"];
  let p53Level: SafetyLevel = "moderate";
  if (params.cellType === "dividing") {
    p53Triggers.push("dividing cells (selection pressure for p53-deficient clones)");
  }
  if (params.hasDonor) {
    p53Triggers.push("HDR donor enabled (p53 arrests edited cells and lowers HDR yield)");
  }
  if (multiplexTargets >= 2) {
    p53Triggers.push("multiplexing (" + multiplexTargets + " simultaneous DSBs)");
  }
  if (
    params.cellType === "dividing" &&
    (params.hasDonor || multiplexTargets >= 2)
  ) {
    p53Level = "high";
  }

  warnings.push({
    id: "p53-response",
    level: p53Level,
    title: {
      en: "p53-mediated DNA damage response",
      ru: "p53-опосредованный ответ на повреждение ДНК",
      kk: "ДНҚ зақымдануына p53 арқылы жауап",
    },
    summary: {
      en:
        p53Level === "high"
          ? "Double-strand breaks activate p53-mediated cell-cycle arrest or apoptosis. In dividing cells undergoing HDR or multiplex cutting, this creates strong selective pressure favoring p53-pathway-deficient cells; monitor TP53 status."
          : "Even a single nuclease-induced DSB can trigger a p53 DNA-damage response, reducing editing efficiency and survival in sensitive primary or stem cells.",
      ru:
        p53Level === "high"
          ? "Двухцепочечные разрывы активируют p53-зависимую остановку цикла или апоптоз. В делящихся клетках при HDR или мультиплексировании это создаёт отбор в пользу клонов с нарушенным путём p53; требуется контроль статуса TP53."
          : "Даже единичный DSB способен запускать p53-ответ на повреждение ДНК, снижая жизнеспособность и эффективность редактирования в первичных и стволовых клетках.",
      kk:
        p53Level === "high"
          ? "Қос тізбекті үзілістер p53-ке тәуелді цикл тоқтауын немесе апоптозды белсендіреді. Бөлінетін жасушаларда HDR немесе мультиплекстеу кезінде бұл p53 жолы бұзылған клондардың пайдасына сұрыптау тудырады; TP53 мәртебесін бақылау қажет."
          : "Тіпті жалғыз DSB ДНҚ зақымдануына p53-жауапты іске қосып, біріншілік және бағаналық жасушаларда тіршілікке қабілеттілік пен редакциялау тиімділігін төмендетуі мүмкін.",
    },
    triggeredBy: p53Triggers,
    citations: [CITATIONS.haapaniemi2018, CITATIONS.ihry2018],
  });

  // 2. Large deletions & complex rearrangements (Kosicki 2018)
  const delTriggers = ["DSB repair at target locus"];
  let delLevel: SafetyLevel = "moderate";
  if (params.delivery === "plasmid") {
    delTriggers.push("plasmid delivery (prolonged nuclease expression & re-cutting)");
    delLevel = "high";
  }
  if (params.cellType === "dividing") {
    delTriggers.push("dividing cells (resection across S/G2)");
  }

  warnings.push({
    id: "large-deletions",
    level: delLevel,
    title: {
      en: "Large on-target deletions & complex rearrangements",
      ru: "Крупные on-target делеции и сложные перестройки",
      kk: "Ірі on-target делециялар және күрделі қайта құрылымдар",
    },
    summary: {
      en:
        params.delivery === "plasmid"
          ? "Sustained plasmid expression increases repeated cutting and the risk of kilobase-scale deletions, inversions, or chromosomal truncations missed by short-amplicon PCR. Prefer transient RNP/mRNA delivery and long-read QC."
          : "Repair of CRISPR-induced DSBs can generate kilobase-scale deletions and complex rearrangements around the cut site that standard short-range PCR assays fail to detect.",
      ru:
        params.delivery === "plasmid"
          ? "Длительная экспрессия с плазмиды повышает вероятность повторных разрезов и протяжённых делеций (килобазы), инверсий и утрат фрагментов, невидимых для короткой ПЦР. Предпочтительна транзиентная доставка RNP/мРНК и длинные прочтения."
          : "Репарация DSB после CRISPR может вызывать делеции размером в тысячи пар оснований и сложные перестройки, которые не выявляются стандартной короткой ПЦР.",
      kk:
        params.delivery === "plasmid"
          ? "Плазмидадан ұзақ экспрессия қайта кесулердің және қысқа ПТР көрмейтін ұзын делециялардың (килобазалар), инверсиялардың және фрагменттер жоғалуының ықтималдығын арттырады. RNP/мРНҚ транзиентті жеткізу және ұзын оқулар жөн."
          : "CRISPR-дан кейінгі DSB репарациясы мыңдаған негіздер жұбы көлеміндегі делецияларды және стандартты қысқа ПТР анықтамайтын күрделі қайта құрылымдарды тудыруы мүмкін.",
    },
    triggeredBy: delTriggers,
    citations: [CITATIONS.kosicki2018],
  });

  // 3. Chromosomal translocations during multiplexing
  const isMultiplex = multiplexTargets >= 2;
  warnings.push({
    id: "multiplex-translocations",
    level: isMultiplex ? "high" : "info",
    title: {
      en: "Chromosomal translocations (multiplexing)",
      ru: "Хромосомные транслокации при мультиплексировании",
      kk: "Мультиплекстеу кезіндегі хромосомалық транслокациялар",
    },
    summary: {
      en: isMultiplex
        ? "Simultaneous cleavage at " +
          multiplexTargets +
          " loci creates concurrent DSB ends that NHEJ can ligate across chromosomes, producing balanced or dicentric translocations (documented in clinical multiplex-edited T cells)."
        : "Single-target editing (1 locus) avoids intentional multi-locus translocations, though high-scoring off-target cuts can still pair with the on-target DSB.",
      ru: isMultiplex
        ? "Одновременный разрез в " +
          multiplexTargets +
          " локусах создаёт концы DSB, которые NHEJ может сшивать между хромосомами с образованием транслокаций (зафиксировано в клинических мультиплексных CAR-T)."
        : "При редактировании одной мишени риск межлокусных транслокаций минимален, но активные off-target разрезы всё ещё могут перестраиваться с целевым DSB.",
      kk: isMultiplex
        ? "" +
          multiplexTargets +
          " локуста бір мезгілде кесу DSB ұштарын түзеді, оларды NHEJ хромосомалар арасында біріктіріп, транслокациялар түзуі мүмкін (клиникалық мультиплексті CAR-T-да тіркелген)."
        : "Бір нысананы редакциялағанда локустар арасындағы транслокациялар тәуекелі ең аз, бірақ белсенді off-target кесулер әлі де нысаналы DSB-мен қайта құрылуы мүмкін.",
    },
    triggeredBy: isMultiplex
      ? ["multiplexTargets = " + multiplexTargets]
      : ["multiplexTargets = 1 (single-locus mode)"],
    citations: [CITATIONS.stadtmauer2020],
  });

  // 4. Cas9 / nuclease immunogenicity
  const isSpCas9Family =
    params.nuclease === "SpCas9" ||
    params.nuclease === "SpCas9-HF1" ||
    params.nuclease === "eSpCas9";
  const isSaCas9 = params.nuclease === "SaCas9";
  const immTriggers: string[] = ["nuclease = " + params.nuclease, "delivery = " + params.delivery];
  let immLevel: SafetyLevel = "info";
  if (isSpCas9Family || isSaCas9) {
    immLevel = params.delivery === "plasmid" ? "high" : "moderate";
  }

  warnings.push({
    id: "cas9-immunogenicity",
    level: immLevel,
    title: {
      en: "Pre-existing adaptive immunity to bacterial nucleases",
      ru: "Предсуществующий иммунитет к бактериальным нуклеазам",
      kk: "Бактериялық нуклеазаларға бұрыннан бар иммунитет",
    },
    summary: {
      en:
        isSpCas9Family || isSaCas9
          ? "Pre-existing antibodies and reactive T cells against S. pyogenes and S. aureus Cas9 are common in adult humans. Sustained in vivo expression (plasmid/viral) carries higher immunogenic clearance risk than transient ex vivo RNP or mRNA+LNP."
          : "Cas12a originates from non-commensal bacteria with lower documented pre-existing human immunity than SpCas9/SaCas9, yet remains a foreign protein capable of eliciting de novo immune responses upon repeated or sustained in vivo delivery.",
      ru:
        isSpCas9Family || isSaCas9
          ? "У взрослых людей широко распространены антитела и Т-клетки к Cas9 из S. pyogenes и S. aureus. Длительная экспрессия in vivo (плазмида/вирус) несёт более высокий риск иммунной элиминации, чем транзиентный RNP ex vivo или мРНК+LNP."
          : "Cas12a происходит из менее распространённых бактерий и реже сталкивается с предсуществующим иммунитетом, но остаётся чужеродным белком с риском первичного иммунного ответа при длительной доставке in vivo.",
      kk:
        isSpCas9Family || isSaCas9
          ? "Ересек адамдарда S. pyogenes және S. aureus Cas9-ына антиденелер мен Т-жасушалар кең таралған. In vivo ұзақ экспрессия (плазмида/вирус) ex vivo транзиентті RNP немесе мРНҚ+LNP-ге қарағанда иммундық элиминацияның жоғары тәуекелін тудырады."
          : "Cas12a сирек кездесетін бактериялардан шыққан және бұрыннан бар иммунитетпен сирек кездеседі, бірақ in vivo ұзақ жеткізгенде алғашқы иммундық жауап тәуекелі бар бөгде ақуыз болып қала береді.",
    },
    triggeredBy: immTriggers,
    citations: [CITATIONS.charlesworth2019, CITATIONS.wagner2019],
  });

  // 5. Mitotic / cell-cycle & delivery toxicity
  const mitoTriggers: string[] = [
    "cellType = " + params.cellType,
    "cellCyclePhase = " + params.cellCyclePhase,
    "delivery = " + params.delivery,
  ];
  let mitoLevel: SafetyLevel = "info";
  if (
    params.cellType === "dividing" &&
    (params.cellCyclePhase === "M" ||
      multiplexTargets >= 2 ||
      params.delivery === "plasmid")
  ) {
    mitoLevel = params.cellCyclePhase === "M" || multiplexTargets >= 3 ? "high" : "moderate";
  } else if (params.delivery === "plasmid") {
    mitoLevel = "moderate";
  }

  warnings.push({
    id: "mitotic-toxicity",
    level: mitoLevel,
    title: {
      en: "Mitotic & delivery-associated cytotoxicity",
      ru: "Митотическая токсичность и токсичность доставки",
      kk: "Митоздық уыттылық және жеткізу уыттылығы",
    },
    summary: {
      en:
        params.cellType === "postmitotic"
          ? "Postmitotic cells avoid mitotic catastrophe from unrepaired DSBs entering M phase, but HDR is largely inactive and plasmid DNA delivery can still trigger cytosolic DNA-sensing (cGAS-STING) toxicity."
          : params.cellCyclePhase === "M"
            ? "DSBs present during mitosis (M phase) cannot engage canonical HR/NHEJ safely and risk micronuclei, acentric fragments, and mitotic catastrophe."
            : "In dividing cells, unrepaired DSBs or cytosolic plasmid DNA (cGAS-STING sensing) can cause cell-cycle delay, micronucleation, and loss of proliferative capacity.",
      ru:
        params.cellType === "postmitotic"
          ? "Постмитотические клетки не входят в митотическую катастрофу, но HDR в них практически неактивен, а доставка плазмидной ДНК всё равно может вызывать цитозольный cGAS-STING ответ."
          : params.cellCyclePhase === "M"
            ? "Разрывы ДНК в фазе митоза (M) не могут корректно репарироваться и ведут к микроядрам, ацентрическим фрагментам и митотической катастрофе."
            : "В делящихся клетках нерепарированные DSB и плазмидная ДНК (сенсор cGAS-STING) вызывают задержку клеточного цикла, образование микроядер и потерю пролиферативного потенциала.",
      kk:
        params.cellType === "postmitotic"
          ? "Постмитоздық жасушалар митоздық апатқа ұшырамайды, бірақ оларда HDR іс жүзінде белсенді емес, ал плазмидалық ДНҚ-ны жеткізу бәрібір цитозольдік cGAS-STING жауабын тудыруы мүмкін."
          : params.cellCyclePhase === "M"
            ? "Митоз фазасындағы (M) ДНҚ үзілістері дұрыс қалпына келтірілмейді және микроядроларға, ацентрлік фрагменттерге және митоздық апатқа әкеледі."
            : "Бөлінетін жасушаларда қалпына келтірілмеген DSB және плазмидалық ДНҚ (cGAS-STING сенсоры) жасуша циклінің кідіруін, микроядролардың түзілуін және пролиферациялық әлеуеттің жоғалуын тудырады.",
    },
    triggeredBy: mitoTriggers,
    citations: [CITATIONS.kosicki2018, CITATIONS.haapaniemi2018],
  });

  return {
    warnings,
    formulaSummary: {
      en: "Qualitative rule-based safety checklist mapped from selected nuclease, delivery, donor, cell cycle, cell type, and multiplex count to published biological mechanisms. No invented numerical risk probabilities.",
      ru: "Качественный чек-лист безопасности на основе правил, связывающий выбранные нуклеазу, доставку, донор, фазу цикла, тип клеток и мультиплексирование с опубликованными механизмами. Без выдуманных процентов риска.",
      kk: "Таңдалған нуклеазаны, жеткізуді, донорды, цикл фазасын, жасуша түрін және мультиплекстеуді жарияланған механизмдермен байланыстыратын ережелерге негізделген сапалық қауіпсіздік чек-листі. Ойдан шығарылған тәуекел пайыздарынсыз.",
    },
    citations: [
      CITATIONS.haapaniemi2018,
      CITATIONS.ihry2018,
      CITATIONS.kosicki2018,
      CITATIONS.stadtmauer2020,
      CITATIONS.charlesworth2019,
      CITATIONS.wagner2019,
    ],
  };
}
