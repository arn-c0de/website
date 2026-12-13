import { NADIR_PATH, NADIR_TITLE, SCP_PACK_PATH, QLIFE_PATH, same, type Article, type ArticleFigure, type Text } from './qlinkArticle'

const DAY = '2026-12-12'

function shot(name: string, width: number, height: number, caption: Text, alt: Text = caption, date = DAY): ArticleFigure {
  return { src: `/qlink/nadir/${name}.webp`, width, height, caption, alt, date }
}

const close = (name: string, caption: Text, height = 675) => shot(`item-${name}`, 900, height, caption)

const plan = (level: string, caption: Text): ArticleFigure => ({
  src: `/qlink/nadir/plan-${level}.svg`,
  width: 2740,
  height: 2060,
  caption,
  alt: { en: `Floor plan of Station NADIR: ${caption.en}`, de: `Grundriss von Station NADIR: ${caption.de}` },
  zoom: true,
})

export const nadirArticle: Article = {
  path: NADIR_PATH,
  title: NADIR_TITLE,
  description: {
    en: 'A windowless underground research facility as a new QLink map: five levels and 295 rooms planned as data, a first walkable section with its own power, light, doors and equipment.',
    de: 'Eine fensterlose Forschungsanlage unter der Erde als neue QLink-Karte: fünf Ebenen und 295 Räume als Daten geplant, ein erster begehbarer Abschnitt mit eigener Stromversorgung, Licht, Türen und Ausstattung.',
  },
  hero: shot('lab', 1280, 800,
    { en: 'The B2 laboratory, offscreen game render.', de: 'Das Labor auf B2, Offscreen-Render aus dem Spiel.' },
    { en: 'A bright underground laboratory with benches, fume cabinets, stools and overhead cable trays.', de: 'Ein helles unterirdisches Labor mit Arbeitsbänken, Abzügen, Hockern und Kabeltrassen an der Decke.' }),
  facts: [
    [same('Status'), { en: 'Early map, not yet played live', de: 'Frühe Karte, noch nicht live gespielt' }],
    [{ en: 'Planned', de: 'Geplant' }, { en: '5 levels, 295 rooms', de: '5 Ebenen, 295 Räume' }],
    [{ en: 'Walkable', de: 'Begehbar' }, { en: 'B2 sample and a stair to part of B1', de: 'Ausschnitt von B2 und Treppe zu einem Teil von B1' }],
    [{ en: 'Depth', de: 'Tiefe' }, { en: 'down to −20 m', de: 'bis −20 m' }],
    [{ en: 'Life', de: 'Leben' }, { en: 'QLife, 43 people', de: 'QLife, 43 Personen' }],
    [{ en: 'Renders', de: 'Render' }, { en: 'Offscreen, 12–13 Dec 2026', de: 'Offscreen, 12.–13.12.2026' }],
  ],
  sections: [
    {
      id: 'status',
      title: { en: 'Where it stands', de: 'Stand' },
      paragraphs: [
        {
          en: 'Station NADIR is a new map in active development. The pictures on this page are offscreen renders from 12 and 13 December 2026. They show what the engine draws, but the map has not been played live or tried in a headset, and its frame rate has not been measured in play.',
          de: 'Station NADIR ist eine neue Karte in laufender Entwicklung. Die Bilder auf dieser Seite sind Offscreen-Render vom 12. und 13. Dezember 2026. Sie zeigen, was die Engine zeichnet; live gespielt oder im Headset ausprobiert wurde die Karte aber noch nicht, und die Bildrate im Spiel ist nicht gemessen.',
        },
        {
          en: 'Walkable today: a biology laboratory and two corridor pieces on B2, and a concrete stair up to a small section of B1. The rest of the site exists as a plan.',
          de: 'Heute begehbar: ein Biologielabor und zwei Flurstücke auf B2 sowie eine Betontreppe zu einem kleinen Teil von B1. Der Rest der Anlage existiert als Plan.',
        },
      ],
    },
    {
      id: 'rooms',
      title: { en: 'Lab, corridors and stair', de: 'Labor, Flure und Treppe' },
      paragraphs: [
        {
          en: 'Exposed concrete in the corridors, washable wall panels and an epoxy floor in the laboratory, visible pipes and cable trays. Sliding doors have card readers. Walls carry dirt, water streaks, contact shading and soft lamp shadows, and the sealed floor mirrors each lamp in its shape. B2 is painted green with amber, B1 blue.',
          de: 'Sichtbeton in den Fluren, abwaschbare Wandpaneele und Epoxidboden im Labor, offene Rohre und Kabeltrassen. Die Schiebetüren haben Kartenleser. Die Wände tragen Schmutz, Wasserläufe, Kontaktschatten und weiche Lampenschatten, und der versiegelte Boden spiegelt jede Leuchte in ihrer Form. B2 ist grün mit Gelborange gestrichen, B1 blau.',
        },
      ],
      gallery: [
        shot('corridor-b2', 1600, 1000, { en: 'Corridor on B2 with the level sign.', de: 'Flur auf B2 mit Ebenenschild.' }),
        shot('corridor-b1', 1600, 1000, { en: 'Corridor on B1.', de: 'Flur auf B1.' }),
        shot('stair', 1600, 1000, { en: 'Stair A from B2 up to B1.', de: 'Treppe A von B2 nach B1.' }),
        shot('lab-north', 1280, 800, { en: 'The laboratory from the other side.', de: 'Das Labor von der anderen Seite.' }),
        shot('door', 1280, 800, { en: 'Sliding door and card reader.', de: 'Schiebetür und Kartenleser.' }),
      ],
    },
    {
      id: 'power',
      title: { en: 'Power and darkness', de: 'Strom und Dunkelheit' },
      paragraphs: [
        {
          en: 'The station generates its own power. Light circuits can be switched, and each start deals lamps that are off, broken or flickering. There is a mains breaker, a generator room with a working panel, and red emergency lamps that not every room has. Without light it is pitch black. Without power the card readers are dead and the doors are free. Lamps go dark when shot.',
          de: 'Die Station erzeugt ihren Strom selbst. Lichtkreise lassen sich schalten, und bei jedem Start sind Lampen aus, kaputt oder flackern. Es gibt einen Hauptschalter, einen Generatorraum mit funktionierendem Bedienfeld und rote Notleuchten, die nicht jeder Raum hat. Ohne Licht ist es stockdunkel. Ohne Strom sind die Kartenleser tot und die Türen frei. Angeschossene Lampen gehen aus.',
        },
        {
          en: 'During a containment breach, red double-flash strobes start on the walls.',
          de: 'Bei einem Ausbruch blitzen an den Wänden rote Alarmleuchten im Doppeltakt.',
        },
      ],
      gallery: [
        shot('generator', 1280, 800, { en: 'Generator room with the control panel.', de: 'Generatorraum mit Bedienfeld.' }),
        shot('flashlight', 1280, 800, { en: 'No power: only the flashlight.', de: 'Kein Strom: nur die Taschenlampe.' }),
        shot('alarm', 1600, 1000, { en: 'Breach alarm on B2.', de: 'Ausbruchsalarm auf B2.' }, undefined, '2026-12-13'),
        shot('alarm-b1', 1600, 1000, { en: 'Breach alarm on B1.', de: 'Ausbruchsalarm auf B1.' }, undefined, '2026-12-13'),
      ],
    },
    {
      id: 'rounds',
      title: { en: 'Rounds and missions', de: 'Runden und Missionen' },
      paragraphs: [
        {
          en: 'A round is dealt from a seed: lighting failures, emergency lamps, medicine and supplies at plausible places, and an armoury with firearms and ammunition in a random room. The plan data can also swap rooms within fixed rows, so that corridors, lifts and stairs stay and the rooms between them move; the walkable sample does not use this yet.',
          de: 'Eine Runde wird aus einem Startwert gezogen: Lichtausfälle, Notleuchten, Medizin und Material an plausiblen Stellen und eine Waffenkammer mit Schusswaffen und Munition in einem zufälligen Raum. Die Plandaten können außerdem Räume innerhalb fester Reihen tauschen, sodass Flure, Aufzüge und Treppen bleiben und die Räume dazwischen wandern; der begehbare Ausschnitt nutzt das noch nicht.',
        },
      ],
      list: [
        { en: 'Free visit: walk the station with an administrator card.', de: 'Freier Besuch: die Station mit Administratorkarte begehen.' },
        { en: 'Incident: something happened. Start the generators, find an access card and get out.', de: 'Zwischenfall: Etwas ist passiert. Generatoren starten, Zugangskarte finden und raus.' },
        { en: 'Serum raid (optional content pack): get in during an incident and take a serum past soldiers and specimens.', de: 'Serum-Raub (optionales Inhaltspaket): während eines Zwischenfalls eindringen und an Soldaten und Wesen vorbei ein Serum holen.' },
        { en: 'Optional smoke rooms: smoke spreads through opened doors and needs a gas mask. Built, not yet seen on screen.', de: 'Optionale Rauchräume: Rauch zieht durch geöffnete Türen und verlangt eine Gasmaske. Gebaut, noch nicht am Bildschirm gesehen.' },
      ],
      figure: shot('armoury', 1600, 1000, { en: 'The armoury shelf of one round.', de: 'Das Waffenregal einer Runde.' }),
    },
    {
      id: 'life',
      title: { en: 'Who lives there', de: 'Wer dort lebt' },
      paragraphs: [
        {
          en: 'QLife, QLink’s life simulation, gives the station 14 scientists, 12 Class D subjects, 10 soldiers, 5 technicians and 2 medics. They work, patrol, eat and sleep by their role, pass on warnings and react to danger.',
          de: 'QLife, die Lebenssimulation von QLink, bevölkert die Station mit 14 Forschern, 12 Class-D-Probanden, 10 Soldaten, 5 Technikern und 2 Sanitätern. Sie arbeiten, patrouillieren, essen und schlafen nach ihrer Rolle, geben Warnungen weiter und reagieren auf Gefahr.',
        },
      ],
      links: [{ label: { en: 'How QLife works', de: 'So funktioniert QLife' }, href: QLIFE_PATH }],
    },
    {
      id: 'specimens',
      title: { en: 'Specimens', de: 'Wesen' },
      paragraphs: [
        {
          en: 'With the optional content pack, two figures from the SCP Wiki can be in the station: SCP-096 and SCP-049. A torch on the face counts as having seen it. The behaviour is covered by simulation tests and has not been played.',
          de: 'Mit dem optionalen Inhaltspaket können zwei Figuren aus dem SCP-Wiki in der Station sein: SCP-096 und SCP-049. Eine Taschenlampe im Gesicht zählt als gesehen. Das Verhalten ist durch Simulationstests abgedeckt und wurde noch nicht gespielt.',
        },
        {
          en: 'Credits: SCP-096 by Dr Dan; SCP-049 by Gabriel Jade, rewritten by djkaktus and Gabriel Jade; both from the SCP Wiki. The adapted figures and these pictures of them are licensed CC BY-SA 3.0.',
          de: 'Nachweis: SCP-096 von Dr Dan; SCP-049 von Gabriel Jade, neu geschrieben von djkaktus und Gabriel Jade; beide aus dem SCP-Wiki. Die adaptierten Figuren und diese Bilder von ihnen stehen unter CC BY-SA 3.0.',
        },
      ],
      gallery: [
        shot('specimen-shadow', 600, 800, { en: 'SCP-096 running in, in shadow.', de: 'SCP-096 läuft im Schatten an.' }),
        shot('specimen-door', 1600, 1067, { en: 'SCP-096 through a doorway, film strip.', de: 'SCP-096 geht durch eine Tür, Bildfolge.' }),
        shot('specimen-doctor', 1600, 1067, { en: 'SCP-049 gliding through the laboratory, film strip.', de: 'SCP-049 gleitet durchs Labor, Bildfolge.' }),
      ],
      links: [
        { label: { en: 'SCP pack and list', de: 'SCP-Pack und Liste' }, href: SCP_PACK_PATH },
        { label: same('SCP-096'), href: 'https://scp-wiki.wikidot.com/scp-096' },
        { label: same('SCP-049'), href: 'https://scp-wiki.wikidot.com/scp-049' },
        { label: same('CC BY-SA 3.0'), href: 'https://creativecommons.org/licenses/by-sa/3.0/' },
      ],
    },
    {
      id: 'equipment',
      title: { en: 'Equipment', de: 'Ausstattung' },
      paragraphs: [
        {
          en: 'The plan reuses 114 existing asset files, remodels 8 and calls for 153 new asset types. Each is meant to have modelled edges, handles, seams and cables, photographic textures and a physical material. These close-ups come from the Asset Viewer and use preview lighting, not the game’s.',
          de: 'Der Plan übernimmt 114 vorhandene Asset-Dateien, überarbeitet 8 und sieht 153 neue Asset-Typen vor. Jedes soll modellierte Kanten, Griffe, Fugen und Kabel haben, Fototexturen und ein physikalisches Material. Diese Nahaufnahmen stammen aus dem Asset Viewer und haben Vorschaulicht, nicht das des Spiels.',
        },
      ],
      gallery: [
        close('reagents', { en: 'Reagent shelf', de: 'Reagenzienregal' }),
        close('cultures', { en: 'Petri dishes and marker', de: 'Petrischalen und Stift' }),
        close('media', { en: 'Media bottles', de: 'Medienflaschen' }),
        close('glassware', { en: 'Glassware', de: 'Laborglas' }),
        close('gas', { en: 'Gas cylinders with chain', de: 'Gasflaschen mit Kette' }, 736),
        close('balance', { en: 'Analytical balance', de: 'Analysenwaage' }, 736),
        close('camera', { en: 'Security camera', de: 'Überwachungskamera' }, 736),
        close('hotplate', { en: 'Stirrer hotplate', de: 'Magnetrührer mit Heizplatte' }),
      ],
    },
    {
      id: 'plans',
      title: { en: 'Floor plans', de: 'Grundrisse' },
      paragraphs: [
        {
          en: 'The whole site is one plan file with one line per room, door and stair; drawings, connectivity and design geometry are generated from it. White gaps are doors, blue lines windows, red lines seals. Levels L0 to L5 are the access needed. These are design drawings, not engine renders. Click a plan to open it full size.',
          de: 'Die ganze Anlage ist eine Plandatei mit einer Zeile je Raum, Tür und Treppe; Zeichnungen, Verbindungsgraph und Entwurfsgeometrie werden daraus erzeugt. Weiße Lücken sind Türen, blaue Linien Fenster, rote Versiegelungen. L0 bis L5 ist die nötige Zugangsstufe. Das sind Entwurfszeichnungen, keine Engine-Render. Ein Klick öffnet den Plan groß.',
        },
      ],
      gallery: [
        plan('g', { en: 'Ground: entrance, security, logistics', de: 'Erdgeschoss: Eingang, Sicherheit, Logistik' }),
        plan('b1', { en: 'B1 (−5 m): staff and living', de: 'B1 (−5 m): Personal und Wohnen' }),
        plan('b2', { en: 'B2 (−10 m): research and detention', de: 'B2 (−10 m): Forschung und Gewahrsam' }),
        plan('b3', { en: 'B3 (−15 m): containment', de: 'B3 (−15 m): Verwahrung' }),
        plan('b4', { en: 'B4 (−20 m): plant and sealed sector', de: 'B4 (−20 m): Technik und versiegelter Sektor' }),
      ],
    },
    {
      id: 'open',
      title: { en: 'Still open', de: 'Noch offen' },
      list: [
        { en: 'Live play, headset test and a frame-rate measurement.', de: 'Live spielen, im Headset testen und die Bildrate messen.' },
        { en: 'Drawing only the rooms that can be seen, so the full site stays fast without looking worse.', de: 'Nur sichtbare Räume zeichnen, damit die ganze Anlage schnell bleibt, ohne schlechter auszusehen.' },
        { en: 'All of B2, then the other levels, lifts, card levels and lockdown.', de: 'Ganz B2, danach die übrigen Ebenen, Aufzüge, Kartenstufen und Abriegelung.' },
        { en: 'Containment cells and wall maps in the world.', de: 'Verwahrzellen und Wandkarten in der Welt.' },
      ],
    },
  ],
}
