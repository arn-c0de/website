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
const shot = (file: string, en: string, de: string) => pic(file, 2560, 1440, { en, de }, { en, de })
const map = (file: string, en: string, de: string) => pic(file, 1920, 1008, { en, de }, { en, de })

export const zoneArticle: Article = {
  path: ZONE_PATH,
  title: ZONE_TITLE,
  description: {
    en: 'The Exclusion Zone is the next big map of QLink: an abandoned river lowland of 40 by 40 kilometres with a life of its own, planned to reach full 1:1 scale with a story.',
    de: 'Die Sperrzone ist die nächste große Karte von QLink: eine verlassene Flussniederung von 40 mal 40 Kilometern mit eigenem Leben, die in vollem Maßstab 1:1 und mit Story geplant ist.',
  },
  hero: shot('hero', 'The radar array in a dead winter forest under a closed sky.', 'Die Radaranlage in einem kahlen Winterwald unter geschlossener Wolkendecke.'),
  facts: [
    [same('Status'), { en: 'In development, not yet playable at full frame rate', de: 'In Entwicklung, noch nicht mit voller Bildrate spielbar' }],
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
        map('map-region', 'The whole zone as the 2D map draws it from the zone plan.', 'Die ganze Zone, wie die 2D-Karte sie aus dem Zonenplan zeichnet.'),
        map('map-core', 'The core: plant, plant town, rail yard and cooling pond.', 'Der Kern: Kraftwerk, Kraftwerksstadt, Gleisfeld und Kühlteich.'),
        map('map-plant', 'The power plant, the two metro lines and the shaft to Station NADIR.', 'Das Kraftwerk, die zwei U-Bahn-Linien und der Schacht zur Station NADIR.'),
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
        pic('duga-ladder', 1920, 1440, { en: 'A player on a tower ladder.', de: 'Ein Spieler auf einer Turmleiter.' }, { en: 'Climbing a tower: the player holds the real rungs.', de: 'Am Turm klettern: Der Spieler greift die echten Sprossen.' }),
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
          en: 'The village of Vovchyn has a homestead on each house of its plan: houses, yards, fences and lanes that nature is taking back.',
          de: 'Das Dorf Vovchyn hat auf jedem Haus seines Plans ein Gehöft: Häuser, Höfe, Zäune und Wege, die sich die Natur zurückholt.',
        },
      ],
      gallery: [
        shot('village-lane', 'The village road.', 'Die Dorfstraße.'),
        shot('village-house', 'An abandoned homestead.', 'Ein verlassenes Gehöft.'),
        shot('village-street', 'The road into Vovchyn.', 'Die Straße nach Vovchyn.'),
      ],
    },
    {
      id: 'underground',
      title: { en: 'Tunnels and metro', de: 'Tunnel und U-Bahn' },
      paragraphs: [
        {
          en: 'Below ground there are a civil-defence bunker, service tunnels, caves and a metro that was started and never finished. The metro is an invention for the game; the real zone has none. So far only the first stretches are dug and walkable.',
          de: 'Unter der Erde liegen ein Zivilschutzbunker, Versorgungstunnel, Höhlen und eine U-Bahn, die begonnen und nie fertig wurde. Die U-Bahn ist für das Spiel erfunden, die echte Zone hat keine. Bisher sind nur die ersten Abschnitte gebaut und begehbar.',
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
      id: 'nadir',
      title: { en: 'The entrance to Station NADIR', de: 'Der Eingang zur Station NADIR' },
      paragraphs: [
        {
          en: 'The way into Station NADIR, the underground research facility, lies inside the zone: a cable tunnel shaft near the power plant, marked on the zone map. Walking from the zone down into the station is planned; today both are separate maps.',
          de: 'Der Weg in die Station NADIR, die unterirdische Forschungsanlage, liegt in der Zone: ein Kabeltunnelschacht beim Kraftwerk, auf der Zonenkarte eingetragen. Von der Zone hinunter in die Station zu gehen ist geplant; heute sind beide getrennte Karten.',
        },
      ],
      figure: map('map-plant', 'The cable tunnel shaft to NADIR, near the bottom of the plan.', 'Der Kabeltunnelschacht zur Station NADIR, unten im Plan.'),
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
          en: 'Today this life runs as a rule simulation on the 2D map, without bodies. Bringing it into the 3D world is the next step. The pictures below are the live 2D view after about three simulated days.',
          de: 'Heute läuft dieses Leben als Regelsimulation auf der 2D-Karte, ohne Körper. Es in die 3D-Welt zu bringen, ist der nächste Schritt. Die Bilder unten sind die laufende 2D-Ansicht nach etwa drei simulierten Tagen.',
        },
      ],
      gallery: [
        map('life-all', 'Everyone on the map: camps, posts, events and faction ground.', 'Alle auf der Karte: Lager, Posten, Ereignisse und Fraktionsgebiete.'),
        map('life-territories', 'Who holds which ground, over time.', 'Wer welches Gebiet hält, im Zeitverlauf.'),
        map('life-event', 'The newest event, seen up close.', 'Das neueste Ereignis aus der Nähe.'),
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
