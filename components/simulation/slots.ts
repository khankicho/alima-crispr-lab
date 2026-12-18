import type { SimulationStep, StepTextSlots } from "./types";

/**
 * Text slots per step: the "what happens" paragraphs (2-4), key molecules and
 * footnotes, in English and Russian. Supplied by SciWriter. Every footnote
 * points to a record in data/references.json with verified: true.
 */
export const STEP_TEXT_SLOTS: Record<SimulationStep, StepTextSlots> = {
  1: {
    step: 1,
    whatHappens: {
      en: [
        "The scene opens on a single eukaryotic cell. The plasma membrane separates the cell from its surroundings, and the cytoplasm fills the space between the membrane and the nucleus. Inside the nucleus, the nucleolus stands out as a denser region where ribosomes are assembled.",
        "Genome editing with CRISPR-Cas9 has to reach the DNA, and in a eukaryotic cell that DNA is kept inside the nucleus. The camera therefore moves through the cytoplasm and into the nucleus, where the next step begins.",
        "How the editing machinery gets there depends on the experiment. In early work, Cas9 and the guide RNA were produced inside human cells from transfected DNA, and site-specific cleavage was then detected in the nuclear genome [1][2].",
      ],
      ru: [
        "Сцена начинается с отдельной эукариотической клетки. Плазматическая мембрана отделяет клетку от окружающей среды, а цитоплазма занимает пространство между мембраной и ядром. Внутри ядра выделяется ядрышко — более плотная область, где собираются рибосомы.",
        "Редактирование генома с помощью CRISPR-Cas9 должно добраться до ДНК, а в эукариотической клетке ДНК находится в ядре. Поэтому камера проходит через цитоплазму в ядро, где начинается следующий шаг.",
        "Как именно аппарат редактирования попадает туда, зависит от эксперимента. В ранних работах Cas9 и направляющая РНК синтезировались внутри клеток человека с трансфицированной ДНК, после чего сайт-специфический разрез обнаруживали в ядерном геноме [1][2].",
      ],
      kk: [
        "Сахна жеке эукариоттық жасушадан басталады. Плазмалық мембрана жасушаны қоршаған ортадан бөледі, ал цитоплазма мембрана мен ядро арасындағы кеңістікті алады. Ядроның ішінде ядрошық ерекшеленеді — рибосомалар жиналатын тығызырақ аймақ.",
        "CRISPR-Cas9 көмегімен геномды редакциялау ДНҚ-ға жетуі керек, ал эукариоттық жасушада ДНҚ ядрода орналасқан. Сондықтан камера цитоплазма арқылы ядроға өтеді, келесі қадам сонда басталады.",
        "Редакциялау аппараты оған қалай жететіні экспериментке байланысты. Алғашқы жұмыстарда Cas9 және бағыттаушы РНҚ трансфекцияланған ДНҚ-дан адам жасушаларының ішінде синтезделіп, содан кейін ядролық геномда сайтқа тән кесу анықталған [1][2].",
      ],
    },
    keyMolecules: {
      en: ["Plasma membrane", "Cytoplasm", "Nucleus", "Nucleolus", "Nuclear genome"],
      ru: ["Плазматическая мембрана", "Цитоплазма", "Ядро", "Ядрышко", "Ядерный геном"],
      kk: ["Плазмалық мембрана", "Цитоплазма", "Ядро", "Ядрошық", "Ядролық геном"],
    },
    footnotes: {
      en: [
        "[1] Cong et al. (2013). Multiplex genome engineering using CRISPR/Cas systems. Science 339:819-823. DOI: 10.1126/science.1231143",
        "[2] Mali et al. (2013). RNA-guided human genome engineering via Cas9. Science 339:823-826. DOI: 10.1126/science.1232033",
      ],
      ru: [
        "[1] Cong et al. (2013). Multiplex genome engineering using CRISPR/Cas systems. Science 339:819-823. DOI: 10.1126/science.1231143",
        "[2] Mali et al. (2013). RNA-guided human genome engineering via Cas9. Science 339:823-826. DOI: 10.1126/science.1232033",
      ],
      kk: [
        "[1] Cong et al. (2013). Multiplex genome engineering using CRISPR/Cas systems. Science 339:819-823. DOI: 10.1126/science.1231143",
        "[2] Mali et al. (2013). RNA-guided human genome engineering via Cas9. Science 339:823-826. DOI: 10.1126/science.1232033",
      ],
    },
  },
  2: {
    step: 2,
    whatHappens: {
      en: [
        "Inside the nucleus the DNA is packaged as chromatin, a complex of DNA and proteins. Chromatin is folded into chromosomes. The view moves in from a chromosome until the DNA itself is visible as a double helix of two antiparallel strands.",
        "The helix is then unwound far enough to show the base pairs. Adenine pairs with thymine (A-T) and guanine pairs with cytosine (G-C). Each strand has a sugar-phosphate backbone, and the two ends of a strand are labelled 5' and 3'. The two strands run in opposite directions, so the 5' end of one strand lies opposite the 3' end of the other.",
        "This polarity matters for the steps that follow. The guide RNA pairs with one DNA strand, called the target strand, and the other strand, the non-target strand, carries the same sequence as the guide spacer. The short motif next to the target, the PAM, is read on the non-target strand [1].",
      ],
      ru: [
        "Внутри ядра ДНК упакована в хроматин — комплекс ДНК и белков. Хроматин свёрнут в хромосомы. Изображение приближается от хромосомы до тех пор, пока не становится видна сама ДНК в виде двойной спирали из двух антипараллельных цепей.",
        "Затем спираль раскручивается настолько, чтобы показать пары оснований. Аденин спаривается с тимином (A-T), а гуанин — с цитозином (G-C). У каждой цепи есть сахарофосфатный остов, а два конца цепи обозначены как 5' и 3'. Цепи идут в противоположных направлениях, поэтому 5'-конец одной цепи лежит напротив 3'-конца другой.",
        "Эта полярность важна для следующих шагов. Направляющая РНК спаривается с одной цепью ДНК, которую называют цепью-мишенью, а другая цепь, не являющаяся мишенью, несёт ту же последовательность, что и спейсер направляющей РНК. Короткий мотив рядом с мишенью, PAM, читается на цепи, не являющейся мишенью [1].",
      ],
      kk: [
        "Ядроның ішінде ДНҚ хроматинге — ДНҚ мен ақуыздардың кешеніне оралған. Хроматин хромосомаларға жиналған. Кескін хромосомадан ДНҚ-ның өзі екі антипараллель тізбектен тұратын қос спираль түрінде көрінгенше жақындайды.",
        "Содан кейін спираль негіздер жұбын көрсететіндей ширатылады. Аденин тиминмен (A-T), ал гуанин цитозинмен (G-C) жұптасады. Әр тізбектің қант-фосфат қаңқасы бар, ал тізбектің екі ұшы 5' және 3' деп белгіленеді. Тізбектер қарама-қарсы бағытта жүреді, сондықтан бір тізбектің 5'-ұшы екіншісінің 3'-ұшына қарсы орналасады.",
        "Бұл полярлық келесі қадамдар үшін маңызды. Бағыттаушы РНҚ ДНҚ-ның нысана-тізбек деп аталатын бір тізбегімен жұптасады, ал нысана емес екінші тізбек бағыттаушы РНҚ спейсерімен бірдей тізбекті алып жүреді. Нысананың жанындағы қысқа мотив, PAM, нысана емес тізбекте оқылады [1].",
      ],
    },
    keyMolecules: {
      en: ["Chromatin", "Chromosome", "DNA double helix", "Base pairs A-T and G-C", "Sugar-phosphate backbone", "5' and 3' ends"],
      ru: ["Хроматин", "Хромосома", "Двойная спираль ДНК", "Пары оснований A-T и G-C", "Сахарофосфатный остов", "Концы 5' и 3'"],
      kk: ["Хроматин", "Хромосома", "ДНҚ қос спиралі", "A-T және G-C негіздер жұбы", "Қант-фосфат қаңқасы", "5' және 3' ұштары"],
    },
    footnotes: {
      en: [
        "[1] Jinek et al. (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. Science 337:816-821. DOI: 10.1126/science.1225829",
      ],
      ru: [
        "[1] Jinek et al. (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. Science 337:816-821. DOI: 10.1126/science.1225829",
      ],
      kk: [
        "[1] Jinek et al. (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. Science 337:816-821. DOI: 10.1126/science.1225829",
      ],
    },
  },
  3: {
    step: 3,
    whatHappens: {
      en: [
        "The guide RNA has two parts. The spacer is a sequence of about 20 nucleotides that is complementary to the target DNA, and it is the part that can be changed to aim Cas9 at a chosen site. The scaffold is the structured part derived from tracrRNA, which pairs with the repeat portion of the crRNA; together they hold the guide in the shape that Cas9 binds [1][2]. A single guide RNA joins these two RNAs into one molecule [1].",
        "Cas9 loaded with its guide does not read the genome from one end to the other looking for a match to the spacer. It first looks for a short motif called the PAM. For Streptococcus pyogenes Cas9 (SpCas9) the PAM is 5'-NGG-3' on the non-target strand, where N is any nucleotide [1][3]. Sites without this motif are generally not cleaved, however similar their sequence is to the spacer.",
        "Once the PAM is found, the DNA is pried apart next to it and base pairing between the guide and the target strand starts at the PAM-proximal end. Recognition therefore runs from the PAM toward the far end of the spacer, not from left to right along the sequence as it is written. The 8 to 12 nucleotides of the spacer closest to the PAM form the seed region, where mismatches are least tolerated [3][4]. Mismatches farther from the PAM are tolerated more often, which is one reason off-target cleavage can occur [4].",
      ],
      ru: [
        "Направляющая РНК состоит из двух частей. Спейсер — это последовательность примерно из 20 нуклеотидов, комплементарная ДНК-мишени; именно её можно менять, чтобы направить Cas9 на выбранный участок. Каркас (scaffold) — структурированная часть, происходящая от tracrRNA, которая спаривается с повторяющейся частью crRNA; вместе они удерживают направляющую РНК в форме, которую связывает Cas9 [1][2]. Единая направляющая РНК (sgRNA) объединяет эти две РНК в одну молекулу [1].",
        "Cas9 с направляющей РНК не читает геном от одного конца к другому в поисках совпадения со спейсером. Сначала он ищет короткий мотив, который называется PAM. Для Cas9 из Streptococcus pyogenes (SpCas9) PAM — это 5'-NGG-3' на цепи, не являющейся мишенью, где N — любой нуклеотид [1][3]. Участки без этого мотива, как правило, не разрезаются, насколько бы их последовательность ни была похожа на спейсер.",
        "Когда PAM найден, ДНК расплетается рядом с ним, и спаривание направляющей РНК с цепью-мишенью начинается с конца, ближайшего к PAM. Поэтому узнавание идёт от PAM к дальнему концу спейсера, а не слева направо вдоль записанной последовательности. 8–12 нуклеотидов спейсера, ближайших к PAM, образуют seed-регион, где несовпадения переносятся хуже всего [3][4]. Несовпадения дальше от PAM переносятся чаще, и это одна из причин, по которым возможен разрез вне мишени [4].",
      ],
      kk: [
        "Бағыттаушы РНҚ екі бөліктен тұрады. Спейсер — ДНҚ-нысанаға комплементар шамамен 20 нуклеотидтен тұратын тізбек; Cas9-ды таңдалған учаскеге бағыттау үшін дәл осыны өзгертуге болады. Қаңқа (scaffold) — tracrRNA-дан шыққан құрылымды бөлік, ол crRNA-ның қайталанатын бөлігімен жұптасады; бірге олар бағыттаушы РНҚ-ны Cas9 байланыстыратын пішінде ұстайды [1][2]. Біртұтас бағыттаушы РНҚ (sgRNA) бұл екі РНҚ-ны бір молекулаға біріктіреді [1].",
        "Бағыттаушы РНҚ-сы бар Cas9 спейсерге сәйкестік іздеп геномды бір ұшынан екінші ұшына дейін оқымайды. Алдымен ол PAM деп аталатын қысқа мотивті іздейді. Streptococcus pyogenes-тен алынған Cas9 (SpCas9) үшін PAM — нысана емес тізбектегі 5'-NGG-3', мұндағы N — кез келген нуклеотид [1][3]. Бұл мотиві жоқ учаскелер, тізбегі спейсерге қаншалықты ұқсас болса да, әдетте кесілмейді.",
        "PAM табылғанда, ДНҚ оның жанында тарқатылады, ал бағыттаушы РНҚ-ның нысана-тізбекпен жұптасуы PAM-ға ең жақын ұштан басталады. Сондықтан тану жазылған тізбек бойымен солдан оңға қарай емес, PAM-нан спейсердің алыс ұшына қарай жүреді. Спейсердің PAM-ға ең жақын 8–12 нуклеотиді seed-аймақты құрайды, мұнда сәйкессіздіктер ең нашар көтеріледі [3][4]. PAM-нан алыстағы сәйкессіздіктер жиірек көтеріледі, және бұл нысанадан тыс кесудің мүмкін болуының бір себебі [4].",
      ],
    },
    keyMolecules: {
      en: ["Guide RNA spacer (about 20 nt)", "Scaffold (tracrRNA)", "crRNA", "PAM 5'-NGG-3' (SpCas9)", "Seed region (8-12 nt next to the PAM)", "Target strand", "Non-target strand"],
      ru: ["Спейсер направляющей РНК (около 20 нт)", "Каркас (tracrRNA)", "crRNA", "PAM 5'-NGG-3' (SpCas9)", "Seed-регион (8–12 нт у PAM)", "Цепь-мишень", "Цепь, не являющаяся мишенью"],
      kk: ["Бағыттаушы РНҚ спейсері (шамамен 20 нт)", "Қаңқа (tracrRNA)", "crRNA", "PAM 5'-NGG-3' (SpCas9)", "Seed-аймақ (PAM жанындағы 8–12 нт)", "Нысана-тізбек", "Нысана емес тізбек"],
    },
    footnotes: {
      en: [
        "[1] Jinek et al. (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. Science 337:816-821. DOI: 10.1126/science.1225829",
        "[2] Deltcheva et al. (2011). CRISPR RNA maturation by trans-encoded small RNA and host factor RNase III. Nature 471:602-607. DOI: 10.1038/nature09886",
        "[3] Sternberg et al. (2014). DNA interrogation by the CRISPR RNA-guided endonuclease Cas9. Nature 507:62-67. DOI: 10.1038/nature13011",
        "[4] Hsu et al. (2013). DNA targeting specificity of RNA-guided Cas9 nucleases. Nat Biotechnol 31:827-832. DOI: 10.1038/nbt.2647",
      ],
      ru: [
        "[1] Jinek et al. (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. Science 337:816-821. DOI: 10.1126/science.1225829",
        "[2] Deltcheva et al. (2011). CRISPR RNA maturation by trans-encoded small RNA and host factor RNase III. Nature 471:602-607. DOI: 10.1038/nature09886",
        "[3] Sternberg et al. (2014). DNA interrogation by the CRISPR RNA-guided endonuclease Cas9. Nature 507:62-67. DOI: 10.1038/nature13011",
        "[4] Hsu et al. (2013). DNA targeting specificity of RNA-guided Cas9 nucleases. Nat Biotechnol 31:827-832. DOI: 10.1038/nbt.2647",
      ],
      kk: [
        "[1] Jinek et al. (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. Science 337:816-821. DOI: 10.1126/science.1225829",
        "[2] Deltcheva et al. (2011). CRISPR RNA maturation by trans-encoded small RNA and host factor RNase III. Nature 471:602-607. DOI: 10.1038/nature09886",
        "[3] Sternberg et al. (2014). DNA interrogation by the CRISPR RNA-guided endonuclease Cas9. Nature 507:62-67. DOI: 10.1038/nature13011",
        "[4] Hsu et al. (2013). DNA targeting specificity of RNA-guided Cas9 nucleases. Nat Biotechnol 31:827-832. DOI: 10.1038/nbt.2647",
      ],
    },
  },
  4: {
    step: 4,
    whatHappens: {
      en: [
        "Binding the guide RNA changes the shape of Cas9. The apo enzyme is in an inactive conformation, and guide-RNA binding rearranges it into a form that can recognise DNA [1]. Cas9 then binds DNA and reads the PAM through interactions with the non-target strand [2].",
        "Next to the PAM the two DNA strands are separated, and the spacer pairs with the target strand while the non-target strand is displaced. The resulting structure, in which an RNA-DNA hybrid sits beside a displaced DNA strand, is called an R-loop [3][4]. Formation of the R-loop proceeds away from the PAM, and stable pairing through the seed region helps the hybrid extend along the spacer [3].",
        "Two nuclease domains are highlighted on the scene. The HNH domain cuts the target strand, the strand that pairs with the guide. The RuvC domain cuts the non-target strand [5]. Whether HNH is positioned for cleavage depends on how completely the guide pairs with the target, which links target recognition to cutting [6].",
      ],
      ru: [
        "Связывание направляющей РНК меняет форму Cas9. Свободный фермент находится в неактивной конформации, а связывание направляющей РНК перестраивает его в форму, способную узнавать ДНК [1]. Затем Cas9 связывается с ДНК и считывает PAM за счёт взаимодействий с цепью, не являющейся мишенью [2].",
        "Рядом с PAM две цепи ДНК расходятся, спейсер спаривается с цепью-мишенью, а цепь, не являющаяся мишенью, вытесняется. Получившаяся структура, в которой гибрид РНК-ДНК лежит рядом с вытесненной цепью ДНК, называется R-петлёй [3][4]. Формирование R-петли идёт от PAM, и устойчивое спаривание в seed-регионе помогает гибриду распространиться вдоль спейсера [3].",
        "На сцене выделены два нуклеазных домена. Домен HNH режет цепь-мишень, то есть цепь, которая спаривается с направляющей РНК. Домен RuvC режет цепь, не являющуюся мишенью [5]. Положение HNH, подходящее для разреза, зависит от того, насколько полно направляющая РНК спарилась с мишенью, и это связывает узнавание мишени с разрезанием [6].",
      ],
      kk: [
        "Бағыттаушы РНҚ-ның байланысуы Cas9 пішінін өзгертеді. Бос фермент белсенді емес конформацияда болады, ал бағыттаушы РНҚ-ның байланысуы оны ДНҚ-ны тани алатын пішінге қайта құрады [1]. Содан кейін Cas9 ДНҚ-мен байланысып, нысана емес тізбекпен әрекеттесу арқылы PAM-ды оқиды [2].",
        "PAM жанында ДНҚ-ның екі тізбегі ажырайды, спейсер нысана-тізбекпен жұптасады, ал нысана емес тізбек ығыстырылады. РНҚ-ДНҚ гибриді ығыстырылған ДНҚ тізбегінің жанында жатқан осы құрылым R-ілмек деп аталады [3][4]. R-ілмектің түзілуі PAM-нан басталады, ал seed-аймақтағы тұрақты жұптасу гибридтің спейсер бойымен таралуына көмектеседі [3].",
        "Сахнада екі нуклеазалық домен бөлініп көрсетілген. HNH домені нысана-тізбекті, яғни бағыттаушы РНҚ-мен жұптасатын тізбекті кеседі. RuvC домені нысана емес тізбекті кеседі [5]. HNH-тың кесуге қолайлы орны бағыттаушы РНҚ-ның нысанамен қаншалықты толық жұптасқанына байланысты, және бұл нысананы тануды кесумен байланыстырады [6].",
      ],
    },
    keyMolecules: {
      en: ["Cas9", "Guide RNA", "PAM", "R-loop", "RNA-DNA hybrid", "Displaced non-target strand", "HNH domain", "RuvC domain"],
      ru: ["Cas9", "Направляющая РНК", "PAM", "R-петля", "Гибрид РНК-ДНК", "Вытесненная цепь, не являющаяся мишенью", "Домен HNH", "Домен RuvC"],
      kk: ["Cas9", "Бағыттаушы РНҚ", "PAM", "R-ілмек", "РНҚ-ДНҚ гибриді", "Ығыстырылған нысана емес тізбек", "HNH домені", "RuvC домені"],
    },
    footnotes: {
      en: [
        "[1] Jinek et al. (2014). Structures of Cas9 endonucleases reveal RNA-mediated conformational activation. Science 343:1247997. DOI: 10.1126/science.1247997",
        "[2] Anders et al. (2014). Structural basis of PAM-dependent target DNA recognition by the Cas9 endonuclease. Nature 513:569-573. DOI: 10.1038/nature13579",
        "[3] Sternberg et al. (2014). DNA interrogation by the CRISPR RNA-guided endonuclease Cas9. Nature 507:62-67. DOI: 10.1038/nature13011",
        "[4] Jiang et al. (2016). Structures of a CRISPR-Cas9 R-loop complex primed for DNA cleavage. Science 351:867-871. DOI: 10.1126/science.aad8282",
        "[5] Jinek et al. (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. Science 337:816-821. DOI: 10.1126/science.1225829",
        "[6] Sternberg et al. (2015). Conformational control of DNA target cleavage by CRISPR-Cas9. Nature 527:110-113. DOI: 10.1038/nature15544",
      ],
      ru: [
        "[1] Jinek et al. (2014). Structures of Cas9 endonucleases reveal RNA-mediated conformational activation. Science 343:1247997. DOI: 10.1126/science.1247997",
        "[2] Anders et al. (2014). Structural basis of PAM-dependent target DNA recognition by the Cas9 endonuclease. Nature 513:569-573. DOI: 10.1038/nature13579",
        "[3] Sternberg et al. (2014). DNA interrogation by the CRISPR RNA-guided endonuclease Cas9. Nature 507:62-67. DOI: 10.1038/nature13011",
        "[4] Jiang et al. (2016). Structures of a CRISPR-Cas9 R-loop complex primed for DNA cleavage. Science 351:867-871. DOI: 10.1126/science.aad8282",
        "[5] Jinek et al. (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. Science 337:816-821. DOI: 10.1126/science.1225829",
        "[6] Sternberg et al. (2015). Conformational control of DNA target cleavage by CRISPR-Cas9. Nature 527:110-113. DOI: 10.1038/nature15544",
      ],
      kk: [
        "[1] Jinek et al. (2014). Structures of Cas9 endonucleases reveal RNA-mediated conformational activation. Science 343:1247997. DOI: 10.1126/science.1247997",
        "[2] Anders et al. (2014). Structural basis of PAM-dependent target DNA recognition by the Cas9 endonuclease. Nature 513:569-573. DOI: 10.1038/nature13579",
        "[3] Sternberg et al. (2014). DNA interrogation by the CRISPR RNA-guided endonuclease Cas9. Nature 507:62-67. DOI: 10.1038/nature13011",
        "[4] Jiang et al. (2016). Structures of a CRISPR-Cas9 R-loop complex primed for DNA cleavage. Science 351:867-871. DOI: 10.1126/science.aad8282",
        "[5] Jinek et al. (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. Science 337:816-821. DOI: 10.1126/science.1225829",
        "[6] Sternberg et al. (2015). Conformational control of DNA target cleavage by CRISPR-Cas9. Nature 527:110-113. DOI: 10.1038/nature15544",
      ],
    },
  },
  5: {
    step: 5,
    whatHappens: {
      en: [
        "When the guide pairs with the target, the two nuclease domains cut the DNA. HNH cleaves the target strand, which is complementary to the guide, and RuvC cleaves the non-target strand [1][2]. Each domain cuts one strand, so the two cuts together break both strands.",
        "Both cuts fall between the third and fourth nucleotides upstream of the PAM, that is, 3 nucleotides toward the spacer from the PAM. The result is a blunt-ended double-strand break [1]. The break is shown on the scene as the two separated ends of the helix.",
        "Cas9 can stay bound to the cut DNA after cleavage, holding the ends together for some time before they are released [3]. What happens next is decided by the cell's own repair pathways, which are shown in the next step.",
      ],
      ru: [
        "Когда направляющая РНК спаривается с мишенью, два нуклеазных домена разрезают ДНК. HNH разрезает цепь-мишень, комплементарную направляющей РНК, а RuvC разрезает цепь, не являющуюся мишенью [1][2]. Каждый домен режет одну цепь, поэтому два разреза вместе разрывают обе цепи.",
        "Оба разреза приходятся между третьим и четвёртым нуклеотидами перед PAM, то есть на 3 нуклеотида в сторону спейсера от PAM. В результате образуется двуцепочечный разрыв с тупыми концами [1]. На сцене разрыв показан как два разошедшихся конца спирали.",
        "После разрезания Cas9 может оставаться связанным с разрезанной ДНК и некоторое время удерживать концы вместе, прежде чем они освободятся [3]. Что произойдёт дальше, решают собственные пути репарации клетки, показанные на следующем шаге.",
      ],
      kk: [
        "Бағыттаушы РНҚ нысанамен жұптасқанда, екі нуклеазалық домен ДНҚ-ны кеседі. HNH бағыттаушы РНҚ-ға комплементар нысана-тізбекті, ал RuvC нысана емес тізбекті кеседі [1][2]. Әр домен бір тізбекті кеседі, сондықтан екі кесу бірге екі тізбекті де үзеді.",
        "Екі кесу де PAM алдындағы үшінші және төртінші нуклеотидтердің арасына, яғни PAM-нан спейсер жағына қарай 3 нуклеотидке түседі. Нәтижесінде доғал ұштары бар қос тізбекті үзіліс түзіледі [1]. Сахнада үзіліс спиральдің ажыраған екі ұшы ретінде көрсетілген.",
        "Кесуден кейін Cas9 кесілген ДНҚ-мен байланысқан күйде қалып, ұштарды босатылғанға дейін біраз уақыт бірге ұстай алады [3]. Әрі қарай не болатынын келесі қадамда көрсетілген жасушаның өз репарация жолдары шешеді.",
      ],
    },
    keyMolecules: {
      en: ["HNH domain", "RuvC domain", "Target strand", "Non-target strand", "PAM", "Blunt-ended double-strand break"],
      ru: ["Домен HNH", "Домен RuvC", "Цепь-мишень", "Цепь, не являющаяся мишенью", "PAM", "Двуцепочечный разрыв с тупыми концами"],
      kk: ["HNH домені", "RuvC домені", "Нысана-тізбек", "Нысана емес тізбек", "PAM", "Доғал ұшты қос тізбекті үзіліс"],
    },
    footnotes: {
      en: [
        "[1] Jinek et al. (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. Science 337:816-821. DOI: 10.1126/science.1225829",
        "[2] Gasiunas et al. (2012). Cas9-crRNA ribonucleoprotein complex mediates specific DNA cleavage for adaptive immunity in bacteria. Proc Natl Acad Sci USA 109:E2579-E2586. DOI: 10.1073/pnas.1208507109",
        "[3] Sternberg et al. (2014). DNA interrogation by the CRISPR RNA-guided endonuclease Cas9. Nature 507:62-67. DOI: 10.1038/nature13011",
      ],
      ru: [
        "[1] Jinek et al. (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. Science 337:816-821. DOI: 10.1126/science.1225829",
        "[2] Gasiunas et al. (2012). Cas9-crRNA ribonucleoprotein complex mediates specific DNA cleavage for adaptive immunity in bacteria. Proc Natl Acad Sci USA 109:E2579-E2586. DOI: 10.1073/pnas.1208507109",
        "[3] Sternberg et al. (2014). DNA interrogation by the CRISPR RNA-guided endonuclease Cas9. Nature 507:62-67. DOI: 10.1038/nature13011",
      ],
      kk: [
        "[1] Jinek et al. (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. Science 337:816-821. DOI: 10.1126/science.1225829",
        "[2] Gasiunas et al. (2012). Cas9-crRNA ribonucleoprotein complex mediates specific DNA cleavage for adaptive immunity in bacteria. Proc Natl Acad Sci USA 109:E2579-E2586. DOI: 10.1073/pnas.1208507109",
        "[3] Sternberg et al. (2014). DNA interrogation by the CRISPR RNA-guided endonuclease Cas9. Nature 507:62-67. DOI: 10.1038/nature13011",
      ],
    },
  },
  6: {
    step: 6,
    whatHappens: {
      en: [
        "The double-strand break is repaired by the cell, and the repair path can be chosen on this step. In non-homologous end joining (NHEJ), the Ku70/Ku80 heterodimer binds the broken ends and recruits DNA-PKcs. The ends are then ligated by the DNA ligase IV complex, which includes XRCC4 [1][2]. NHEJ often restores the original sequence, but it can also leave small insertions or deletions, commonly of 1 to 10 nucleotides. A frequent outcome is an insertion of one nucleotide [3]. If such an indel shifts the reading frame of a coding sequence, the result can be a gene knockout.",
        "Microhomology-mediated end joining (MMEJ) is an alternative end-joining path that is easy to overlook. The ends are resected to expose short identical sequences, the microhomologies, which pair and guide the repair. The sequence between them is lost, so MMEJ produces deletions, and the microhomologies around a cut site make some of those deletions predictable [2][4]. Repair outcomes at Cas9 breaks are not random: the same guide tends to give the same set of products [3].",
        "Homology-directed repair (HDR) uses a donor template with arms that match the sequence around the break. After resection, RAD51 coats the single-stranded DNA and helps it invade the template, so the repair can copy a precise change from the donor [2][5]. The donor can be a single-stranded oligonucleotide (ssODN) or a plasmid. HDR is largely restricted to the S and G2 phases of the cell cycle, when a sister chromatid is available, whereas end joining can act throughout the cycle; this is a main reason HDR is often inefficient [2][6]. Inhibiting NHEJ or promoting HDR can raise the share of precise edits [5].",
      ],
      ru: [
        "Двуцепочечный разрыв репарирует сама клетка, и на этом шаге можно выбрать путь репарации. При негомологичном соединении концов (NHEJ) гетеродимер Ku70/Ku80 связывается с разорванными концами и привлекает DNA-PKcs. Затем концы сшивает комплекс ДНК-лигазы IV, в который входит XRCC4 [1][2]. NHEJ часто восстанавливает исходную последовательность, но может оставлять небольшие вставки или делеции, обычно длиной 1–10 нуклеотидов. Частый исход — вставка одного нуклеотида [3]. Если такая индель сдвигает рамку считывания кодирующей последовательности, результатом может стать нокаут гена.",
        "Соединение концов через микрогомологию (MMEJ) — альтернативный путь соединения концов, о котором легко забыть. Концы резецируются, обнажая короткие одинаковые последовательности, микрогомологии, которые спариваются и направляют репарацию. Последовательность между ними теряется, поэтому MMEJ даёт делеции, а микрогомологии вокруг места разреза делают часть этих делеций предсказуемыми [2][4]. Исходы репарации разрывов Cas9 не случайны: одна и та же направляющая РНК обычно даёт один и тот же набор продуктов [3].",
        "Гомологичная репарация (HDR) использует донорную матрицу с плечами, совпадающими с последовательностью вокруг разрыва. После резекции RAD51 покрывает одноцепочечную ДНК и помогает ей внедриться в матрицу, поэтому репарация может скопировать с донора точное изменение [2][5]. Донором может быть одноцепочечный олигонуклеотид (ssODN) или плазмида. HDR в основном ограничена фазами S и G2 клеточного цикла, когда доступна сестринская хроматида, тогда как соединение концов может работать на протяжении всего цикла; это одна из главных причин, по которым HDR часто малоэффективна [2][6]. Подавление NHEJ или стимуляция HDR может увеличить долю точных правок [5].",
      ],
      kk: [
        "Қос тізбекті үзілісті жасушаның өзі қалпына келтіреді, және бұл қадамда репарация жолын таңдауға болады. Гомологиясыз ұштарды қосуда (NHEJ) Ku70/Ku80 гетеродимері үзілген ұштармен байланысып, DNA-PKcs-ті тартады. Содан кейін ұштарды XRCC4 кіретін ДНҚ-лигаза IV кешені біріктіреді [1][2]. NHEJ көбінесе бастапқы тізбекті қалпына келтіреді, бірақ әдетте 1–10 нуклеотид ұзындығындағы шағын инсерциялар немесе делециялар қалдыруы мүмкін. Жиі кездесетін нәтиже — бір нуклеотидтің инсерциясы [3]. Егер мұндай индел кодтаушы тізбектің оқу рамкасын жылжытса, нәтижесі геннің нокауты болуы мүмкін.",
        "Микрогомология арқылы ұштарды қосу (MMEJ) — ұштарды қосудың ұмытып кетуге оңай балама жолы. Ұштар резекцияланып, қысқа бірдей тізбектер — микрогомологиялар ашылады, олар жұптасып, репарацияны бағыттайды. Олардың арасындағы тізбек жоғалады, сондықтан MMEJ делециялар береді, ал кесу орнының айналасындағы микрогомологиялар бұл делециялардың бір бөлігін болжамды етеді [2][4]. Cas9 үзілістерінің репарация нәтижелері кездейсоқ емес: бір бағыттаушы РНҚ әдетте өнімдердің бір жиынтығын береді [3].",
        "Гомологиялық репарация (HDR) үзілістің айналасындағы тізбекке сәйкес иықтары бар донорлық матрицаны пайдаланады. Резекциядан кейін RAD51 бір тізбекті ДНҚ-ны жауып, оның матрицаға енуіне көмектеседі, сондықтан репарация донордан нақты өзгерісті көшіре алады [2][5]. Донор бір тізбекті олигонуклеотид (ssODN) немесе плазмида болуы мүмкін. HDR негізінен апалы хроматида қолжетімді болатын жасуша циклінің S және G2 фазаларымен шектелген, ал ұштарды қосу бүкіл цикл бойы жұмыс істей алады; бұл HDR тиімділігінің жиі төмен болуының басты себептерінің бірі [2][6]. NHEJ-ді басу немесе HDR-ды ынталандыру дәл өзгерістердің үлесін арттыруы мүмкін [5].",
      ],
    },
    keyMolecules: {
      en: ["Ku70/Ku80", "DNA-PKcs", "DNA ligase IV", "XRCC4", "Microhomologies", "RAD51", "Donor template (ssODN or plasmid)", "Cell-cycle phases S and G2"],
      ru: ["Ku70/Ku80", "DNA-PKcs", "ДНК-лигаза IV", "XRCC4", "Микрогомологии", "RAD51", "Донорная матрица (ssODN или плазмида)", "Фазы клеточного цикла S и G2"],
      kk: ["Ku70/Ku80", "DNA-PKcs", "ДНҚ-лигаза IV", "XRCC4", "Микрогомологиялар", "RAD51", "Донорлық матрица (ssODN немесе плазмида)", "Жасуша циклінің S және G2 фазалары"],
    },
    footnotes: {
      en: [
        "[1] Chang et al. (2017). Non-homologous DNA end joining and alternative pathways to double-strand break repair. Nat Rev Mol Cell Biol 18:495-506. DOI: 10.1038/nrm.2017.48",
        "[2] Scully et al. (2019). DNA double-strand break repair-pathway choice in somatic mammalian cells. Nat Rev Mol Cell Biol 20:698-714. DOI: 10.1038/s41580-019-0152-0",
        "[3] van Overbeek et al. (2016). DNA repair profiling reveals nonrandom outcomes at Cas9-mediated breaks. Mol Cell 63:633-646. DOI: 10.1016/j.molcel.2016.06.037",
        "[4] Shen et al. (2018). Predictable and precise template-free CRISPR editing of pathogenic variants. Nature 563:646-651. DOI: 10.1038/s41586-018-0686-x",
        "[5] Chu et al. (2015). Increasing the efficiency of homology-directed repair for CRISPR-Cas9-induced precise gene editing in mammalian cells. Nat Biotechnol 33:543-548. DOI: 10.1038/nbt.3198",
        "[6] Chapman et al. (2012). Playing the end game: DNA double-strand break repair pathway choice. Mol Cell 47:497-510. DOI: 10.1016/j.molcel.2012.07.029",
      ],
      ru: [
        "[1] Chang et al. (2017). Non-homologous DNA end joining and alternative pathways to double-strand break repair. Nat Rev Mol Cell Biol 18:495-506. DOI: 10.1038/nrm.2017.48",
        "[2] Scully et al. (2019). DNA double-strand break repair-pathway choice in somatic mammalian cells. Nat Rev Mol Cell Biol 20:698-714. DOI: 10.1038/s41580-019-0152-0",
        "[3] van Overbeek et al. (2016). DNA repair profiling reveals nonrandom outcomes at Cas9-mediated breaks. Mol Cell 63:633-646. DOI: 10.1016/j.molcel.2016.06.037",
        "[4] Shen et al. (2018). Predictable and precise template-free CRISPR editing of pathogenic variants. Nature 563:646-651. DOI: 10.1038/s41586-018-0686-x",
        "[5] Chu et al. (2015). Increasing the efficiency of homology-directed repair for CRISPR-Cas9-induced precise gene editing in mammalian cells. Nat Biotechnol 33:543-548. DOI: 10.1038/nbt.3198",
        "[6] Chapman et al. (2012). Playing the end game: DNA double-strand break repair pathway choice. Mol Cell 47:497-510. DOI: 10.1016/j.molcel.2012.07.029",
      ],
      kk: [
        "[1] Chang et al. (2017). Non-homologous DNA end joining and alternative pathways to double-strand break repair. Nat Rev Mol Cell Biol 18:495-506. DOI: 10.1038/nrm.2017.48",
        "[2] Scully et al. (2019). DNA double-strand break repair-pathway choice in somatic mammalian cells. Nat Rev Mol Cell Biol 20:698-714. DOI: 10.1038/s41580-019-0152-0",
        "[3] van Overbeek et al. (2016). DNA repair profiling reveals nonrandom outcomes at Cas9-mediated breaks. Mol Cell 63:633-646. DOI: 10.1016/j.molcel.2016.06.037",
        "[4] Shen et al. (2018). Predictable and precise template-free CRISPR editing of pathogenic variants. Nature 563:646-651. DOI: 10.1038/s41586-018-0686-x",
        "[5] Chu et al. (2015). Increasing the efficiency of homology-directed repair for CRISPR-Cas9-induced precise gene editing in mammalian cells. Nat Biotechnol 33:543-548. DOI: 10.1038/nbt.3198",
        "[6] Chapman et al. (2012). Playing the end game: DNA double-strand break repair pathway choice. Mol Cell 47:497-510. DOI: 10.1016/j.molcel.2012.07.029",
      ],
    },
  },
  7: {
    step: 7,
    whatHappens: {
      en: [
        "After repair, each copy of the target locus, each allele, ends in one of a few states. It may be unchanged (wild type), because the break was repaired back to the original sequence or was never cut. It may carry an insertion or deletion from end joining. Or it may carry the precise change copied from a donor template.",
        "A diploid cell has two alleles of an autosomal locus, and they are repaired independently. One allele can be edited while the other stays wild type, and the two alleles can carry different indels. The outcome in one cell is therefore a combination of allele states, not a single label.",
        "An experiment edits a pool of cells, not one cell. Different cells in the pool take different repair outcomes, and some are not edited at all, so the pool is a mixture. This mixture of genotypes is called mosaicism. The distribution of indels is reproducible for a given target site, which is why the products of a cut can be modelled [1][2]. Cas9 breaks can also produce large deletions and complex rearrangements, so the set of outcomes is wider than small indels alone [3].",
      ],
      ru: [
        "После репарации каждая копия целевого локуса, то есть каждый аллель, оказывается в одном из нескольких состояний. Аллель может остаться неизменённым (дикий тип), потому что разрыв был восстановлен до исходной последовательности или разреза не было. Он может нести вставку или делецию после соединения концов. Или он может нести точное изменение, скопированное с донорной матрицы.",
        "У диплоидной клетки два аллеля аутосомного локуса, и они репарируются независимо. Один аллель может быть отредактирован, а другой остаться диким типом, и два аллеля могут нести разные индели. Поэтому исход в одной клетке — это сочетание состояний аллелей, а не одна метка.",
        "В эксперименте редактируется пул клеток, а не одна клетка. Разные клетки пула получают разные исходы репарации, а часть клеток вообще не редактируется, поэтому пул представляет собой смесь. Такую смесь генотипов называют мозаицизмом. Распределение инделей воспроизводимо для данного целевого сайта, поэтому продукты разреза можно моделировать [1][2]. Разрывы Cas9 могут также приводить к крупным делециям и сложным перестройкам, так что набор исходов шире, чем одни только небольшие индели [3].",
      ],
      kk: [
        "Репарациядан кейін нысаналы локустың әр көшірмесі, яғни әр аллель, бірнеше күйдің бірінде болады. Аллель өзгермеген (жабайы тип) күйде қалуы мүмкін, себебі үзіліс бастапқы тізбекке дейін қалпына келтірілген немесе кесу болмаған. Ол ұштарды қосудан кейін инсерция немесе делеция алып жүруі мүмкін. Немесе донорлық матрицадан көшірілген нақты өзгерісті алып жүруі мүмкін.",
        "Диплоидты жасушада аутосомдық локустың екі аллелі болады, және олар бір-біріне тәуелсіз қалпына келтіріледі. Бір аллель редакцияланып, екіншісі жабайы тип күйінде қалуы мүмкін, ал екі аллель әртүрлі инделдер алып жүруі мүмкін. Сондықтан бір жасушадағы нәтиже — бір белгі емес, аллельдер күйлерінің үйлесімі.",
        "Экспериментте бір жасуша емес, жасушалар пулы редакцияланады. Пулдың әртүрлі жасушалары әртүрлі репарация нәтижелерін алады, ал кейбір жасушалар мүлдем редакцияланбайды, сондықтан пул қоспа болып табылады. Генотиптердің мұндай қоспасын мозаицизм деп атайды. Инделдердің таралуы берілген нысаналы сайт үшін қайталанады, сондықтан кесу өнімдерін модельдеуге болады [1][2]. Cas9 үзілістері ірі делецияларға және күрделі қайта құрылымдарға да әкелуі мүмкін, сондықтан нәтижелер жиынтығы тек шағын инделдерден кеңірек [3].",
      ],
    },
    keyMolecules: {
      en: ["Wild-type allele", "Indel allele", "Precisely edited allele", "Cell pool", "Mosaic genotypes"],
      ru: ["Аллель дикого типа", "Аллель с инделью", "Точно отредактированный аллель", "Пул клеток", "Мозаичные генотипы"],
      kk: ["Жабайы типті аллель", "Инделі бар аллель", "Дәл редакцияланған аллель", "Жасушалар пулы", "Мозаикалық генотиптер"],
    },
    footnotes: {
      en: [
        "[1] Allen et al. (2019). Predicting the mutations generated by repair of Cas9-induced double-strand breaks. Nat Biotechnol 37:64-72. DOI: 10.1038/nbt.4317",
        "[2] van Overbeek et al. (2016). DNA repair profiling reveals nonrandom outcomes at Cas9-mediated breaks. Mol Cell 63:633-646. DOI: 10.1016/j.molcel.2016.06.037",
        "[3] Kosicki et al. (2018). Repair of double-strand breaks induced by CRISPR-Cas9 leads to large deletions and complex rearrangements. Nat Biotechnol 36:765-771. DOI: 10.1038/nbt.4192",
      ],
      ru: [
        "[1] Allen et al. (2019). Predicting the mutations generated by repair of Cas9-induced double-strand breaks. Nat Biotechnol 37:64-72. DOI: 10.1038/nbt.4317",
        "[2] van Overbeek et al. (2016). DNA repair profiling reveals nonrandom outcomes at Cas9-mediated breaks. Mol Cell 63:633-646. DOI: 10.1016/j.molcel.2016.06.037",
        "[3] Kosicki et al. (2018). Repair of double-strand breaks induced by CRISPR-Cas9 leads to large deletions and complex rearrangements. Nat Biotechnol 36:765-771. DOI: 10.1038/nbt.4192",
      ],
      kk: [
        "[1] Allen et al. (2019). Predicting the mutations generated by repair of Cas9-induced double-strand breaks. Nat Biotechnol 37:64-72. DOI: 10.1038/nbt.4317",
        "[2] van Overbeek et al. (2016). DNA repair profiling reveals nonrandom outcomes at Cas9-mediated breaks. Mol Cell 63:633-646. DOI: 10.1016/j.molcel.2016.06.037",
        "[3] Kosicki et al. (2018). Repair of double-strand breaks induced by CRISPR-Cas9 leads to large deletions and complex rearrangements. Nat Biotechnol 36:765-771. DOI: 10.1038/nbt.4192",
      ],
    },
  },
  8: {
    step: 8,
    whatHappens: {
      en: [
        "The last step leaves the animated scene and opens the analysis panel. The panel takes the target sequence, the chosen nuclease and the other parameters selected during the simulation, and recomputes its results when those parameters change.",
        "The analysis reports predicted guide activity and possible off-target sites. These predictions come from published design rules and scoring models, which were trained on measured editing outcomes [1][2][3]. They are estimates for comparing guides, not measurements of a particular experiment.",
        "Each number in the panel is explained in its \"how this is calculated\" note, so the result can be traced back to the inputs and the model.",
      ],
      ru: [
        "Последний шаг уводит от анимированной сцены и открывает панель анализа. Панель берёт целевую последовательность, выбранную нуклеазу и другие параметры, заданные во время симуляции, и пересчитывает результаты при изменении этих параметров.",
        "Анализ показывает прогнозируемую активность направляющей РНК и возможные сайты вне мишени. Эти прогнозы основаны на опубликованных правилах дизайна и моделях оценки, обученных на измеренных результатах редактирования [1][2][3]. Это оценки для сравнения направляющих РНК, а не измерения конкретного эксперимента.",
        "Каждое число на панели объяснено в примечании «как это посчитано», поэтому результат можно проследить до входных данных и модели.",
      ],
      kk: [
        "Соңғы қадам анимацияланған сахнадан шығып, талдау панелін ашады. Панель симуляция кезінде берілген нысана тізбегін, таңдалған нуклеазаны және басқа параметрлерді алып, осы параметрлер өзгергенде нәтижелерді қайта есептейді.",
        "Талдау бағыттаушы РНҚ-ның болжамды белсенділігін және нысанадан тыс ықтимал сайттарды көрсетеді. Бұл болжамдар жарияланған дизайн ережелеріне және өлшенген редакциялау нәтижелерінде оқытылған бағалау модельдеріне негізделген [1][2][3]. Бұл нақты эксперименттің өлшемдері емес, бағыттаушы РНҚ-ларды салыстыруға арналған бағалаулар.",
        "Панельдегі әр сан «бұл қалай есептелді» деген ескертпеде түсіндірілген, сондықтан нәтижені кіріс деректері мен модельге дейін қадағалауға болады.",
      ],
    },
    keyMolecules: {
      en: ["Target sequence", "Nuclease", "Predicted guide activity", "Predicted off-target sites"],
      ru: ["Целевая последовательность", "Нуклеаза", "Прогнозируемая активность направляющей РНК", "Прогнозируемые сайты вне мишени"],
      kk: ["Нысана тізбегі", "Нуклеаза", "Бағыттаушы РНҚ-ның болжамды белсенділігі", "Нысанадан тыс болжамды сайттар"],
    },
    footnotes: {
      en: [
        "[1] Doench et al. (2016). Optimized sgRNA design to maximize activity and minimize off-target effects of CRISPR-Cas9. Nat Biotechnol 34:184-191. DOI: 10.1038/nbt.3437",
        "[2] Hsu et al. (2013). DNA targeting specificity of RNA-guided Cas9 nucleases. Nat Biotechnol 31:827-832. DOI: 10.1038/nbt.2647",
        "[3] Allen et al. (2019). Predicting the mutations generated by repair of Cas9-induced double-strand breaks. Nat Biotechnol 37:64-72. DOI: 10.1038/nbt.4317",
      ],
      ru: [
        "[1] Doench et al. (2016). Optimized sgRNA design to maximize activity and minimize off-target effects of CRISPR-Cas9. Nat Biotechnol 34:184-191. DOI: 10.1038/nbt.3437",
        "[2] Hsu et al. (2013). DNA targeting specificity of RNA-guided Cas9 nucleases. Nat Biotechnol 31:827-832. DOI: 10.1038/nbt.2647",
        "[3] Allen et al. (2019). Predicting the mutations generated by repair of Cas9-induced double-strand breaks. Nat Biotechnol 37:64-72. DOI: 10.1038/nbt.4317",
      ],
      kk: [
        "[1] Doench et al. (2016). Optimized sgRNA design to maximize activity and minimize off-target effects of CRISPR-Cas9. Nat Biotechnol 34:184-191. DOI: 10.1038/nbt.3437",
        "[2] Hsu et al. (2013). DNA targeting specificity of RNA-guided Cas9 nucleases. Nat Biotechnol 31:827-832. DOI: 10.1038/nbt.2647",
        "[3] Allen et al. (2019). Predicting the mutations generated by repair of Cas9-induced double-strand breaks. Nat Biotechnol 37:64-72. DOI: 10.1038/nbt.4317",
      ],
    },
  },
};
