import { ZONE_PATH, ZONE_TITLE, QLIFE_PATH, NADIR_PATH, NADIR_TITLE, same, type Article, type ArticleFigure, type Text } from './qlinkArticle'

const DATE = '2026-12-20'

const pic = (file: string, width: number, height: number, alt: Text, caption: Text, zoom = true): ArticleFigure => ({
  src: `/qlink/zone/${file}.webp`,
  width,
  height,
  date: DATE,
  zoom,
  alt,
  caption,
})
const shot = (file: string, en: string, de: string) => pic(file, 1600, 900, { en, de }, { en, de })

/** The whole zone and its core as the engine's 2D map draws them, 4000 px wide on click. */
const bigMap = (file: string, caption: Text, alt: Text): ArticleFigure => ({
  src: `/qlink/zone/${file}.webp`,
  full: `/qlink/zone/${file}-full.webp`,
  width: 1200,
  height: 1200,
  date: '2026-12-28',
  alt,
  caption,
})

export const zoneMaps = {
  region: bigMap('zone-2d-region',
    { en: 'The whole zone, 40 × 40 km, on the 2D map. Open the picture for the large version with place names.', de: 'Die ganze Zone, 40 × 40 km, auf der 2D-Karte. Ein Klick öffnet die große Fassung mit Ortsnamen.' },
    { en: '2D map of the Exclusion Zone: rivers, forests, roads, villages and the fence rings around the power plant.', de: '2D-Karte der Sperrzone: Flüsse, Wälder, Straßen, Dörfer und die Zaunringe um das Kraftwerk.' }),
  core: bigMap('zone-2d-core',
    { en: 'The core, 9 × 9 km: plant town, station, metro and power plant. Open the picture for the large version.', de: 'Der Kern, 9 × 9 km: Kraftwerksstadt, Bahnhof, U-Bahn und Kraftwerk. Ein Klick öffnet die große Fassung.' },
    { en: '2D map of the zone’s core with the plant town in the north-west and the power plant in the middle.', de: '2D-Karte des Zonenkerns mit der Kraftwerksstadt im Nordwesten und dem Kraftwerk in der Mitte.' }),
}
/** QLife's 2D view without camps, events or names (`--zone-life --public`). */
export const zoneLifeMap: ArticleFigure = {
  src: '/qlink/zone/life-all.webp',
  width: 1000,
  height: 1000,
  date: '2026-12-28',
  zoom: true,
  alt: {
    en: 'The 2D map of the Exclusion Zone with a coloured dot for everyone who is under way.',
    de: 'Die 2D-Karte der Sperrzone mit einem farbigen Punkt für alle, die gerade unterwegs sind.',
  },
  caption: {
    en: 'QLife in the Exclusion Zone after almost five simulated days: people and animals on their way, coloured by faction. The 2D map view, not an engine render.',
    de: 'QLife in der Sperrzone nach fast fünf simulierten Tagen: Menschen und Tiere unterwegs, eingefärbt nach Fraktion. Die 2D-Kartenansicht, kein Engine-Render.',
  },
}
const later = (file: string, caption: Text): ArticleFigure => ({ src: `/qlink/zone/${file}.webp`, width: 1280, height: 720, date: '2026-12-24', zoom: true, alt: caption, caption })

export const zoneArticle: Article = {
  path: ZONE_PATH,
  title: ZONE_TITLE,
  description: {
    en: 'The Exclusion Zone is the next big map of QLink: an abandoned river lowland of 40 by 40 kilometres with a life of its own, planned to reach full 1:1 scale with a story.',
    de: 'Die Sperrzone ist die nächste große Karte von QLink: eine verlassene Flussniederung von 40 mal 40 Kilometern mit eigenem Leben, die in vollem Maßstab 1:1 und mit Story geplant ist.',
  },
  hero: shot('hero', 'The radar array in a dead winter forest under a closed sky.', 'Die Radaranlage in einem kahlen Winterwald unter geschlossener Wolkendecke.'),
  facts: [
    [same('Status'), { en: 'In development: can be walked on the desktop, not yet at full frame rate', de: 'In Entwicklung: am Desktop begehbar, noch nicht mit voller Bildrate' }],
    [{ en: 'Size', de: 'Größe' }, { en: '40 × 40 km', de: '40 × 40 km' }],
    [{ en: 'Goal', de: 'Ziel' }, { en: 'Full 1:1 scale with a story (planned)', de: 'Voller Maßstab 1:1 mit Story (geplant)' }],
    [{ en: 'Life', de: 'Leben' }, { en: 'QLife, inside and outside the zone', de: 'QLife, innerhalb und außerhalb der Zone' }],
    [same('Multiplayer'), { en: 'One shared simulation for players and NPCs', de: 'Eine gemeinsame Simulation für Spieler und NPCs' }],
  ],
  sections: [
    {
      id: 'idea',
      title: { en: 'The map', de: 'Die Karte' },
      paragraphs: [
        {
          en: 'A reactor complex, the plant town with its high-rises, a huge radar array, rail yards, a cooling pond and a river, ringed by fences, military posts, villages and a civilian belt. Built pieces stand on their real places in the plan.',
          de: 'Ein Reaktorkomplex, die Kraftwerksstadt mit ihren Hochhäusern, eine riesige Radaranlage, Gleisanlagen, ein Kühlteich und ein Fluss, umgeben von Zäunen, Militärposten, Dörfern und einem zivilen Ring. Gebaute Teile stehen an ihren Plätzen im Plan.',
        },
        {
          en: 'The map is meant to grow to full 1:1 scale with a story and many new places to discover, such as metro shafts and other lore locations.',
          de: 'Die Karte soll auf vollen Maßstab 1:1 wachsen, mit Story und vielen neuen Orten zum Entdecken, etwa U-Bahn-Schächte und andere Lore-Orte.',
        },
      ],
      gallery: [
        zoneMaps.region,
        zoneMaps.core,
      ],
      links: [{ label: { en: 'All 2D world maps', de: 'Alle 2D-Weltkarten' }, href: 'https://github.com/arn-c0de/QLink-preview/blob/main/docs/WORLD_MAPS.md' }],
    },
    {
      id: 'radar',
      title: { en: 'The radar array', de: 'Die Radaranlage' },
      paragraphs: [
        {
          en: 'The receiving arrays at full size, modelled member by member after the real Duga-1 arrays: the low-band array is 148 m tall and 420 m between its outer towers, the high-band array 99 m tall. Every tower has a caged ladder you can climb.',
          de: 'Die Empfangsanlagen in voller Größe, Bauteil für Bauteil nach den echten Duga-1-Anlagen modelliert: die Niederfrequenzwand ist 148 m hoch und zwischen den äußeren Türmen 420 m breit, die Hochfrequenzwand 99 m hoch. Jeder Turm hat eine Leiter mit Rückenschutz, die man hinaufklettern kann.',
        },
      ],
      gallery: [
        shot('duga-far', 'The array above the tree line.', 'Die Anlage über den Baumwipfeln.'),
        pic('duga-ladder', 1600, 1200, { en: 'A player on a tower ladder.', de: 'Ein Spieler auf einer Turmleiter.' }, { en: 'Climbing a tower: the player holds the real rungs.', de: 'Am Turm klettern: Der Spieler greift die echten Sprossen.' }),
      ],
    },
    {
      id: 'blocks',
      title: { en: 'The high-rise town', de: 'Die Hochhausstadt' },
      paragraphs: [
        {
          en: 'Nine-storey panel blocks in the Soviet style, built from modular parts: flats, stairwells, doors and fittings, with decay and overgrowth. Their walls and doors belong to the engine’s damage system.',
          de: 'Neunstöckige Plattenbauten im sowjetischen Stil aus Baukastenteilen: Wohnungen, Treppenhäuser, Türen und Einrichtung, mit Verfall und Bewuchs. Wände und Türen gehören zum Schadenssystem der Engine.',
        },
      ],
      gallery: [
        shot('blocks-a', 'A panel block of the plant town.', 'Ein Plattenbau der Kraftwerksstadt.'),
        shot('blocks-b', 'Between the blocks.', 'Zwischen den Blöcken.'),
        shot('blocks-c', 'Entrances and overgrowth.', 'Eingänge und Bewuchs.'),
      ],
    },
    {
      id: 'village',
      title: { en: 'Villages', de: 'Dörfer' },
      paragraphs: [
        {
          en: 'The village of Starosillia has a homestead on each house of its plan: houses, yards, fences and lanes that nature is taking back.',
          de: 'Das Dorf Starosillia hat auf jedem Haus seines Plans ein Gehöft: Häuser, Höfe, Zäune und Wege, die sich die Natur zurückholt.',
        },
      ],
      gallery: [
        shot('village-lane', 'The village road.', 'Die Dorfstraße.'),
        shot('village-house', 'An abandoned homestead.', 'Ein verlassenes Gehöft.'),
        shot('village-street', 'The road into Starosillia.', 'Die Straße nach Starosillia.'),
      ],
    },
    {
      id: 'fence',
      title: { en: 'Fence and watchtowers', de: 'Zaun und Wachtürme' },
      paragraphs: [
        {
          en: 'Fences ring the zone, with gates, military posts and watchtowers. Sentries climb the towers and stand guard; there are holes for those who know where to look.',
          de: 'Zäune umgeben die Zone, mit Toren, Militärposten und Wachtürmen. Wachposten steigen auf die Türme und halten Wache; wer weiß, wo er suchen muss, findet Löcher.',
        },
      ],
      gallery: [
        later('watchtower', { en: 'A watchtower behind the wire.', de: 'Ein Wachturm hinter dem Draht.' }),
        later('fence', { en: 'Along the fence in the forest.', de: 'Am Zaun entlang durch den Wald.' }),
      ],
    },
    {
      id: 'underground',
      title: { en: 'Tunnels and metro', de: 'Tunnel und U-Bahn' },
      paragraphs: [
        {
          en: 'Below ground there are a civil-defence bunker, service tunnels, caves and a metro: one line of 4.8 km runs, a second was never finished. The metro is an invention for the game; the real zone has none.',
          de: 'Unter der Erde liegen ein Zivilschutzbunker, Versorgungstunnel, Höhlen und eine U-Bahn: Eine Linie von 4,8 km fährt, eine zweite wurde nie fertig. Die U-Bahn ist für das Spiel erfunden, die echte Zone hat keine.',
        },
      ],
      gallery: [
        shot('metro-station', 'The unfinished metro station.', 'Die unfertige U-Bahn-Station.'),
        shot('metro-tunnel', 'A metro tunnel.', 'Ein U-Bahn-Tunnel.'),
        shot('tunnel-shelter', 'The shelter tunnel.', 'Der Bunkertunnel.'),
        shot('metro-works', 'The metro works, left unfinished.', 'Die unfertigen U-Bahn-Bauarbeiten.'),
        shot('cave', 'A natural cave.', 'Eine natürliche Höhle.'),
      ],
    },
    {
      id: 'travel',
      title: { en: 'Railway, metro and buses', de: 'Eisenbahn, U-Bahn und Busse' },
      paragraphs: [
        {
          en: 'The zone has 60 km of railway and a metro line of 4.8 km. Crews drive the trains to a timetable; players can board, walk about in the moving train and drive it. Eleven bus lines run inside the zone and on the ring road around it. All of this is newer than the pictures on this page and has been checked in offline tests only.',
          de: 'Die Zone hat 60 km Eisenbahn und eine 4,8 km lange U-Bahn-Linie. Personal fährt die Züge nach Fahrplan; Spieler können einsteigen, im fahrenden Zug umhergehen und ihn selbst fahren. Elf Buslinien verkehren in der Zone und auf der Ringstraße darum. All das ist neuer als die Bilder auf dieser Seite und bisher nur in Offline-Tests geprüft.',
        },
      ],
    },
    {
      id: 'discover',
      title: { en: 'Traders, places and stories', de: 'Händler, Orte und Storys' },
      paragraphs: [
        {
          en: 'Fifteen traders have places of their own, from a bar in a railway halt to a black market in the sewer, and take cash. Eighteen unusual places hold something to find, and four first stories lead through them to a choice. Food can be searched for, opened and eaten. Where the ground is earth it can be dug, and water flows into the trenches.',
          de: 'Fünfzehn Händler haben eigene Orte, von der Bar im Bahnhaltepunkt bis zum Schwarzmarkt in der Kanalisation, und nehmen Bargeld. An achtzehn ungewöhnlichen Orten gibt es etwas zu finden, und vier erste Storys führen durch sie zu einer Entscheidung. Essen lässt sich suchen, öffnen und verzehren. Wo der Boden aus Erde ist, kann man graben, und Wasser fließt in die Gräben.',
        },
      ],
    },
    {
      id: 'nadir',
      title: { en: 'The entrance to Station NADIR', de: 'Der Eingang zur Station NADIR' },
      paragraphs: [
        {
          en: 'The way into Station NADIR, the underground research facility, lies inside the zone. Where exactly is for players to find out. Walking from the zone down into the station is planned; today both are separate maps.',
          de: 'Der Weg in die Station NADIR, die unterirdische Forschungsanlage, liegt in der Zone. Wo genau, sollen die Spieler selbst herausfinden. Von der Zone hinunter in die Station zu gehen ist geplant; heute sind beide getrennte Karten.',
        },
      ],
      links: [{ label: same(NADIR_TITLE), href: NADIR_PATH }],
    },
    {
      id: 'life',
      title: { en: 'A fully simulated life', de: 'Ein vollständig simuliertes Leben' },
      paragraphs: [
        {
          en: 'QLife runs the whole zone, inside and outside the fences, whether a player is there or not. People, animals and mutants travel, search buildings, trade, fight, get hurt, die or leave. Factions hold ground and take it from each other; civilians commute, shop and work in the ring around the zone.',
          de: 'QLife lässt die ganze Zone leben, innerhalb und außerhalb der Zäune, ob ein Spieler da ist oder nicht. Menschen, Tiere und Mutanten sind unterwegs, durchsuchen Häuser, handeln, kämpfen, werden verletzt, sterben oder gehen. Fraktionen halten Gebiete und nehmen sie einander ab; Zivilisten pendeln, kaufen ein und arbeiten im Ring um die Zone.',
        },
        {
          en: 'Today this life runs mostly as a rule simulation on the 2D map. A first, optional step gives people near the player a body in the 3D world. The picture below is the 2D view after almost five simulated days. It leaves out camps, faction ground and events, so that it gives nothing away.',
          de: 'Heute läuft dieses Leben überwiegend als Regelsimulation auf der 2D-Karte. Ein erster, optionaler Schritt gibt Menschen in der Nähe des Spielers einen Körper in der 3D-Welt. Das Bild unten ist die 2D-Ansicht nach fast fünf simulierten Tagen. Lager, Fraktionsgebiete und Ereignisse fehlen darauf, damit es nichts verrät.',
        },
      ],
      gallery: [
        zoneLifeMap,
      ],
      links: [{ label: { en: 'How QLife works', de: 'So funktioniert QLife' }, href: QLIFE_PATH }],
    },
    {
      id: 'multiplayer',
      title: { en: 'Built for multiplayer', de: 'Für Multiplayer gebaut' },
      paragraphs: [
        {
          en: 'Players and NPCs live in one simulation (qlink-sim), which replicates the same world to everyone. It has been tested successfully: players and NPCs look the same to all. A lone player hosts automatically and co-op works the same way; large multiplayer is the goal.',
          de: 'Spieler und NPCs leben in einer Simulation (qlink-sim), die allen dieselbe Welt überträgt. Das wurde erfolgreich getestet: Spieler und NPCs sehen für alle gleich aus. Wer allein spielt, ist automatisch Host, Koop funktioniert genauso; großer Multiplayer ist das Ziel.',
        },
      ],
    },
  ],
}
