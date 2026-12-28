import { NADIR_PATH, ZONE_PATH, SCP_PACK_PATH, QLIFE_PATH, QLIFE_TITLE, same, type Article, type ArticleFigure } from './qlinkArticle'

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
    en: 'An example from one of the maps: a recorded Fast Run on Station NADIR (cleaning round, seed 7, 120 simulated seconds, a danger injected after 15 s). A plot of recorded positions, not an engine render.',
    de: 'Ein Beispiel von einer der Karten: ein aufgezeichneter Fast Run auf Station NADIR (Reinigungsrunde, Startwert 7, 120 simulierte Sekunden, nach 15 s eine eingespielte Gefahr). Eine Darstellung aufgezeichneter Positionen, kein Engine-Render.',
  },
}

const zoneLife: ArticleFigure = {
  src: '/qlink/zone/life-all.webp',
  width: 1600,
  height: 840,
  date: '2026-12-20',
  zoom: true,
  alt: {
    en: 'The 2D map of the Exclusion Zone with camps, posts, events and faction ground after about three simulated days.',
    de: 'Die 2D-Karte der Sperrzone mit Lagern, Posten, Ereignissen und Fraktionsgebieten nach etwa drei simulierten Tagen.',
  },
  caption: {
    en: 'QLife in the Exclusion Zone, about three simulated days in. The 2D map view, not an engine render.',
    de: 'QLife in der Sperrzone nach etwa drei simulierten Tagen. Die 2D-Kartenansicht, kein Engine-Render.',
  },
}

const row = (...cells: [string, string][]) => cells.map(([en, de]) => ({ en, de }))

export const qlifeArticle: Article = {
  path: QLIFE_PATH,
  title: QLIFE_TITLE,
  description: {
    en: 'QLife is the modular life simulation of QLink, used in all its worlds, the Exclusion Zone included: daily routines, knowledge of danger and survival. The goal is for it to simulate the life of the whole open world in the background.',
    de: 'QLife ist die modulare Lebenssimulation von QLink, genutzt in all seinen Welten, auch in der Sperrzone: Tagesabläufe, Wissen über Gefahren und Überleben. Das Ziel: Sie simuliert im Hintergrund das Leben der gesamten offenen Welt.',
  },
  hero: zoneLife,
  facts: [
    [same('Status'), { en: 'Tested in simulation, not yet played live', de: 'In der Simulation getestet, noch nicht live gespielt' }],
    [{ en: 'Written in', de: 'Geschrieben in' }, same('Rust')],
    [{ en: 'Runs on', de: 'Läuft auf' }, { en: 'All worlds, built from modules', de: 'Allen Welten, aus Modulen aufgebaut' }],
    [{ en: 'Goal', de: 'Ziel' }, { en: 'Life of the whole open world (planned)', de: 'Leben der ganzen offenen Welt (geplant)' }],
    [{ en: 'Roles on room maps', de: 'Rollen auf Raumkarten' }, same('8')],
    [{ en: 'Jobs', de: 'Aufgaben' }, same('19')],
    [{ en: 'Rules checked', de: 'Geprüfte Regeln' }, same('9')],
  ],
  sections: [
    {
      id: 'idea',
      title: { en: 'The idea', de: 'Die Idee' },
      paragraphs: [
        {
          en: 'One life simulation for everything instead of a separate script per scene or map. It does not belong to any particular level: a map only says what its rooms and ground are for, and who lives there.',
          de: 'Eine Lebenssimulation für alles statt eines eigenen Skripts je Szene oder Karte. Sie gehört zu keinem bestimmten Level: Eine Karte sagt nur, wofür ihre Räume und ihr Gelände da sind und wer dort lebt.',
        },
        {
          en: 'People have jobs that follow from what a room is for, so a new or moved room takes part by itself. They get hungry and tired and want company. They learn about danger from what they see and hear, tell others, and decide by role and nerve what to do.',
          de: 'Aufgaben ergeben sich aus dem Zweck eines Raums, ein neuer oder verschobener Raum macht also von selbst mit. Die Menschen werden hungrig und müde und suchen Gesellschaft. Von Gefahr erfahren sie durch das, was sie sehen und hören, sagen es weiter und entscheiden je nach Rolle und Nerven, was sie tun.',
        },
      ],
    },
    {
      id: 'zone',
      title: { en: 'In the Exclusion Zone', de: 'In der Sperrzone' },
      paragraphs: [
        {
          en: 'The same system carries a whole landscape of 40 by 40 kilometres. In the zone, people, animals and mutants travel, search buildings, trade, fight, get hurt, die or leave; factions hold ground and take it from each other, and civilians live in the ring outside the fences. Modules add what a world needs, such as factions, trade, fights, trains or anomalies.',
          de: 'Dasselbe System trägt eine ganze Landschaft von 40 mal 40 Kilometern. In der Zone sind Menschen, Tiere und Mutanten unterwegs, durchsuchen Häuser, handeln, kämpfen, werden verletzt, sterben oder gehen; Fraktionen halten Gebiete und nehmen sie einander ab, und im Ring außerhalb der Zäune leben Zivilisten. Module ergänzen, was eine Welt braucht, etwa Fraktionen, Handel, Kämpfe, Züge oder Anomalien.',
        },
        {
          en: 'The zone’s life runs today mostly as a rule simulation on the 2D map. It covers police, gangs, families, convoys, shortages and help for the wounded. A first, optional step gives people near the player a body.',
          de: 'Das Leben der Zone läuft heute überwiegend als Regelsimulation auf der 2D-Karte. Dazu gehören Polizei, Banden, Familien, Konvois, Mangel und Hilfe für Verwundete. Ein erster, optionaler Schritt gibt Menschen in der Nähe des Spielers einen Körper.',
        },
      ],
      links: [{ label: { en: 'The map: Exclusion Zone', de: 'Die Karte: Sperrzone' }, href: ZONE_PATH }],
    },
    {
      id: 'goal',
      title: { en: 'The goal: the whole open world', de: 'Das Ziel: die ganze offene Welt' },
      paragraphs: [
        {
          en: 'QLink is being built towards one large, connected world that can be played online. QLife is meant to run in the background of that whole world and simulate everything that lives in it, not only what a player happens to be looking at. People should keep their lives while nobody is near, and what happens to them should have consequences.',
          de: 'QLink wird auf eine große, zusammenhängende Welt hin gebaut, die online spielbar ist. QLife soll im Hintergrund dieser ganzen Welt laufen und alles simulieren, was darin lebt, nicht nur das, was ein Spieler gerade sieht. Menschen sollen ihr Leben weiterführen, wenn niemand in der Nähe ist, und was ihnen passiert, soll Folgen haben.',
        },
        {
          en: 'This is the direction, not the current state: today the maps are separate and a round starts fresh. One piece of the foundation exists. A person is simulated either abstractly, moved along the ways of the map without a body, or embodied, with a body in the world. Needs, jobs, knowledge and decisions are the same for both.',
          de: 'Das ist die Richtung, nicht der heutige Stand: Heute sind die Karten getrennt, und jede Runde beginnt neu. Ein Stück Fundament gibt es schon. Eine Person wird entweder abstrakt simuliert, ohne Körper entlang der Wege der Karte bewegt, oder verkörpert, mit einem Körper in der Welt. Bedürfnisse, Aufgaben, Wissen und Entscheidungen sind für beide gleich.',
        },
      ],
      table: {
        caption: { en: 'Steps on the way, all still open', de: 'Schritte auf dem Weg, alle noch offen' },
        columns: row(['Step', 'Schritt'], ['What it should do', 'Was er leisten soll']),
        rows: [
          row(['Continuity', 'Durchgängigkeit'], ['The same person, with health and knowledge, moves between body and abstract simulation and back', 'Dieselbe Person wechselt samt Gesundheit und Wissen zwischen Körper und abstrakter Simulation und zurück']),
          row(['Changing ways', 'Veränderte Wege'], ['A closed passage changes the route, for people with and without a body', 'Ein gesperrter Durchgang ändert den Weg, für Menschen mit und ohne Körper']),
          row(['Consequences', 'Folgen'], ['Deliveries, shortages and incidents change what people do; news reaches only those who saw or heard it', 'Lieferungen, Mangel und Zwischenfälle ändern, was Menschen tun; Nachrichten erreichen nur, wer sie gesehen oder gehört hat']),
          row(['Persistence', 'Dauerhaftigkeit'], ['People and what happened to them survive saving, restarting and travel between regions', 'Menschen und ihre Erlebnisse überstehen Speichern, Neustart und Wege zwischen Regionen']),
          row(['Scale', 'Größe'], ['Many people across a large world at a cost the computer can carry, without giving up graphics', 'Viele Menschen in einer großen Welt mit tragbarem Rechenaufwand, ohne Abstriche bei der Grafik']),
        ],
      },
    },
    {
      id: 'life',
      title: { en: 'Everyday life', de: 'Alltag' },
      paragraphs: [
        {
          en: 'Each role has a daily schedule. Hunger, fatigue and the wish for company rise with the hours and decide what happens in free time. A job takes a while, from a minute on patrol to a whole night of sleep.',
          de: 'Jede Rolle hat einen Tagesplan. Hunger, Müdigkeit und der Wunsch nach Gesellschaft wachsen mit den Stunden und entscheiden, was in der freien Zeit geschieht. Eine Aufgabe dauert ihre Zeit, von einer Minute auf Streife bis zu einer ganzen Nacht Schlaf.',
        },
      ],
      table: {
        caption: { en: 'The roles and their day', de: 'Die Rollen und ihr Tag' },
        columns: row(['Role', 'Rolle'], ['Ordinary day', 'Gewöhnlicher Tag'], ['When there is danger', 'Bei Gefahr']),
        rows: [
          row(['Scientist', 'Forscher'], ['Bench work, tests, observation, paperwork', 'Laborarbeit, Tests, Beobachtung, Papierkram'], ['Flees, raises the alarm, warns others', 'Flieht, schlägt Alarm, warnt andere']),
          row(['Class D (NADIR only)', 'Class D (nur NADIR)'], ['Cleaning and tests under guard, locked up at night', 'Reinigen und Tests unter Bewachung, nachts eingesperrt'], ['Flees, hides, tries to escape', 'Flieht, versteckt sich, versucht zu entkommen']),
          row(['Soldier', 'Soldat'], ['Guard posts and patrol rounds in pairs', 'Wachposten und Streifen zu zweit'], ['Armed: holds the danger in, raises the alarm, rescues', 'Bewaffnet: dämmt die Gefahr ein, schlägt Alarm, rettet']),
          row(['Technician', 'Techniker'], ['Maintenance and cleaning', 'Wartung und Reinigung'], ['Flees, warns, raises the alarm', 'Flieht, warnt, schlägt Alarm']),
          row(['Medic', 'Sanitäter'], ['Treating patients, paperwork', 'Patienten behandeln, Papierkram'], ['Rescues the fallen first', 'Rettet zuerst die Gefallenen']),
          row(['Worker', 'Arbeiter'], ['Works outdoors', 'Arbeitet draußen'], ['Flees, warns, raises the alarm', 'Flieht, warnt, schlägt Alarm']),
          row(['Civilian', 'Zivilist'], ['Walks, stands about, takes it easy', 'Spaziert, steht herum, lässt es ruhig angehen'], ['Flees, hides', 'Flieht, versteckt sich']),
          row(['Resident', 'Bewohner'], ['Keeps the day their own world already gives them', 'Behält den Tag, den die eigene Welt schon vorgibt'], ['Flees, hides', 'Flieht, versteckt sich']),
        ],
      },
    },
    {
      id: 'danger',
      title: { en: 'Danger and survival', de: 'Gefahr und Überleben' },
      paragraphs: [
        {
          en: 'Nobody knows everything. News of a danger travels by sight, noise through the next door, word of mouth, radio and, once somebody raises the alarm, the public address. A player can raise the alarm too, which has not been tried in live play yet. Creatures on the move and gunfire from outsiders count as danger.',
          de: 'Niemand weiß alles. Die Nachricht von einer Gefahr verbreitet sich durch Sehen, Lärm durch die nächste Tür, Weitersagen, Funk und, sobald jemand Alarm auslöst, Durchsagen. Auch ein Spieler kann Alarm auslösen, das wurde live noch nicht ausprobiert. Als Gefahr zählen umherziehende Wesen und Schüsse von Fremden.',
        },
        {
          en: 'A rescuer picks up a fallen person and carries them to the infirmary. If a heart stops, someone nearby starts chest compressions. Armed people take up a rifle before holding a danger in. After a quiet minute the alarm ends and cleaners take up the rooms where something happened.',
          de: 'Ein Retter hebt eine gefallene Person auf und trägt sie auf die Krankenstation. Bleibt ein Herz stehen, beginnt jemand in der Nähe mit der Herzdruckmassage. Bewaffnete greifen zum Gewehr, bevor sie eine Gefahr eindämmen. Nach einer ruhigen Minute endet der Alarm, und Reinigungskräfte nehmen sich die betroffenen Räume vor.',
        },
      ],
      links: [{ label: { en: 'Creatures from the SCP pack', de: 'Wesen aus dem SCP-Pack' }, href: SCP_PACK_PATH }],
    },
    {
      id: 'maps',
      title: { en: 'Where it runs today', de: 'Wo es heute läuft' },
      paragraphs: [
        {
          en: 'A map either brings its own population or only hands over the residents it already has. A map QLife knows nothing about gets a few civilians once its open ground has been measured. That survey covers 30 m around the start and does not know the rooms inside buildings yet.',
          de: 'Eine Karte bringt entweder ihre eigene Bevölkerung mit oder übergibt nur die Bewohner, die sie schon hat. Eine Karte, über die QLife nichts weiß, bekommt ein paar Zivilisten, sobald ihr offenes Gelände vermessen ist. Diese Vermessung reicht 30 m um den Start und kennt noch keine Räume in Gebäuden.',
        },
      ],
      table: {
        caption: { en: 'People per map', de: 'Menschen je Karte' },
        columns: row(['Map', 'Karte'], ['Who lives there', 'Wer dort lebt']),
        rows: [
          row(['Exclusion Zone (2D map)', 'Sperrzone (2D-Karte)'], ['Factions, settlers, civilians, animals and mutants: several hundred alive at once', 'Fraktionen, Siedler, Zivilisten, Tiere und Mutanten: mehrere Hundert gleichzeitig']),
          row(['Station NADIR (underground lab)', 'Station NADIR (unterirdisches Labor)'], ['43: 14 scientists, 12 Class D, 10 soldiers, 5 technicians, 2 medics', '43: 14 Forscher, 12 Class D, 10 Soldaten, 5 Techniker, 2 Sanitäter']),
          row(['Airfield', 'Flugplatz'], ['6 workers, 4 soldiers', '6 Arbeiter, 4 Soldaten']),
          row(['Biomes', 'Biomes'], ['4 workers, 2 civilians', '4 Arbeiter, 2 Zivilisten']),
          row(['Island', 'Insel'], ['5 civilians', '5 Zivilisten']),
          row(['Race track', 'Rennstrecke'], ['4 workers', '4 Arbeiter']),
          row(['Observatory, studio', 'Observatorium, Studio'], ['4 and 3 civilians', '4 und 3 Zivilisten']),
          row(['Market and village', 'Markt und Dorf'], ['Residents keep their own day; QLife takes over while there is something to fear', 'Die Bewohner behalten ihren Tag; QLife übernimmt, solange es etwas zu fürchten gibt']),
          row(['New maps', 'Neue Karten'], ['4 civilians', '4 Zivilisten']),
        ],
      },
    },
    {
      id: 'example',
      title: { en: 'One example: a round on Station NADIR', de: 'Ein Beispiel: eine Runde auf Station NADIR' },
      paragraphs: [
        {
          en: 'Station NADIR is the first map with a large population, and so where most of the testing happens. It is one user of QLife, not its home. A round there starts in one of five situations. Open maps have an ordinary day and an evening.',
          de: 'Station NADIR ist die erste Karte mit großer Bevölkerung und deshalb der Ort, an dem am meisten getestet wird. Sie ist ein Nutzer von QLife, nicht seine Heimat. Eine Runde beginnt dort in einer von fünf Situationen. Offene Karten haben einen gewöhnlichen Tag und einen Abend.',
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
      figure: trails,
      links: [{ label: { en: 'The map: Station NADIR', de: 'Die Karte: Station NADIR' }, href: NADIR_PATH }],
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
        { en: 'Three of those runs had one person stuck each. A repeat still found three; the causes were found and addressed, which a new batch has not confirmed yet.', de: 'In drei dieser Läufe hing je eine Person fest. Eine Wiederholung fand noch immer drei; die Ursachen sind gefunden und angegangen, eine neue Serie hat das noch nicht bestätigt.' },
        { en: 'The same seed in two separate processes gave 400 identical frames and identical events.', de: 'Derselbe Startwert ergab in zwei getrennten Prozessen 400 identische Bilder und identische Ereignisse.' },
        { en: 'Planning everyone’s way was brought from 5.75 to 1.46 ms per simulation step, with identical results.', de: 'Die Wegplanung aller Personen sank von 5,75 auf 1,46 ms je Simulationsschritt, bei identischem Ergebnis.' },
        { en: 'Rescue and getting up have not been put to the test in a recorded run yet.', de: 'Rettung und Aufstehen wurden in einem aufgezeichneten Lauf noch nicht auf die Probe gestellt.' },
      ],
    },
    {
      id: 'open',
      title: { en: 'Still open', de: 'Noch offen' },
      list: [
        { en: 'Live play, a rendered review and QLife’s total frame cost on busy maps.', de: 'Live spielen, im gerenderten Bild prüfen und den gesamten Zeitbedarf von QLife auf vollen Karten messen.' },
        { en: 'No conversations yet, and how people look at their work has not been reviewed.', de: 'Noch keine Gespräche, und wie Menschen bei der Arbeit aussehen, ist noch nicht geprüft.' },
        { en: 'Rooms inside buildings on measured maps, and places to take the injured there.', de: 'Räume in Gebäuden auf vermessenen Karten und dort ein Ort für Verletzte.' },
        { en: 'Moving village residents’ everyday life into QLife.', de: 'Den Alltag der Dorfbewohner in QLife überführen.' },
        { en: 'The open world itself and the steps towards it listed above.', de: 'Die offene Welt selbst und die oben genannten Schritte dorthin.' },
      ],
    },
  ],
}
