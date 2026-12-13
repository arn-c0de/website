import { NADIR_PATH, SCP_PACK_PATH, QLIFE_PATH, QLIFE_TITLE, same, type Article, type ArticleFigure } from './qlinkArticle'

const trails: ArticleFigure = {
  src: '/qlink/qlife/trails-b2.svg',
  width: 760,
  height: 499,
  date: '2026-12-12',
  zoom: true,
  alt: {
    en: 'Top-down plot of part of level B2: coloured paths of scientists, Class D subjects and soldiers moving through the corridors, with an injected danger in the laboratory.',
    de: 'Draufsicht auf einen Teil der Ebene B2: farbige Wege von Forschern, Class-D-Probanden und Soldaten durch die Flure, mit einer eingespielten Gefahr im Labor.',
  },
  caption: {
    en: 'Plotted from one recorded Fast Run on Station NADIR (cleaning round, seed 7, 120 simulated seconds, a danger injected after 15 s). A plot of recorded positions, not an engine render.',
    de: 'Aus einem aufgezeichneten Fast Run auf Station NADIR gezeichnet (Reinigungsrunde, Startwert 7, 120 simulierte Sekunden, nach 15 s eine eingespielte Gefahr). Eine Darstellung aufgezeichneter Positionen, kein Engine-Render.',
  },
}

const row = (...cells: [string, string][]) => cells.map(([en, de]) => ({ en, de }))

export const qlifeArticle: Article = {
  path: QLIFE_PATH,
  title: QLIFE_TITLE,
  description: {
    en: 'QLife is the life simulation of QLink: daily routines, knowledge of danger and survival for the people of any map, plus a headless fast run that checks their behaviour.',
    de: 'QLife ist die Lebenssimulation von QLink: Tagesabläufe, Wissen über Gefahren und Überleben für die Menschen jeder Karte, dazu ein schneller Lauf ohne Grafik, der ihr Verhalten prüft.',
  },
  hero: trails,
  facts: [
    [same('Status'), { en: 'Tested in simulation, not yet played live', de: 'In der Simulation getestet, noch nicht live gespielt' }],
    [{ en: 'Written in', de: 'Geschrieben in' }, same('Rust')],
    [{ en: 'First big map', de: 'Erste große Karte' }, same('Station NADIR')],
    [{ en: 'Fast run', de: 'Schnelllauf' }, { en: '2.4 to 3.25 times real time', de: '2,4- bis 3,25-fache Echtzeit' }],
    [{ en: 'People on NADIR', de: 'Personen auf NADIR' }, same('43')],
    [{ en: 'Rules checked', de: 'Geprüfte Regeln' }, same('9')],
  ],
  sections: [
    {
      id: 'idea',
      title: { en: 'The idea', de: 'Die Idee' },
      paragraphs: [
        {
          en: 'One life simulation for every map instead of a separate script per scene. People have jobs that follow from what a room is for, so a new or moved room takes part by itself. They learn about danger from what they see and hear, tell others, and decide by role and nerve what to do.',
          de: 'Eine Lebenssimulation für alle Karten statt eines eigenen Skripts je Szene. Aufgaben ergeben sich aus dem Zweck eines Raums, ein neuer oder verschobener Raum macht also von selbst mit. Die Menschen erfahren von Gefahr durch das, was sie sehen und hören, sagen es weiter und entscheiden je nach Rolle und Nerven, was sie tun.',
        },
      ],
    },
    {
      id: 'parts',
      title: { en: 'How it is built', de: 'Aufbau' },
      table: {
        caption: { en: 'Parts of QLife', de: 'Teile von QLife' },
        columns: row(['Part', 'Teil'], ['What it holds', 'Inhalt']),
        rows: [
          row(['Map', 'Karte'], ['Rooms with a use, joined by doors, passages, stairs and lifts', 'Räume mit einem Zweck, verbunden durch Türen, Durchgänge, Treppen und Aufzüge']),
          row(['Survey', 'Vermessung'], ['A map measured from any world’s ground and walls', 'Eine aus Boden und Wänden jeder Welt vermessene Karte']),
          row(['Data', 'Daten'], ['Jobs, roles, population per map and start scenarios, reloaded live', 'Aufgaben, Rollen, Bevölkerung je Karte und Startszenarien, live nachgeladen']),
          row(['Life', 'Leben'], ['Needs, jobs, knowledge and decisions with seeded randomness', 'Bedürfnisse, Aufgaben, Wissen und Entscheidungen mit festem Zufallsstartwert']),
          row(['Simulation', 'Simulation'], ['Bodies, walking, doors and card readers, injuries and dangers', 'Körper, Gehen, Türen und Kartenleser, Verletzungen und Gefahren']),
        ],
      },
    },
    {
      id: 'people',
      title: { en: 'Roles', de: 'Rollen' },
      paragraphs: [
        {
          en: 'Station NADIR gets 43 people across its 295 rooms. Airfield, biomes, island, race track, observatory and studio get a few workers, guards or civilians. Market and village residents keep their own day, and QLife takes over only while there is something to fear.',
          de: 'Station NADIR bekommt 43 Personen in seinen 295 Räumen. Flugplatz, Biomes, Insel, Rennstrecke, Observatorium und Studio bekommen ein paar Arbeiter, Wachen oder Zivilisten. Markt- und Dorfbewohner behalten ihren Tag, QLife übernimmt nur, solange es etwas zu fürchten gibt.',
        },
      ],
      table: {
        caption: { en: 'How each role reacts', de: 'So reagiert jede Rolle' },
        columns: row(['Role', 'Rolle'], ['When there is danger', 'Bei Gefahr']),
        rows: [
          row(['Scientist', 'Forscher'], ['Flees, raises the alarm, warns others', 'Flieht, schlägt Alarm, warnt andere']),
          row(['Class D', 'Class D'], ['Flees, hides, tries to escape', 'Flieht, versteckt sich, versucht zu entkommen']),
          row(['Soldier', 'Soldat'], ['Armed: holds the danger in, raises the alarm, rescues', 'Bewaffnet: dämmt die Gefahr ein, schlägt Alarm, rettet']),
          row(['Technician', 'Techniker'], ['Flees, warns, raises the alarm', 'Flieht, warnt, schlägt Alarm']),
          row(['Medic', 'Sanitäter'], ['Rescues the fallen first', 'Rettet zuerst die Gefallenen']),
        ],
      },
    },
    {
      id: 'round',
      title: { en: 'A round', de: 'Eine Runde' },
      paragraphs: [
        {
          en: 'News of a danger travels by sight, noise through the next door, word of mouth, radio and, once somebody raises the alarm, the public address. After a quiet minute the alarm ends and cleaners take up the rooms where something happened. A rescuer picks up a fallen person and carries them to the infirmary.',
          de: 'Die Nachricht von einer Gefahr verbreitet sich durch Sehen, Lärm durch die nächste Tür, Weitersagen, Funk und, sobald jemand Alarm auslöst, Durchsagen. Nach einer ruhigen Minute endet der Alarm, und Reinigungskräfte nehmen sich die betroffenen Räume vor. Ein Retter hebt eine gefallene Person auf und trägt sie auf die Krankenstation.',
        },
      ],
      table: {
        caption: { en: 'Start scenarios on Station NADIR', de: 'Startszenarien auf Station NADIR' },
        columns: row(['Scenario', 'Szenario'], ['Time', 'Uhrzeit'], ['What is going on', 'Was los ist']),
        rows: [
          row(['Cleaning round', 'Reinigungsrunde'], ['06:30', '06:30'], ['Class D clean cells and labs under guard', 'Class D reinigen unter Bewachung Zellen und Labore']),
          row(['Morning shift', 'Frühschicht'], ['08:00', '08:00'], ['Day staff start, the night guard goes off', 'Die Tagschicht beginnt, die Nachtwache geht']),
          row(['Test series', 'Testreihe'], ['10:00', '10:00'], ['Tests with subjects, observers behind glass', 'Tests mit Probanden, Beobachter hinter Glas']),
          row(['Lunch', 'Mittag'], ['12:30', '12:30'], ['Canteen is full, posts are thin', 'Die Kantine ist voll, die Posten dünn']),
          row(['Night watch', 'Nachtwache'], ['02:00', '02:00'], ['Most sleep, the watch walks its round', 'Die meisten schlafen, die Wache geht ihre Runde']),
        ],
      },
      links: [
        { label: { en: 'The map: Station NADIR', de: 'Die Karte: Station NADIR' }, href: NADIR_PATH },
        { label: { en: 'Dangers from the SCP pack', de: 'Gefahren aus dem SCP-Pack' }, href: SCP_PACK_PATH },
      ],
    },
    {
      id: 'fast-run',
      title: { en: 'Fast Run: checking behaviour', de: 'Fast Run: Verhalten prüfen' },
      paragraphs: [
        {
          en: 'The Fast Run steps a world with the same update as the game, on a virtual clock and without drawing figures or scenery. It records every person, soldier and creature it sees, can be replayed on a 2D map, and checks fixed rules on the recording. A rule that was never put to the test counts as not tested, not as passed.',
          de: 'Der Fast Run rechnet eine Welt mit demselben Update wie das Spiel, mit virtueller Uhr und ohne Figuren oder Kulisse zu zeichnen. Er zeichnet jede Person, jeden Soldaten und jedes Wesen auf, lässt sich auf einer 2D-Karte abspielen und prüft feste Regeln an der Aufzeichnung. Eine Regel, die nie auf die Probe gestellt wurde, gilt als nicht getestet, nicht als bestanden.',
        },
      ],
      table: {
        caption: { en: 'Rules checked on a recording', de: 'Geprüfte Regeln einer Aufzeichnung' },
        columns: row(['Rule', 'Regel'], ['Broken when', 'Verletzt, wenn']),
        rows: [
          row(['In a wall', 'In der Wand'], ['A standing person is more than 12 cm inside a wall', 'Eine stehende Person mehr als 12 cm in einer Wand steckt']),
          row(['Below the floor', 'Unter dem Boden'], ['Feet are more than 0.5 m under the floor', 'Füße mehr als 0,5 m unter dem Boden sind']),
          row(['Jump', 'Sprung'], ['A body moves faster than 14 m/s between frames', 'Ein Körper sich zwischen Bildern schneller als 14 m/s bewegt']),
          row(['Stuck', 'Hängengeblieben'], ['A walker makes under 0.4 m in 10 s', 'Jemand in 10 s weniger als 0,4 m vorankommt']),
          row(['Fleeing the wrong way', 'Falsche Fluchtrichtung'], ['4 s into fleeing, more than 1 m closer to the danger', 'Nach 4 s Flucht mehr als 1 m näher an der Gefahr']),
          row(['Alarm', 'Alarm'], ['No alarm within 90 s of the first sighting', 'Kein Alarm 90 s nach der ersten Sichtung']),
          row(['Rescue', 'Rettung'], ['A casualty was not really carried', 'Ein Verletzter nicht wirklich getragen wurde']),
          row(['Getting up', 'Aufstehen'], ['Someone fit again is not standing 6 s later', 'Eine wieder einsatzfähige Person nach 6 s nicht steht']),
          row(['Returning fire', 'Feuern'], ['An armed being sees an enemy for 6 s without a shot', 'Ein Bewaffneter 6 s lang einen Feind sieht, ohne zu schießen']),
        ],
      },
      figure: trails,
    },
    {
      id: 'results',
      title: { en: 'First results', de: 'Erste Ergebnisse' },
      table: {
        caption: { en: 'Speed on Station NADIR, 13 December 2026', de: 'Geschwindigkeit auf Station NADIR, 13. Dezember 2026' },
        columns: row(['Run', 'Lauf'], ['Simulated time / real time', 'Simulationszeit / Echtzeit']),
        rows: [
          row(['One run, 60 host frames per second', 'Ein Lauf, 60 Host-Bilder pro Sekunde'], ['2.38×', '2,38×']),
          row(['One run, 30 host frames per second', 'Ein Lauf, 30 Host-Bilder pro Sekunde'], ['3.25×', '3,25×']),
          row(['Six runs at once, combined', 'Sechs Läufe gleichzeitig, zusammen'], ['about 7×', 'etwa 7×']),
        ],
        note: { en: 'Headless on an AMD Ryzen 7 250 with 16 threads.', de: 'Ohne Grafik auf einem AMD Ryzen 7 250 mit 16 Threads.' },
      },
      list: [
        { en: 'Eight seeds of 120 s with an injected danger: the alarm came 5.8 to 51.3 s after the first sighting (median 10.7 s), none of 26 flights ran towards the danger.', de: 'Acht Startwerte mit je 120 s und eingespielter Gefahr: Der Alarm kam 5,8 bis 51,3 s nach der ersten Sichtung (Median 10,7 s), keine der 26 Fluchten lief zur Gefahr hin.' },
        { en: 'Three of those runs had one person stuck each, around the stairs. A later fix reported no stuck walkers in a repeat of that check.', de: 'In drei dieser Läufe hing je eine Person fest, im Bereich der Treppen. Nach einer Korrektur meldete eine Wiederholung dieser Prüfung keine Hänger mehr.' },
        { en: 'The same seed in two separate processes gave 400 identical frames and identical events.', de: 'Derselbe Startwert ergab in zwei getrennten Prozessen 400 identische Bilder und identische Ereignisse.' },
        { en: 'Nobody fell in these runs, so rescue and getting up are not yet tested by them.', de: 'In diesen Läufen ist niemand gefallen, Rettung und Aufstehen sind damit noch nicht geprüft.' },
      ],
    },
    {
      id: 'open',
      title: { en: 'Still open', de: 'Noch offen' },
      list: [
        { en: 'Live play, a rendered review and QLife’s own frame cost on busy maps.', de: 'Live spielen, im gerenderten Bild prüfen und den eigenen Zeitbedarf von QLife auf vollen Karten messen.' },
        { en: 'No speech and no work motions yet: at a job a person stands.', de: 'Noch keine Sprache und keine Arbeitsbewegungen: Bei der Arbeit steht die Person.' },
        { en: 'Keeping one person’s record through travel between built and unbuilt parts of a map.', de: 'Eine Person mit ihrem Stand durch gebaute und ungebaute Teile einer Karte führen.' },
        { en: 'Moving village residents’ everyday life into QLife.', de: 'Den Alltag der Dorfbewohner in QLife überführen.' },
      ],
    },
  ],
}
