// wordsearch.js – Wortsuchrätsel-Engine (renderer process)

(function () {
  // Richtungen als [Zeile, Spalte]
  const DIRS = {
    E: [0, 1], S: [1, 0], SE: [1, 1], NE: [-1, 1],
    W: [0, -1], N: [-1, 0], NW: [-1, -1], SW: [1, -1],
  };

  const MAX_SIZE = 24;
  const MAX_WORDS = 30;

  // Stufen entsprechen den 6 Sudoku-Stufen
  const LEVELS = {
    supereasy: { size: 10, words: 8,  len: [4, 7],  dirs: ['E', 'S'],                                   overlap: false, fill: 0 },
    easy:      { size: 12, words: 11, len: [4, 8],  dirs: ['E', 'S', 'SE'],                             overlap: false, fill: 0 },
    medium:    { size: 15, words: 15, len: [5, 10], dirs: ['E', 'S', 'SE', 'NE'],                       overlap: false, fill: 0 },
    hard:      { size: 18, words: 19, len: [5, 12], dirs: ['E', 'S', 'SE', 'NE', 'W', 'N'],             overlap: true,  fill: 0.25 },
    expert:    { size: 20, words: 23, len: [6, 14], dirs: ['E', 'S', 'SE', 'NE', 'W', 'N', 'NW', 'SW'], overlap: true,  fill: 0.4 },
    superhard: { size: 22, words: 27, len: [6, 16], dirs: ['E', 'S', 'SE', 'NE', 'W', 'N', 'NW', 'SW'], overlap: true,  fill: 0.6 },
  };

  const THEMES_DE = {
    tiere: [
      'ELEFANT','GIRAFFE','KROKODIL','PINGUIN','DELFIN','FUCHS','IGEL','HASE','ESEL','PFERD','KATZE','HUND',
      'MAUS','ADLER','EULE','SCHLANGE','FROSCH','KÄNGURU','ZEBRA','LÖWE','TIGER','BÄR','WOLF','HIRSCH','RABE',
      'STORCH','SCHAF','ZIEGE','SCHWEIN','HAMSTER','PAPAGEI','NASHORN','LEOPARD','GORILLA','KAMEL','WALROSS',
      'OTTER','BIBER','MARDER','FASAN','SPECHT','KRABBE','HUMMER','QUALLE','MÖWE','ELSTER','FALKE','BIENE',
      'AMEISE','SPINNE',
    ],
    natur: [
      'BERG','WALD','WIESE','FLUSS','MEER','STRAND','WOLKE','REGEN','SCHNEE','GEWITTER','BLITZ','DONNER','NEBEL',
      'WIND','STURM','SONNE','MOND','STERN','BLUME','BAUM','BLATT','WURZEL','ZWEIG','MOOS','FARN','PILZ','HÜGEL',
      'INSEL','WÜSTE','DSCHUNGEL','GLETSCHER','VULKAN','QUELLE','BACH','TEICH','FELS','STEIN','SAND','WASSER',
      'HIMMEL','LICHTUNG','GEBIRGE','ERDE','GRAS',
    ],
    essen: [
      'BROT','KÄSE','WURST','APFEL','BIRNE','BANANE','ORANGE','TOMATE','KARTOFFEL','NUDELN','REIS','SUPPE','SALAT',
      'KUCHEN','TORTE','SCHOKOLADE','HONIG','MARMELADE','BUTTER','MILCH','JOGHURT','SCHINKEN','PIZZA','BRÖTCHEN',
      'BREZEL','ERDBEERE','KIRSCHE','TRAUBE','GURKE','KAROTTE','ZWIEBEL','PAPRIKA','SPINAT','PFLAUME','MELONE',
      'ZITRONE','PUDDING','KEKS','MÜSLI','KNÖDEL','SPAGHETTI',
    ],
    berufe: [
      'BÄCKER','ARZT','LEHRER','KOCH','MALER','TISCHLER','SCHREINER','ELEKTRIKER','MECHANIKER','PILOT','FRISEUR',
      'GÄRTNER','FÖRSTER','FISCHER','MAURER','PFLEGER','POLIZIST','KAUFMANN','RICHTER','ANWALT','PROFESSOR',
      'INGENIEUR','KELLNER','SCHNEIDER','SCHLOSSER','METZGER','APOTHEKER','ZAHNARZT','FAHRER','VERKÄUFER','SÄNGER',
      'SCHAUSPIELER','TÄNZER','MUSIKER','BAUER','KÜNSTLER','ARCHITEKT','FOTOGRAF','TIERARZT',
    ],
    sport: [
      'FUSSBALL','TENNIS','HANDBALL','BASKETBALL','VOLLEYBALL','SCHWIMMEN','LAUFEN','RADFAHREN','TURNEN','REITEN',
      'RUDERN','SEGELN','KLETTERN','SKIFAHREN','BOXEN','JUDO','GOLF','HOCKEY','EISHOCKEY','BADMINTON','TISCHTENNIS',
      'RUGBY','WANDERN','SURFEN','TAUCHEN','FECHTEN','SPRINGEN','WERFEN','TRAINER','STADION','TRIKOT','POKAL',
      'MEDAILLE','SPRINT','MARATHON','TURNIER',
    ],
  };

  const THEMES_EN = {
    tiere: [
      'ELEPHANT','GIRAFFE','CROCODILE','PENGUIN','DOLPHIN','FOX','HEDGEHOG','RABBIT','DONKEY','HORSE','KITTEN','PUPPY',
      'MOUSE','EAGLE','OWL','SNAKE','FROG','KANGAROO','ZEBRA','LION','TIGER','BEAR','WOLF','DEER','RAVEN','STORK',
      'SHEEP','GOAT','HAMSTER','PARROT','RHINO','LEOPARD','GORILLA','CAMEL','WALRUS','OTTER','BEAVER','BADGER',
      'PHEASANT','WOODPECKER','CRAB','LOBSTER','JELLYFISH','SEAGULL','MAGPIE','FALCON','ANTELOPE','SQUIRREL','TURTLE',
      'PANTHER','COYOTE','BUFFALO','OSTRICH','FLAMINGO','SHARK','WHALE','MONKEY',
    ],
    natur: [
      'MOUNTAIN','FOREST','MEADOW','RIVER','OCEAN','BEACH','CLOUD','RAIN','SNOW','THUNDER','LIGHTNING','FOG','WIND',
      'STORM','MOON','STAR','FLOWER','TREE','LEAF','ROOT','BRANCH','MOSS','FERN','MUSHROOM','HILL','ISLAND','DESERT',
      'JUNGLE','GLACIER','VOLCANO','SPRING','STREAM','POND','ROCK','STONE','SAND','WATER','CLEARING','VALLEY','CANYON',
      'LAKE','EARTH','GRASS','CLIFF','WATERFALL','SUNSHINE','BREEZE',
    ],
    essen: [
      'BREAD','CHEESE','SAUSAGE','APPLE','PEAR','BANANA','ORANGE','TOMATO','POTATO','NOODLES','RICE','SOUP','SALAD',
      'CAKE','CHOCOLATE','HONEY','JAM','BUTTER','MILK','YOGURT','HAM','PIZZA','PRETZEL','STRAWBERRY','CHERRY','GRAPE',
      'CUCUMBER','CARROT','ONION','PEPPER','SPINACH','PLUM','MELON','LEMON','PUDDING','COOKIE','CEREAL','DUMPLING',
      'SPAGHETTI','PANCAKE','BISCUIT','OMELETTE','WAFFLE','MUFFIN','PEACH',
    ],
    berufe: [
      'BAKER','DOCTOR','TEACHER','COOK','PAINTER','CARPENTER','ELECTRICIAN','MECHANIC','PILOT','HAIRDRESSER','GARDENER',
      'FORESTER','FISHERMAN','BRICKLAYER','NURSE','POLICEMAN','MERCHANT','JUDGE','LAWYER','PROFESSOR','ENGINEER','WAITER',
      'TAILOR','BUTCHER','PHARMACIST','DENTIST','DRIVER','SINGER','ACTOR','DANCER','MUSICIAN','FARMER','ARTIST','ARCHITECT',
      'PHOTOGRAPHER','PLUMBER','SURGEON','SCIENTIST','SAILOR','CASHIER','BANKER',
    ],
    sport: [
      'FOOTBALL','TENNIS','HANDBALL','BASKETBALL','VOLLEYBALL','SWIMMING','RUNNING','CYCLING','GYMNASTICS','RIDING',
      'ROWING','SAILING','CLIMBING','SKIING','BOXING','JUDO','GOLF','HOCKEY','BADMINTON','RUGBY','HIKING','SURFING',
      'DIVING','FENCING','JUMPING','THROWING','COACH','STADIUM','JERSEY','TROPHY','MEDAL','SPRINT','MARATHON',
      'TOURNAMENT','CRICKET','BASEBALL','SKATING','ARCHERY','WRESTLING','KARATE','ATHLETE','REFEREE',
    ],
  };

  // Zusätzliche, teils lange Wörter (damit auch die höheren Stufen genug Auswahl haben)
  const EXTRA_DE = {
    tiere: ['EICHHÖRNCHEN','SCHMETTERLING','NILPFERD','STACHELSCHWEIN','FLAMINGO','ORANGUTAN','CHAMÄLEON','SCHILDKRÖTE',
      'EISBÄR','SEEHUND','SEEPFERD','TINTENFISCH','STEINBOCK','MURMELTIER','FLEDERMAUS','REGENWURM','MARIENKÄFER','LIBELLE',
      'GRASHÜPFER','NACHTIGALL','KOLIBRI','SCHWAN','TRUTHAHN','WELLENSITTICH','MEERSCHWEINCHEN','WASCHBÄR','FAULTIER','GEPARD',
      'PANTHER','HYÄNE','ERDMÄNNCHEN','KAKADU','WILDSCHWEIN','RENTIER','ALPAKA','DROMEDAR','SEELÖWE','GOLDFISCH','FORELLE',
      'LACHS','KARPFEN','HAIFISCH','SCHNABELTIER','AMEISENBÄR','GLÜHWÜRMCHEN'],
    natur: ['WASSERFALL','REGENBOGEN','SONNENSCHEIN','SONNENUNTERGANG','SONNENAUFGANG','MORGENROT','NORDLICHT','GEWITTERWOLKE',
      'SCHNEEFLOCKE','NATURSCHUTZ','WALDLICHTUNG','BERGGIPFEL','HOCHEBENE','STEINBRUCH','TROPFSTEINHÖHLE','NEBELSCHWADEN',
      'HERBSTLAUB','FRÜHLING','SOMMER','HERBST','WINTER','BLÜTENKNOSPE','BLUMENWIESE','KORALLENRIFF','KÜSTE','MEERESBODEN',
      'SANDSTRAND','DÜNE','MOOR','SUMPF','LAGUNE','ARCHIPEL','SAVANNE','STEPPE','TUNDRA','REGENWALD','NADELWALD','LAUBWALD',
      'BERGSEE','WASSERQUELLE','SCHLUCHT','GIPFEL','VORGEBIRGE','HAGEL','FROST','DONNERWETTER','WINDSTILLE','STERNENHIMMEL',
      'MONDSCHEIN','POLARLICHT','ERDBEBEN','LAWINE','ÜBERSCHWEMMUNG','DÜRRE'],
    essen: ['ERDBEERMARMELADE','KARTOFFELSALAT','KARTOFFELBREI','SCHWEINEBRATEN','SAUERKRAUT','BRATWURST','LEBERKÄSE','APFELSTRUDEL',
      'KAISERSCHMARRN','SPIEGELEI','RÜHREI','OMELETT','PFANNKUCHEN','HIMBEERE','BROMBEERE','HEIDELBEERE','JOHANNISBEERE',
      'STACHELBEERE','ANANAS','MANDARINE','GRAPEFRUIT','AVOCADO','BLUMENKOHL','BROKKOLI','ROSENKOHL','KÜRBISSUPPE','TOMATENSUPPE',
      'GEMÜSESUPPE','MAULTASCHEN','SEMMELKNÖDEL','ZWIEBELKUCHEN','KÄSEKUCHEN','MOHNKUCHEN','NUSSTORTE','LEBKUCHEN','PRALINEN',
      'GUMMIBÄRCHEN','SPEISEEIS','HAFERFLOCKEN','CORNFLAKES','MARZIPAN','KNOBLAUCH','PETERSILIE','SCHNITTLAUCH','BASILIKUM',
      'OREGANO','ZIMT','VANILLE','SENF','KETCHUP','ESSIG'],
    berufe: ['KRANKENSCHWESTER','RECHTSANWALT','STEUERBERATER','BUCHHALTER','BIBLIOTHEKAR','FLUGBEGLEITER','LOKFÜHRER','BUSFAHRER',
      'TAXIFAHRER','FEUERWEHRMANN','POSTBOTE','BRIEFTRÄGER','DACHDECKER','KLEMPNER','INSTALLATEUR','KONDITOR','ZAHNTECHNIKER',
      'PHYSIOTHERAPEUT','KINDERGÄRTNERIN','ERZIEHER','SOZIALARBEITER','PSYCHOLOGE','WISSENSCHAFTLER','PROGRAMMIERER',
      'ÜBERSETZER','DOLMETSCHER','JOURNALIST','REDAKTEUR','SCHRIFTSTELLER','UHRMACHER','GOLDSCHMIED','TÖPFER','STEINMETZ',
      'BERGFÜHRER','LEUCHTTURMWÄRTER','ASTRONAUT','KAPITÄN','MATROSE','SCHAFFNER','PFARRER','BÜRGERMEISTER','STAATSANWALT',
      'TIERPFLEGER','IMKER','WINZER','MÜLLER'],
    sport: ['LEICHTATHLETIK','GERÄTETURNEN','SPEERWERFEN','KUGELSTOSSEN','HOCHSPRUNG','WEITSPRUNG','STABHOCHSPRUNG','HÜRDENLAUF',
      'SKISPRINGEN','SNOWBOARDEN','LANGLAUF','BIATHLON','EISLAUFEN','EISKUNSTLAUF','SKATEBOARD','INLINESKATEN','BOGENSCHIESSEN',
      'RINGEN','GEWICHTHEBEN','WASSERBALL','WASSERSPRINGEN','KUNSTTURNEN','SCHIEDSRICHTER','TORWART','ABSEITS','ELFMETER',
      'FREISTOSS','MANNSCHAFT','MEISTERSCHAFT','WELTMEISTER','OLYMPIADE','GOLDMEDAILLE','WELTREKORD','ZEHNKAMPF','STAFFELLAUF',
      'TRAININGSLAGER','SPORTHALLE','KLETTERWAND','PARAGLEITEN','MOUNTAINBIKE','RENNRAD','TRIATHLON','KEGELN','BOWLING'],
  };
  const EXTRA_EN = {
    tiere: ['HIPPOPOTAMUS','CHIMPANZEE','ORANGUTAN','PORCUPINE','CHAMELEON','BUTTERFLY','GRASSHOPPER','CATERPILLAR','DRAGONFLY',
      'HUMMINGBIRD','NIGHTINGALE','ALLIGATOR','ARMADILLO','ANTEATER','PLATYPUS','WOLVERINE','MONGOOSE','CHEETAH','JAGUAR',
      'PELICAN','SEAHORSE','STARFISH','OCTOPUS','SWORDFISH','STINGRAY','BARRACUDA','SALAMANDER','TARANTULA','SCORPION',
      'COCKROACH','LADYBUG','BUMBLEBEE','REINDEER','MOOSE','BISON','GAZELLE','WILDEBEEST','CHINCHILLA','WOODCHUCK','CHIPMUNK',
      'TORTOISE','KOMODODRAGON','SEALION','MANATEE','NARWHAL'],
    natur: ['RAINBOW','SUNSET','SUNRISE','MOONLIGHT','STARLIGHT','THUNDERSTORM','SNOWFLAKE','HURRICANE','TORNADO','EARTHQUAKE',
      'AVALANCHE','RAINFOREST','WILDERNESS','WILDFLOWER','MOUNTAINSIDE','LANDSCAPE','HORIZON','ARCHIPELAGO','PENINSULA','SAVANNAH',
      'TUNDRA','PRAIRIE','MARSHLAND','SWAMP','LAGOON','GEYSER','CAVERN','SEASHORE','COASTLINE','SHORELINE','RIVERBANK','WOODLAND',
      'EVERGREEN','SUNFLOWER','DAFFODIL','DANDELION','MEADOWLARK','BLOSSOM','AUTUMN','SUMMER','WINTER','NORTHERNLIGHTS',
      'DRIFTWOOD','FIREFLY','HAILSTORM','RAINDROP','DEWDROP'],
    essen: ['BLUEBERRY','RASPBERRY','BLACKBERRY','CRANBERRY','GRAPEFRUIT','PINEAPPLE','WATERMELON','AVOCADO','CAULIFLOWER','BROCCOLI',
      'CABBAGE','ZUCCHINI','PUMPKIN','LASAGNA','MEATBALL','HAMBURGER','SANDWICH','CHEESECAKE','CUPCAKE','BROWNIE','CINNAMON',
      'VANILLA','MARSHMALLOW','GINGERBREAD','APPLESAUCE','PEANUTBUTTER','OATMEAL','PORRIDGE','CORNFLAKES','SCRAMBLEDEGGS',
      'BREAKFAST','LEMONADE','ORANGEJUICE','MILKSHAKE','ICECREAM','LOLLIPOP','CHEESEBURGER','CHICKENSOUP','TOMATOSOUP',
      'FRENCHFRIES','SAUERKRAUT','BRATWURST','PARSLEY','GARLIC','OREGANO','MUSTARD','KETCHUP','VINEGAR','CHESTNUT','WALNUT',
      'HAZELNUT','ALMOND','COCONUT','PISTACHIO','MARZIPAN'],
    berufe: ['FIREFIGHTER','POLICEOFFICER','FLIGHTATTENDANT','BUSDRIVER','TAXIDRIVER','POSTMAN','LIBRARIAN','ACCOUNTANT','JOURNALIST',
      'TRANSLATOR','INTERPRETER','PROGRAMMER','SOFTWAREENGINEER','SHOPKEEPER','HAIRSTYLIST','BEEKEEPER','BLACKSMITH','GOLDSMITH',
      'POTTER','SCULPTOR','PSYCHOLOGIST','PHYSICIAN','PARAMEDIC','VETERINARIAN','THERAPIST','PRINCIPAL','RESEARCHER','ASTRONAUT',
      'ASTRONOMER','BIOLOGIST','CHEMIST','PHYSICIST','MATHEMATICIAN','ARCHAEOLOGIST','GEOLOGIST','LIFEGUARD','BARTENDER','WAITRESS',
      'CAPTAIN','SECRETARY','MANAGER','DIRECTOR','PUBLISHER','NOVELIST','POLITICIAN','AMBASSADOR','CONDUCTOR','VIOLINIST','PIANIST',
      'DRUMMER','GUITARIST','CARTOONIST','DESIGNER'],
    sport: ['ATHLETICS','WEIGHTLIFTING','POLEVAULT','HIGHJUMP','LONGJUMP','JAVELIN','DISCUS','SHOTPUT','HURDLES','RELAYRACE',
      'DECATHLON','TRIATHLON','PENTATHLON','SNOWBOARDING','SKATEBOARD','ICESKATING','FIGURESKATING','CROSSCOUNTRYSKIING','BIATHLON',
      'BOBSLED','CURLING','WATERPOLO','KAYAKING','CANOEING','WINDSURFING','PARAGLIDING','CHAMPIONSHIP','CHAMPION','GOLDMEDAL',
      'WORLDRECORD','OLYMPICS','GOALKEEPER','STRIKER','DEFENDER','MIDFIELDER','PENALTY','FREEKICK','OFFSIDE','TOUCHDOWN','HOMERUN',
      'SLAMDUNK','TEAMMATE','SPORTSMANSHIP','TRAININGCAMP','LOCKERROOM','STOPWATCH','FINISHLINE','RACETRACK','SPRINTER','PINGPONG',
      'BOWLING','SQUASH','LACROSSE'],
  };
  const VOCAB = window.WS_VOCAB || { de: {}, en: {} };
  for (const [T, X, V] of [[THEMES_DE, EXTRA_DE, VOCAB.de], [THEMES_EN, EXTRA_EN, VOCAB.en]]) {
    for (const k of Object.keys(X)) T[k] = [...new Set([...T[k], ...X[k], ...(V[k] || [])])];
    // zusätzliche Themen, die nur in vocab.js stehen
    for (const k of Object.keys(V)) if (!T[k]) T[k] = [...new Set(V[k])];
    // Gemischt: Wörter aus allen Themen
    T.gemischt = [...new Set(Object.values(T).flat())];
  }

  const THEMES = { de: THEMES_DE, en: THEMES_EN };

  // Buchstabenhäufigkeit im Deutschen (grob, in %)
  const FREQ = {
    E: 17.4, N: 9.8, I: 7.6, S: 7.3, R: 7.0, A: 6.5, T: 6.2, D: 5.1, H: 4.8, U: 4.4, L: 3.4, C: 3.1, G: 3.0,
    M: 2.5, O: 2.5, B: 1.9, W: 1.9, F: 1.7, K: 1.2, Z: 1.1, P: 0.8, V: 0.7, J: 0.3, Y: 0.1, X: 0.1, Q: 0.1,
  };

  // Buchstabenhäufigkeit im Englischen (grob, in %)
  const FREQ_EN = {
    E: 12.7, T: 9.1, A: 8.2, O: 7.5, I: 7.0, N: 6.7, S: 6.3, H: 6.1, R: 6.0, D: 4.3, L: 4.0, C: 2.8, U: 2.8,
    M: 2.4, W: 2.4, F: 2.2, G: 2.0, Y: 2.0, P: 1.9, B: 1.5, V: 1.0, K: 0.8, J: 0.2, X: 0.2, Q: 0.1, Z: 0.1,
  };

  // ── Helfer ────────────────────────────────────────────────────────────────
  function shuffled(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function normalize(w) {
    return String(w).toUpperCase().replace(/[^A-ZÄÖÜ]/g, '');
  }

  // Eigene Wörter: getrennt durch Zeilenumbruch, Komma, Semikolon oder Leerzeichen
  function parseCustom(text) {
    const seen = new Set();
    const out = [];
    String(text || '').split(/[\s,;]+/).forEach(raw => {
      const w = normalize(raw);
      if (w.length >= 2 && !seen.has(w)) { seen.add(w); out.push(w); }
    });
    return out;
  }

  const reversed = s => [...s].reverse().join('');
  function contained(a, b) {
    return a.includes(b) || a.includes(reversed(b)) || b.includes(a) || b.includes(reversed(a));
  }

  // ── Wortauswahl ───────────────────────────────────────────────────────────
  function pickWords(pool, cfg, avoid) {
    let cand = pool.filter(w => w.length >= cfg.len[0] && w.length <= Math.min(cfg.len[1], cfg.size));
    if (cand.length < cfg.words) cand = pool.filter(w => w.length >= 3 && w.length <= cfg.size);
    cand = shuffled(cand);
    cand.sort((a, b) => (avoid.has(a) ? 1 : 0) - (avoid.has(b) ? 1 : 0)); // unbenutzte zuerst
    const out = [];
    for (const w of cand) {
      if (out.length >= cfg.words) break;
      if (out.some(o => contained(o, w))) continue; // keine Wörter, die in anderen stecken
      out.push(w);
    }
    return out;
  }

  // ── Platzierung ───────────────────────────────────────────────────────────
  function tryPlace(words, size, dirKeys, preferOverlap) {
    const grid = Array.from({ length: size }, () => Array(size).fill(''));
    const placed = [];
    const failed = [];

    for (const w of [...words].sort((a, b) => b.length - a.length)) {
      const cands = [];
      let best = -1;
      for (const dk of dirKeys) {
        const [dr, dc] = DIRS[dk];
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
            if (er < 0 || er >= size || ec < 0 || ec >= size) continue;
            let ok = true, ov = 0;
            for (let i = 0; i < w.length; i++) {
              const ch = grid[r + dr * i][c + dc * i];
              if (ch === '') continue;
              if (ch === w[i]) ov++; else { ok = false; break; }
            }
            if (!ok || ov === w.length) continue;
            cands.push({ r, c, dk, ov });
            if (ov > best) best = ov;
          }
        }
      }
      if (!cands.length) { failed.push(w); continue; }

      let pool = cands;
      if (preferOverlap && best > 0 && Math.random() < 0.6) pool = cands.filter(x => x.ov === best);
      const p = pool[Math.floor(Math.random() * pool.length)];
      const [dr, dc] = DIRS[p.dk];
      for (let i = 0; i < w.length; i++) grid[p.r + dr * i][p.c + dc * i] = w[i];
      placed.push({ word: w, row: p.r, col: p.c, dir: p.dk, dr, dc });
    }
    return { grid, placed, failed };
  }

  function placeAll(words, size, cfg, grow) {
    for (;;) {
      let best = null;
      for (let a = 0; a < 12; a++) {
        const res = tryPlace(words, size, cfg.dirs, cfg.overlap);
        if (!best || res.failed.length < best.failed.length) best = res;
        if (!best.failed.length) break;
      }
      if (!best.failed.length || !grow || size >= MAX_SIZE) return { ...best, size };
      size++;
    }
  }

  // ── Füllbuchstaben ────────────────────────────────────────────────────────
  function makeSampler(placedWords, fillRatio, lang) {
    const weights = Object.assign({}, lang === 'en' ? FREQ_EN : FREQ);
    const joined = placedWords.join('');
    ['Ä', 'Ö', 'Ü'].forEach(u => { if (joined.includes(u)) weights[u] = 0.5; });
    const letters = Object.keys(weights);
    const total = letters.reduce((s, l) => s + weights[l], 0);
    const wordLetters = joined.split('');
    return () => {
      if (fillRatio > 0 && Math.random() < fillRatio) return wordLetters[Math.floor(Math.random() * wordLetters.length)];
      let x = Math.random() * total;
      for (const l of letters) { x -= weights[l]; if (x <= 0) return l; }
      return 'E';
    };
  }

  // Wie oft kommt ein Wort im Gitter vor? (zählt jede Fundstelle einmal)
  function countOccurrences(g, w, dirKeys) {
    const n = g.length;
    const seen = new Set();
    for (const dk of dirKeys) {
      const [dr, dc] = DIRS[dk];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
          if (er < 0 || er >= n || ec < 0 || ec >= n) continue;
          let ok = true;
          for (let i = 0; i < w.length; i++) {
            if (g[r + dr * i][c + dc * i] !== w[i]) { ok = false; break; }
          }
          if (!ok) continue;
          const a = r * n + c, b = er * n + ec;
          seen.add(a < b ? `${a}|${b}` : `${b}|${a}`);
        }
      }
    }
    return seen.size;
  }

  function fillGrid(base, words, cfg, lang) {
    const n = base.length;
    const sample = makeSampler(words, cfg.fill, lang);
    let best = null, bestExtra = Infinity;
    for (let attempt = 0; attempt < 40; attempt++) {
      const g = base.map(row => [...row]);
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (g[r][c] === '') g[r][c] = sample();
      let extra = 0;
      for (const w of words) extra += Math.max(0, countOccurrences(g, w, cfg.dirs) - 1);
      if (extra === 0) return g;
      if (extra < bestExtra) { bestExtra = extra; best = g; }
    }
    return best;
  }

  // ── Öffentliche API ───────────────────────────────────────────────────────
  function generate(opts) {
    const cfg = LEVELS[opts.difficulty] || LEVELS.easy;
    const lang = opts.lang === 'en' ? 'en' : 'de';
    const themeId = THEMES[lang][opts.theme] ? opts.theme : (opts.theme === 'custom' ? 'custom' : 'tiere');
    const isCustom = themeId === 'custom';
    let words, size = cfg.size;
    const skipped = [];

    if (isCustom) {
      const all = parseCustom(opts.customWords);
      words = all.filter(w => w.length <= MAX_SIZE);
      all.filter(w => w.length > MAX_SIZE).forEach(w => skipped.push(w));
      if (words.length > MAX_WORDS) { words.slice(MAX_WORDS).forEach(w => skipped.push(w)); words = words.slice(0, MAX_WORDS); }
      size = Math.max(cfg.size, words.reduce((m, w) => Math.max(m, w.length), 0));
    } else {
      words = pickWords(THEMES[lang][themeId], cfg, opts.avoid || new Set());
    }
    if (!words.length) return null;

    let res = placeAll(words, size, cfg, isCustom);
    // Vorgegebene Themen: bei nicht platzierten Wörtern neu würfeln, bis alle im Gitter sind
    for (let retry = 0; !isCustom && res.failed.length && retry < 8; retry++) {
      const w2 = pickWords(THEMES[lang][themeId], cfg, opts.avoid || new Set());
      const r2 = placeAll(w2, size, cfg, false);
      if (r2.failed.length < res.failed.length) { res = r2; words = w2; }
    }
    res.failed.forEach(w => skipped.push(w));
    const placedWords = res.placed.map(p => p.word);
    const grid = fillGrid(res.grid, placedWords, cfg, lang);

    return {
      grid,
      size: res.size,
      placed: res.placed,
      words: [...placedWords].sort((a, b) => a.localeCompare(b, lang)),
      skipped,
      dirs: cfg.dirs,
      difficulty: opts.difficulty,
      themeId,
      lang,
    };
  }

  // Eckdaten einer Stufe (Text baut die Oberfläche in der gewählten Sprache)
  function info(difficulty) {
    const cfg = LEVELS[difficulty] || LEVELS.easy;
    return { size: cfg.size, words: cfg.words, dirCount: cfg.dirs.length };
  }

  window.WordSearchEngine = {
    generate,
    info,
    parseCustom,
    themes: Object.keys(THEMES_DE),
  };
})();
