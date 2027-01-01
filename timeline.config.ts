/**
 * The timeline tab: what is planned, what is being worked on, what is done.
 * Edit this file and push — the deploy publishes it. Newest first is not
 * required; the tab sorts by status (planned → now → done) and then by date.
 *
 * Images go in `public/timeline/` and are referenced as `/timeline/name.webp`.
 * WebP or JPEG around 1200px wide keeps the page light.
 *
 * Every text field takes either a plain string (shown in both languages) or
 * `{ en: '…', de: '…' }`.
 *
 * Layouts — how an entry places its pictures and text:
 *
 *   'text'          text only
 *   'image-left'    picture left, text right
 *   'image-right'   text left, picture right
 *   'images-sides'  picture left, text in the middle, picture right (2 images)
 *   'image-center'  text left, picture in the middle, `aside` text right
 *   'gallery'       text on top, a row of pictures below (2–4 images)
 *   'compare'       text on top, a before/after slider below: the first picture
 *                   is "before", the second "after"; their captions, if set,
 *                   replace those two labels. Both should have the same size.
 *
 * On a phone every layout stacks: picture(s) first, then the text.
 *
 * Videos sit in `media` next to pictures and take the same places in every
 * layout. Two kinds:
 *
 *   { youtube: 'https://youtu.be/…', title: … }
 *       Any YouTube link (or the bare id). Nothing is loaded from YouTube
 *       until the visitor presses play; then it runs in the privacy-enhanced
 *       youtube-nocookie.com player, with a link to watch it on YouTube.
 *       Give it a `poster` from public/ to show a still before playing.
 *
 *   { video: '/timeline/clip.mp4', title: …, poster: '/timeline/clip.webp' }
 *       A file served from this site (MP4 or WebM), with player controls.
 *       `loop: true` turns a short clip into a silent, looping preview.
 */

export type Localized = string | { en: string; de: string }

export type TimelineStatus = 'planned' | 'now' | 'done'

export type TimelineLayout =
  | 'text'
  | 'image-left'
  | 'image-right'
  | 'images-sides'
  | 'image-center'
  | 'gallery'
  | 'compare'

export interface TimelineImage {
  /** Path under public/, e.g. '/timeline/zombieescape.webp'. */
  src: string
  alt: Localized
  caption?: Localized
  /** 'cover' fills the frame (screenshots); 'contain' shows all of it (logos, artwork). */
  fit?: 'cover' | 'contain'
}

export interface TimelineYouTube {
  /** A YouTube link of any kind, or the 11-character video id. */
  youtube: string
  title: Localized
  /** Still shown before playing, from public/. Without it a neutral frame is shown. */
  poster?: string
  /**
   * Age-restricted on YouTube (18+). YouTube does not play those in an
   * embedded player, so the frame links to YouTube instead and says why.
   * `youtube.ageRestricted` below can mark videos without this flag.
   */
  ageRestricted?: boolean
  /**
   * Not written by hand: lib/timeline.ts fills in why the video is 18+
   * (from `youtube.ageRestricted` below) when it resolves the flag above.
   */
  ageNote?: Localized
  caption?: Localized
}

export interface TimelineVideoFile {
  /** Path under public/, e.g. '/timeline/qlink-demo.mp4'. */
  video: string
  title: Localized
  poster?: string
  caption?: Localized
  /** Silent looping preview instead of a player with sound and controls. */
  loop?: boolean
}

export type TimelineMedia = TimelineImage | TimelineYouTube | TimelineVideoFile

export interface TimelineTable {
  caption?: Localized
  columns: Localized[]
  rows: Localized[][]
  /** A small line under the table, e.g. what the figures were measured on. */
  note?: Localized
}

export interface TimelineEntry {
  /** Unique, stable — used as the anchor in the URL. */
  id: string
  status: TimelineStatus
  /**
   * 'YYYY-MM' or 'YYYY-MM-DD'; add a time ('YYYY-MM-DDTHH:MM', UTC) to order
   * several entries of one day. Planned entries may leave it out.
   */
  date?: string
  /** Shown instead of the formatted date, e.g. { en: 'Early 2027', de: 'Anfang 2027' }. */
  when?: Localized
  title: Localized
  text: Localized
  /** Second text column, only used by the 'image-center' layout. */
  aside?: Localized
  /**
   * A longer write-up, shown only on the entry's own page (/timeline/<id>/)
   * under the short text. Separate paragraphs with a blank line.
   */
  body?: Localized
  /**
   * Tables for the entry's own page, shown under the write-up. Every row has
   * one cell per column; the first cell of a row is its heading. On a phone a
   * wide table scrolls sideways inside its frame.
   */
  tables?: TimelineTable[]
  layout?: TimelineLayout
  /** Pictures and videos, in the order the layout places them. */
  media?: TimelineMedia[]
  /** Older name for `media` — pictures only; still read. */
  images?: TimelineImage[]
  tags?: string[]
  /**
   * Key of a series in `series` below: posts that continue one another. The
   * post's page then says which part it is and links the others in order.
   */
  series?: string
  /** Repository name — adds an "Open project" button that opens its panel. */
  project?: string
  /**
   * Further repositories the entry is about, beyond `project`. Nothing is
   * shown for them; the content audit counts the entry as their latest news.
   */
  mentions?: string[]
  links?: { label: Localized; href: string }[]
  /**
   * Marks the entry as looking for help: the areas are listed in a highlighted
   * box with a "Help out" button to `href`.
   */
  help?: { areas: Localized[]; href: string }
}

/**
 * Videos from the YouTube channel join the timeline on their own. The deploy
 * workflow reads the channel's public feed (no API key), keeps a short
 * summary of each description and copies the thumbnails to this site, so a
 * visitor still loads nothing from YouTube until they press play.
 *
 * The feed holds the latest 15 uploads. Use `overrides` to change what an
 * entry says or where it sits, and `hidden` to leave a video out; both are
 * keyed by the video id (the part after watch?v= or youtu.be/).
 */
export interface YouTubeSettings {
  /** The channel's @handle. */
  handle: string
  /** UC… id; found from the handle when left empty. */
  channelId?: string
  /** At most this many videos are shown. */
  max: number
  /** Shorts are left out unless this is true. */
  includeShorts: boolean
  hidden: string[]
  /**
   * Videos that are 18+ on YouTube: by id, or by a word in the title (so a
   * channel upload is covered before its id is known). They link out
   * instead of embedding, with `note` as the reason.
   */
  ageRestricted?: { ids: string[]; titleIncludes: string[]; note: Localized }
  overrides: Record<
    string,
    {
      title?: Localized
      text?: Localized
      status?: TimelineStatus
      /** Repository name; otherwise guessed from the title and description. */
      project?: string
      tags?: string[]
    }
  >
}

export const youtube: YouTubeSettings = {
  handle: '@arn-c0de',
  channelId: 'UCQ58aokXYmIvWVTtIL7ZMBg',
  max: 12,
  includeShorts: true,
  hidden: [],
  ageRestricted: {
    ids: ['ugbmEdZKVCA'],
    titleIncludes: ['shoothouse'],
    note: {
      en: 'Age-restricted on YouTube (18+) because of the gore simulation.',
      de: 'Auf YouTube ab 18 freigegeben, wegen der Gore-Simulation.',
    },
  },
  overrides: {},
}

/**
 * Series: posts that follow one another on one subject. Give a post
 * `series: '<key>'` and it joins; the parts are ordered by date, oldest
 * first, so nothing is numbered by hand. A series shows from its second
 * post on.
 */
export const series: Record<string, { title: Localized }> = {
  'qlink-weather': { title: { en: 'QLink: weather', de: 'QLink: Wetter' } },
  'qlink-worlds': { title: { en: 'QLink: worlds and their residents', de: 'QLink: Welten und ihre Bewohner' } },
  'qlink-smoke': { title: { en: 'QLink engine: smoke simulation', de: 'QLink-Engine: Rauchsimulation' } },
  'deepvision-tracking': { title: { en: 'DeepVision-Web: Deep Zoom and tracking', de: 'DeepVision-Web: Deep Zoom und Tracking' } },
  'deepvision-inspection': { title: { en: 'DeepVision-Web: inspection results', de: 'DeepVision-Web: Prüfergebnisse' } },
}

/** Shown under the "Planned" heading; leave empty for none. */
export const plannedNote: Localized = {
  en: 'QLink’s order of work: the Exclusion Zone, its assets and the base systems first, then their first merge on the zone map, then performance, graphics and fixes. The VR link follows after that: it works, but is not optimised yet and lags on large maps. There are no delivery dates; release and beta are TBA.',
  de: 'Die Reihenfolge bei QLink: zuerst die Sperrzone, ihre Assets und die Grundsysteme, dann deren erste Zusammenführung auf der Zonenkarte, danach Leistung, Grafik und Fehlerbehebung. Erst dann folgt der VR-Link: Er funktioniert, ist aber noch nicht optimiert und ruckelt auf großen Karten. Liefertermine gibt es nicht; Release und Beta sind TBA.',
}

/**
 * What QLink is looking for help with, and where offers land: the QLink
 * page's "Contribute assets" section, where the areas are picked and the
 * access request is sent by mail. The overview's "Currently building" card
 * shows the same list.
 */
export const qlinkHelp: NonNullable<TimelineEntry['help']> = {
  areas: [
    { en: 'Sound design', de: 'Sound-Design' },
    { en: 'World design', de: 'World-Design' },
    { en: 'Effect design', de: 'Effekt-Design' },
    { en: 'Control layouts', de: 'Steuerungslayouts' },
    { en: '3D models and meshes', de: '3D-Modelle und Meshes' },
    { en: 'Texturing', de: 'Texturierung' },
    { en: 'Content Packs', de: 'Content Packs' },
  ],
  href: 'https://arn-c0de.de/projects/qlink/#contribute',
}

const timeline: TimelineEntry[] = [
  // ── Planned ────────────────────────────────────────────────────────────
  // QLink roadmap reordered on 2026-12-28: the zone and the base systems first,
  // the VR link last. Shown in this order; steps 1 and 2 are under "In progress".
  // Keep the published ids stable; no delivery dates are committed.
  {
    id: 'qlink-zone-first-merge',
    status: 'planned',
    when: { en: 'Step 3', de: 'Schritt 3' },
    title: { en: 'QLink: first merge of all systems in the Zone', de: 'QLink: alle Systeme erstmals in der Zone vereint' },
    text: {
      en: 'The base systems, so far built and tested in worlds of their own, come together on the map of the Exclusion Zone for the first time, in one simulation.',
      de: 'Die Grundsysteme, bisher in eigenen Welten gebaut und getestet, kommen auf der Karte der Sperrzone erstmals in einer Simulation zusammen.',
    },
    layout: 'text',
    tags: ['qlink', 'simulation'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-optimise-and-fix',
    status: 'planned',
    when: { en: 'Step 4', de: 'Schritt 4' },
    title: { en: 'QLink: performance, graphics and fixes', de: 'QLink: Leistung, Grafik und Fehlerbehebung' },
    text: {
      en: 'Once the systems run side by side in the zone: a higher frame rate, better graphics, and repairs and improvements to each system.',
      de: 'Sobald die Systeme in der Zone zusammen laufen: höhere Bildrate, bessere Grafik sowie Reparaturen und Verbesserungen an jedem System.',
    },
    layout: 'text',
    tags: ['qlink', 'rendering'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-gpu',
    status: 'planned',
    when: { en: 'Step 5', de: 'Schritt 5' },
    title: { en: 'QLink: VR link, optimised for large maps', de: 'QLink: VR-Link, optimiert für große Karten' },
    text: {
      en: 'The VR link to the Quest 3 works, but its graphics are not optimised, so large maps lag. The goal is full resolution on the GPU, handed straight to the hardware encoder, at a steady 72 Hz.',
      de: 'Der VR-Link zur Quest 3 funktioniert, seine Grafik ist aber nicht optimiert, deshalb ruckeln große Karten. Ziel ist die volle Auflösung auf der GPU, direkt an den Hardware-Encoder übergeben, stabil mit 72 Hz.',
    },
    layout: 'text',
    tags: ['M3', 'vulkan', 'nvenc'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-service',
    status: 'planned',
    when: { en: 'After step 5', de: 'Nach Schritt 5' },
    title: { en: 'QLink as a background service', de: 'QLink als Hintergrunddienst' },
    text: {
      en: 'A small service owns the USB connection without root rights; everything else talks to it.',
      de: 'Ein kleiner Dienst übernimmt die USB-Verbindung ohne Root-Rechte; alles andere spricht mit ihm.',
    },
    layout: 'text',
    tags: ['M4', 'linux'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-openxr',
    status: 'planned',
    when: { en: 'After step 5', de: 'Nach Schritt 5' },
    title: { en: 'OpenXR runtime alpha', de: 'OpenXR-Runtime als Alpha' },
    text: {
      en: 'QLink becomes an OpenXR runtime on Linux, so standard VR applications can render to the Quest 3.',
      de: 'QLink wird zur OpenXR-Runtime unter Linux, damit normale VR-Anwendungen auf die Quest 3 rendern können.',
    },
    layout: 'text',
    tags: ['M5', 'openxr', 'vulkan'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-audio',
    status: 'planned',
    when: { en: 'After step 5', de: 'Nach Schritt 5' },
    title: { en: 'Audio and controller vibration', de: 'Ton und Controller-Vibration' },
    text: {
      en: 'Headset sound, microphone and haptics remain planned. Their scope depends on further protocol observations and validation; no delivery date or beta inclusion is committed.',
      de: 'Ton im Headset, Mikrofon und Vibration bleiben geplant. Der Umfang hängt von weiteren Protokollbeobachtungen und Prüfungen ab; Termin und Aufnahme in eine Beta sind noch offen.',
    },
    layout: 'text',
    tags: ['M6', 'audio', 'haptics'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-launcher',
    status: 'planned',
    when: { en: 'After step 5', de: 'Nach Schritt 5' },
    title: { en: 'Start Steam games from QLink', de: 'Steam-Spiele aus QLink starten' },
    text: {
      en: 'The QLink home launches OpenXR apps and Steam titles and returns afterwards — the step that replaces the Quest Link PC app.',
      de: 'Die QLink-Umgebung startet OpenXR-Apps und Steam-Spiele und kehrt danach zurück — der Schritt, der die Quest-Link-PC-App ersetzt.',
    },
    layout: 'text',
    tags: ['M7', 'steam', 'pcvr'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-shared-room',
    status: 'planned',
    when: { en: 'TBA', de: 'TBA' },
    title: { en: 'QLink: shared room for two players', de: 'QLink: gemeinsamer Raum für zwei Spieler' },
    text: {
      en: 'Two people in the same QLink world, with its own network protocol and privacy design.',
      de: 'Zwei Personen in derselben QLink-Welt, mit eigenem Netzwerkprotokoll und Datenschutzkonzept.',
    },
    layout: 'text',
    tags: ['multiplayer', 'void-world'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-beta',
    status: 'planned',
    when: { en: 'TBA', de: 'TBA' },
    title: { en: 'QLink public release and beta', de: 'QLink: öffentlicher Release und Beta' },
    text: {
      en: 'Public release and beta are TBA. Installable packages, documented hardware coverage and performance measurements remain goals; there is no public build or committed release window.',
      de: 'Öffentlicher Release und Beta sind TBA. Installierbare Pakete, dokumentierte Hardware-Abdeckung und Leistungsmessungen bleiben Ziele; es gibt keinen öffentlichen Build und kein zugesagtes Veröffentlichungsfenster.',
    },
    layout: 'text',
    tags: ['M8', 'M9', 'linux'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-sound',
    status: 'planned',
    when: { en: 'TBA', de: 'TBA' },
    title: { en: 'QLink: sound design', de: 'QLink: Sound-Design' },
    text: {
      en: 'The world gets its sound: ambience, weather from light rain to thunder, water and waves, footsteps and interface sounds. Help is welcome here — and with 3D models and textures for the world.',
      de: 'Die Welt bekommt ihren Klang: Atmosphäre, Wetter vom leichten Regen bis zum Donner, Wasser und Wellen, Schritte und Bedienklänge. Hier ist Hilfe willkommen — ebenso bei 3D-Modellen und Texturen für die Welt.',
    },
    layout: 'text',
    tags: ['sound-design', 'audio', 'help-wanted'],
    project: 'QLink-preview',
    help: qlinkHelp,
  },

  {
    id: 'agent-office-mind',
    status: 'planned',
    when: { en: 'Planned', de: 'Geplant' },
    title: { en: 'Agent Office: residents that think for themselves', de: 'Agent Office: Bewohner, die selbst nachdenken' },
    text: {
      en: 'The next layers of Agent World: a thinking cycle, decisions weighed with a model, emotions and relationships between the residents. Planned, not built yet; autonomous use stays off until the safety checks have passed.',
      de: 'Die nächsten Ebenen von Agent World: ein Denkzyklus, mit einem Modell abgewogene Entscheidungen, Gefühle und Beziehungen zwischen den Bewohnern. Geplant, noch nicht gebaut; der autonome Betrieb bleibt aus, bis die Sicherheitsprüfungen bestanden sind.',
    },
    layout: 'text',
    tags: ['agents', 'simulation', 'llm'],
    project: 'Agent-Office-private',
  },

  // ── In progress ────────────────────────────────────────────────────────
  {
    id: 'qlink-zone-and-assets',
    status: 'now',
    when: { en: 'Step 1, now', de: 'Schritt 1, jetzt' },
    title: { en: 'QLink: the Zone and working assets', de: 'QLink: die Zone und funktionierende Assets' },
    text: {
      en: 'The Exclusion Zone is being built, together with the assets it needs. Each one is made to work: doors open, vehicles drive, devices and tools can be used.',
      de: 'Die Sperrzone entsteht, zusammen mit den Assets, die sie braucht. Jedes davon wird funktionsfähig gemacht: Türen gehen auf, Fahrzeuge fahren, Geräte und Werkzeuge lassen sich benutzen.',
    },
    layout: 'text',
    tags: ['qlink', 'gamedev'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-base-systems',
    status: 'now',
    when: { en: 'Step 2, now', de: 'Schritt 2, jetzt' },
    title: { en: 'QLink: base systems in worlds of their own', de: 'QLink: Grundsysteme in eigenen Welten' },
    text: {
      en: 'Medical care, combat, vehicles, water, destruction, animals, trade and NPC life are each built and tested in a separate world before they meet in the zone.',
      de: 'Medizin, Kampf, Fahrzeuge, Wasser, Zerstörung, Tiere, Handel und das Leben der NPCs werden je in einer eigenen Welt gebaut und getestet, bevor sie in der Zone zusammenkommen.',
    },
    layout: 'text',
    tags: ['qlink', 'simulation'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink',
    status: 'now',
    date: '2026-11-23',
    title: 'QLink',
    text: {
      en: 'A Rust game and simulation engine for Linux that drives the Quest 3 over USB without the Quest Link PC app. Current PC work includes the Exclusion Zone, a character editor, vehicles from boats to trains, and the simulated life of its people. USB reconnect and complete controller input remain open.',
      de: 'Eine Spiel- und Simulations-Engine in Rust für Linux, die die Quest 3 per USB ohne Quest-Link-PC-App ansteuert. Die aktuelle PC-Entwicklung umfasst die Sperrzone, einen Charakter-Editor, Fahrzeuge vom Boot bis zum Zug und das simulierte Leben der Bewohner. USB-Neuverbindung und vollständige Controller-Eingabe bleiben offen.',
    },
    layout: 'image-right',
    media: [
      { src: '/timeline/qlink-market-square.webp', alt: { en: 'Residents crossing the market square between timber-framed stalls', de: 'Bewohner überqueren den Marktplatz zwischen Fachwerkständen' } },
    ],
    tags: ['M1', 'M2', 'rust', 'linux'],
    project: 'QLink-preview',
    help: qlinkHelp,
  },
  {
    id: 'agent-office',
    status: 'now',
    date: '2026-10',
    title: { en: 'Agent Office: an office for AI coding agents', de: 'Agent Office: ein Büro für KI-Coding-Agenten' },
    text: {
      en: 'A local control plane that runs a small team of Claude Code and Codex agents, each in its own workspace with its own budget, with approvals on the phone and the team shown as an isometric pixel-art office. On top, Agent World turns the agents into residents of a small city with needs, money and free time. Private project — test versions are available on request.',
      de: 'Eine lokale Steuerzentrale für ein kleines Team aus Claude-Code- und Codex-Agenten, jeder in einem eigenen Arbeitsbereich mit eigenem Budget, mit Freigaben am Handy und dem Team als isometrischem Pixel-Art-Büro. Darüber macht Agent World die Agenten zu Bewohnern einer kleinen Stadt mit Bedürfnissen, Geld und Freizeit. Privates Projekt — Testversionen gibt es auf Anfrage.',
    },
    layout: 'text',
    tags: ['agents', 'typescript', 'pixel-art'],
    project: 'Agent-Office-private',
  },
  {
    id: 'deepvision-synthetic-data',
    status: 'planned',
    when: { en: 'Idea', de: 'Idee' },
    title: {
      en: 'DeepVision-Web × Simple-Sim: synthetic training data',
      de: 'DeepVision-Web × Simple-Sim: synthetische Trainingsdaten',
    },
    text: {
      en: 'Under consideration: use the synthetic component and defect datasets from the Simple-Sim pipeline in AIO Process Optimization to train the own component model of DeepVision-Web for better recognition.',
      de: 'Wird geprüft: die synthetischen Bauteil- und Fehler-Datensätze der Simple-Sim-Pipeline aus AIO Process Optimization nutzen, um das eigene Bauteil-Modell von DeepVision-Web für eine bessere Erkennung zu trainieren.',
    },
    layout: 'text',
    tags: ['aoi', 'synthetic-data', 'pytorch'],
    project: 'DeepVision-Web-private',
    mentions: ['A-AIO-process-optimization-and-training'],
  },
  {
    id: 'aio-photoreal-rendering',
    status: 'now',
    date: '2026-11-06',
    title: {
      en: 'AIO Process Optimization: photoreal rendering for synthetic PCB data',
      de: 'AIO Process Optimization: fotorealistisches Rendering für synthetische Leiterplatten-Daten',
    },
    text: {
      en: 'Simple-Sim now renders its synthetic component and defect images photorealistically instead of as flat vector shapes. Still in progress, but the results already look good. Next, the renders go into real datasets to measure whether the main models trained on real data get better or worse — and to train them on specific weak spots.',
      de: 'Simple-Sim rendert seine synthetischen Bauteil- und Fehlerbilder jetzt fotorealistisch statt als flache Vektorformen. Noch in Arbeit, aber die Ergebnisse sind schon gut. Als Nächstes fließen die Renderings in echte Datensätze ein, um zu messen, ob die Hauptmodelle der echten Datensätze dadurch besser oder schlechter werden — und um sie gezielt auf Schwachstellen zu trainieren.',
    },
    body: {
      en: 'The new photoreal style is calibrated against photos of real assembled production boards: solder-mask colour, copper traces and vias under the mask, silkscreen, neighbouring parts, metallic solder joints, IC bodies with laser marking and shadows. A camera model adds lens blur, uneven lighting and sensor noise so the images stop looking vector-sharp. Residue such as flux, contamination and patch wires is placed outside the inspected part, so the model learns to ignore it.\n\nThe defect classes stay the same — missing, misaligned, tombstone, solder bridge, corner lift, and new: solder balls and excess solder. The picture shows resistors, QFN and SOIC packages and SOT-23 transistors, each with good and faulty samples.\n\nThe next step is the real test: mixing the renders into real datasets and measuring with a sim-to-real comparison whether the main models improve or degrade, then generating data for the defects they still miss.',
      de: 'Der neue Fotorealismus-Stil ist an Fotos echter bestückter Serienplatinen kalibriert: Lötstopplack-Farbe, Kupferbahnen und Vias unter dem Lack, Bestückungsdruck, Nachbarbauteile, metallische Lötstellen, IC-Gehäuse mit Laserbeschriftung und Schatten. Ein Kameramodell ergänzt Unschärfe, ungleichmäßige Beleuchtung und Sensorrauschen, damit die Bilder nicht mehr vektorscharf wirken. Rückstände wie Flussmittel, Verschmutzung und Patchdrähte liegen immer außerhalb des geprüften Bauteils, so lernt das Modell, sie zu ignorieren.\n\nDie Fehlerklassen bleiben gleich — fehlend, verschoben, Tombstone, Lötbrücke, angehobene Ecke, und neu: Lotkugeln und zu viel Lot. Im Bild sind Widerstände, QFN- und SOIC-Gehäuse sowie SOT-23-Transistoren zu sehen, jeweils mit guten und fehlerhaften Beispielen.\n\nDer nächste Schritt ist der echte Test: die Renderings in echte Datensätze mischen und mit einem Sim-to-Real-Vergleich messen, ob die Hauptmodelle besser oder schlechter werden, und dann gezielt Daten für die Fehler erzeugen, die sie noch übersehen.',
    },
    layout: 'image-right',
    media: [
      {
        src: '/timeline/aio-photoreal-rendering.webp',
        alt: {
          en: 'Grid of 30 photoreal synthetic PCB renders: chip resistors, QFN and SOIC ICs and SOT-23 transistors, some missing, shifted, rotated or tombstoned',
          de: 'Raster aus 30 fotorealistischen synthetischen Leiterplatten-Renderings: Chip-Widerstände, QFN- und SOIC-ICs und SOT-23-Transistoren, teils fehlend, verschoben, verdreht oder als Tombstone',
        },
        caption: { en: 'Synthetic renders, good and defective', de: 'Synthetische Renderings, gut und fehlerhaft' },
        fit: 'contain',
      },
    ],
    tags: ['synthetic-data', 'rendering', 'aoi'],
    project: 'A-AIO-process-optimization-and-training',
  },
  {
    id: 'deepvision-simpleaoi-first-run',
    series: 'deepvision-inspection',
    status: 'done',
    date: '2026-10-23',
    title: {
      en: 'DeepVision-Web: SimpleAOI finds 30 of 30 faults on 240 boards',
      de: 'DeepVision-Web: SimpleAOI findet 30 von 30 Fehlern auf 240 Platinen',
    },
    text: {
      en: 'First productive run of the new SimpleAOI mode: it analysed the assembly photos of 240 boards for missing parts such as standoffs, screws and batteries. All 30 faults were found and marked in the picture, so nothing slipped through. Private project — only occasional previews.',
      de: 'Erster produktiver Einsatz des neuen SimpleAOI-Modus: Er hat die Montagefotos von 240 Platinen auf fehlende Teile wie Bolzen, Schrauben und Batterien geprüft. Alle 30 Fehler wurden gefunden und im Bild markiert, es ist also nichts durchgerutscht. Privates Projekt — nur vereinzelte Einblicke.',
    },
    body: {
      en: 'SimpleAOI compares each assembly photo with the expected parts and flags what is missing. In the picture, the battery holder is flagged red and three mounting points (MT1, MT5, MT8) are marked “missing”, while the parts that are present are framed green.',
      de: 'SimpleAOI vergleicht jedes Montagefoto mit den erwarteten Teilen und markiert, was fehlt. Im Bild ist der Batteriehalter rot umrahmt und drei Befestigungspunkte (MT1, MT5, MT8) sind als „missing“ markiert, vorhandene Teile sind grün umrahmt.',
    },
    layout: 'image-right',
    media: [
      {
        src: '/timeline/deepvision-simpleaoi-first-run.webp',
        alt: {
          en: 'DeepVision-Web in SimpleAOI mode: a circuit board photo with a missing battery and missing mounting points outlined in red, present parts in green',
          de: 'DeepVision-Web im SimpleAOI-Modus: Platinenfoto mit fehlender Batterie und fehlenden Befestigungspunkten rot umrandet, vorhandene Teile grün',
        },
        caption: { en: 'Missing parts flagged in red', de: 'Fehlende Teile rot markiert' },
        fit: 'contain',
      },
    ],
    tags: ['aoi', 'simpleaoi', 'inspection'],
    project: 'DeepVision-Web-private',
  },
  {
    id: 'deepvision-update-2026-10-15-bridges',
    series: 'deepvision-inspection',
    status: 'done',
    date: '2026-10-15T20:00',
    title: { en: 'DeepVision-Web: solder bridges are found better', de: 'DeepVision-Web: Lötbrücken werden besser erkannt' },
    text: {
      en: 'Solder bridges are still the weakest kind of defect, but the new model finds them much better thanks to real examples. Of 133 defects that had no type yet, 59 were solder bridges, so the second test board now has 52 bridges on the top side instead of 15 and 20 on the bottom instead of 6, and the figures per defect type finally mean something. Private project — only occasional previews.',
      de: 'Lötbrücken sind weiter die schwächste Fehlerart, aber das neue Modell findet sie dank echter Beispiele deutlich besser. Von 133 Fehlern, die noch keine Art hatten, waren 59 Lötbrücken, die zweite Testplatine hat damit oben 52 statt 15 Brücken und unten 20 statt 6, und die Zahlen je Fehlerart sind erst jetzt aussagekräftig. Privates Projekt — nur vereinzelte Einblicke.',
    },
    body: {
      en: 'One step back: missing parts on the bottom side drop from 53 % to 33 %, but with only 15 cases that is not reliable yet. Next: more real bridge examples.',
      de: 'Ein Rückschritt: Fehlende Bauteile unten fallen von 53 % auf 33 %, bei nur 15 Fällen ist das aber noch nicht belastbar. Als Nächstes: weitere echte Brücken-Beispiele.',
    },
    tables: [
      {
        caption: { en: 'Share of defects found at 5 % false alarms', de: 'Anteil gefundener Fehler bei 5 % Fehlalarm' },
        columns: [
          { en: 'Defect type', de: 'Fehlerart' },
          { en: 'Cases', de: 'Fälle' },
          { en: 'Old model', de: 'Altes Modell' },
          { en: 'New model', de: 'Neues Modell' },
        ],
        rows: [
          [{ en: 'Top, all defects', de: 'Oben, alle Fehler' }, '120', '64 %', '81 %'],
          [{ en: 'Top, solder bridges', de: 'Oben, Lötbrücken' }, '52', '44 %', '67 %'],
          [{ en: 'Top, missing parts', de: 'Oben, fehlende Bauteile' }, '38', '71 %', '92 %'],
          [{ en: 'Top, rotated parts', de: 'Oben, verdrehte Bauteile' }, '20', '100 %', '100 %'],
          [{ en: 'Bottom, solder bridges', de: 'Unten, Lötbrücken' }, '20', '30 %', '65 %'],
          [{ en: 'Bottom, missing parts', de: 'Unten, fehlende Bauteile' }, '15', '53 %', '33 %'],
        ],
        note: {
          en: 'Measured on a board the model never saw in training.',
          de: 'Gemessen an einer Platine, die im Training nie vorkam.',
        },
      },
    ],
    layout: 'text',
    tags: ['aoi', 'ai', 'evaluation'],
    project: 'DeepVision-Web-private',
  },
  {
    id: 'deepvision-update-2026-10-15',
    series: 'deepvision-inspection',
    status: 'done',
    date: '2026-10-15',
    title: { en: 'DeepVision-Web: AI inspection on an unseen board', de: 'DeepVision-Web: KI-Prüfung an einer unbekannten Platine' },
    text: {
      en: 'The AI inspection now spots defects well on a board it has never seen: AUC 0.96 on the top side, 0.88 on the bottom. On the top, averaged over two photos, it finds 80 % of the defects at 4.7 % false alarms; the bottom is weaker, mostly at through-hole solder joints and empty pads. That is not yet enough for a verdict of its own, so the AI still only reports a “suspicion”. Averaging several photos of the same board helps most (false alarms from 15 % with one photo to 6.5 % with five); online datasets, more training data or larger crops did not. Next: a third prepared board, a model for through-hole joints and measurements on the phone. Private project — only occasional previews.',
      de: 'Die KI-Prüfung erkennt Fehler auf einer Platine, die sie nie gesehen hat, inzwischen gut: AUC 0,96 auf der Oberseite, 0,88 auf der Unterseite. Oben findet sie im Mittel über zwei Fotos 80 % der Fehler bei 4,7 % Fehlalarm; unten ist sie schwächer, vor allem an THT-Lötstellen und leeren Pads. Für ein eigenes Urteil reicht das noch nicht, die KI meldet deshalb weiter nur „Verdacht“. Am meisten hilft es, mehrere Fotos derselben Platine zu mitteln (Fehlalarm von 15 % mit einem Foto auf 6,5 % mit fünf); Online-Datensätze, mehr Trainingsdaten oder größere Ausschnitte brachten nichts. Als Nächstes: eine dritte präparierte Platine, ein Modell für THT-Lötstellen und Messungen am Handy. Privates Projekt — nur vereinzelte Einblicke.',
    },
    layout: 'text',
    tags: ['aoi', 'ai', 'evaluation'],
    project: 'DeepVision-Web-private',
  },
  {
    id: 'deepvision-update-2026-10-13',
    status: 'done',
    date: '2026-10-13T21:00',
    title: { en: 'DeepVision-Web: project update', de: 'DeepVision-Web: Projekt-Update' },
    text: {
      en: 'The board pose now comes from the mounting holes: pins are off by 0.03 mm instead of 0.75 mm, and hard, dark photos fall back on the holes too. “Empty” crops turned out to be test points and fiducials, which are now left out. The autopilot’s first report: very good on known defects, not yet on phone photos. Private project — only occasional previews.',
      de: 'Die Lage der Platine kommt jetzt aus den Befestigungsbohrungen: Pins liegen 0,03 mm statt 0,75 mm daneben, und auch schwierige, dunkle Fotos greifen darauf zurück. „Leere“ Ausschnitte waren Prüfpunkte und Passmarken, die jetzt ausgenommen sind. Der erste Bericht des Autopiloten: sehr gut bei bekannten Fehlern, bei Handyfotos noch nicht. Privates Projekt — nur vereinzelte Einblicke.',
    },
    layout: 'text',
    tags: ['calibration', 'aoi', 'opencv'],
    project: 'DeepVision-Web-private',
  },
  {
    id: 'deepvision-aoi-autopilot',
    status: 'now',
    date: '2026-10-13T17:30',
    title: {
      en: 'DeepVision-Web: an AOI autopilot that tests and tunes itself',
      de: 'DeepVision-Web: ein AOI-Autopilot, der sich selbst prüft und nachstellt',
    },
    text: {
      en: 'New plan: instead of me checking photos by hand, an autopilot runs phone photos, videos and scans through the real app, checks whether each component box really sits on its part, rates the crops and then tunes thresholds, references and the dataset itself. Only a few labels from the phone are still up to me. Private project — only occasional previews.',
      de: 'Neuer Plan: Statt dass ich Fotos von Hand durchsehe, schickt ein Autopilot Handyfotos, Videos und Scans durch die echte App, prüft, ob jeder Bauteilrahmen wirklich auf seinem Bauteil sitzt, bewertet die Crops und stellt danach Schwellen, Referenzen und den Datensatz selbst nach. Von mir kommen nur noch ab und zu ein paar Labels vom Handy. Privates Projekt — nur vereinzelte Einblicke.',
    },
    body: {
      en: 'Where it started: on slightly tilted phone photos the component boxes often did not sit exactly on the parts. One pose for the whole board cannot follow the lens, the angle or a bent board, so a crop confirmed as OK sometimes showed bare board instead of the component. That gets a local correction field, and the fit of every crop is measured against a reference scan.\n\nFrom there it grows into a loop: run the images, measure the fit (green, yellow or red per image), rate the crops, tune, and check again. A new database of top and bottom photos with good parts and real defects helps, and for the first time it gives the bottom side a dataset of its own.\n\nNothing is adopted blindly. Every change has to pass a regression first: simulated phone photos with tilt, lens distortion, a bent board, blur and changing light, where the true position of every part is known; real photos; a set of confirmed defects and false alarms; and the labels from the phone. Only then does the autopilot write new thresholds and references, and I get the report afterwards.\n\nWhat counts as a defect: a missing or wrong part, an offset or rotated one, solder defects and foreign objects. A part that sits off by a quarter of its pad width or more counts as offset. A run takes up to about 15 minutes and starts when I ask for it. The plan is written; the building comes next, step by step.',
      de: 'Angefangen hat es so: Auf leicht schrägen Handyfotos saßen die Bauteilrahmen oft nicht genau auf den Bauteilen. Eine einzige Pose für die ganze Platine kann Objektiv, Schräglage oder eine durchgebogene Platine nicht abbilden, also zeigte ein als OK bestätigter Crop manchmal leere Platine statt Bauteil. Dafür kommt ein lokales Korrekturfeld, und der Sitz jedes Crops wird gegen einen Referenzscan gemessen.\n\nDaraus wird ein Kreislauf: Bilder durchlaufen lassen, Sitz messen (grün, gelb oder rot je Bild), Crops bewerten, nachstellen, wieder prüfen. Dabei hilft eine neue Datenbank mit Fotos von Ober- und Unterseite, mit guten Bauteilen und echten Fehlern. Die Unterseite bekommt so zum ersten Mal einen eigenen Datensatz.\n\nÜbernommen wird nichts blind. Jede Änderung muss vorher durch eine Regression: künstliche Handyfotos mit Schräglage, Verzeichnung, durchgebogener Platine, Unschärfe und wechselndem Licht, bei denen die wahre Lage jedes Bauteils bekannt ist; echte Fotos; ein Satz bestätigter Fehler und Fehlalarme; und die Labels vom Handy. Erst dann schreibt der Autopilot neue Schwellen und Referenzen, und ich bekomme den Bericht danach.\n\nAls Fehler zählen: fehlendes oder falsches Bauteil, versetzt oder verdreht, Lötfehler und Fremdkörper. Wer um ein Viertel der Pad-Breite oder mehr daneben sitzt, gilt als versetzt. Ein Lauf dauert bis etwa 15 Minuten und startet, wenn ich ihn anstoße. Der Plan steht, gebaut wird als Nächstes, Schritt für Schritt.',
    },
    layout: 'text',
    tags: ['aoi', 'autopilot', 'computer-vision'],
    project: 'DeepVision-Web-private',
  },
  {
    id: 'deepvision-smooth-tracking',
    series: 'deepvision-tracking',
    status: 'now',
    date: '2026-10-12T21:00',
    title: {
      en: 'DeepVision-Web: tracking without the stutter',
      de: 'DeepVision-Web: Tracking ohne Ruckeln',
    },
    text: {
      en: 'On the phone the anchors now work while tracking: about 19 poses a second, the overlay visible in three of four frames, corrections of 1.5 to 14 px. The slight stutter left comes from the anchor search every two seconds; next is a cheaper feature search for it. Private project — only occasional previews.',
      de: 'Am Handy funktionieren die Anker jetzt im Track: rund 19 Posen pro Sekunde, das Overlay in drei von vier Bildern sichtbar, Korrekturen von 1,5 bis 14 px. Das restliche leichte Ruckeln kommt von der Ankersuche alle zwei Sekunden; als Nächstes eine billigere Merkmalssuche dafür. Privates Projekt — nur vereinzelte Einblicke.',
    },
    layout: 'image-right',
    media: [
      {
        src: '/timeline/deepvision-smooth-tracking.webp',
        alt: {
          en: 'DeepVision-Web at 16× zoom on a circuit board: four components framed while tracking, with camera and tracking rates in the corner',
          de: 'DeepVision-Web bei 16-fachem Zoom auf einer Platine: vier Bauteile im Track umrahmt, in der Ecke Kamera- und Tracking-Raten',
        },
        caption: { en: 'Tracking at 16×', de: 'Tracking bei 16×' },
        fit: 'contain',
      },
    ],
    tags: ['tracking', 'opencv', 'webassembly'],
    project: 'DeepVision-Web-private',
  },
  {
    id: 'deepvision-fastaoi',
    series: 'deepvision-tracking',
    status: 'now',
    date: '2026-10',
    title: { en: 'DeepVision-Web: FastAOI with Deep Zoom', de: 'DeepVision-Web: FastAOI mit Deep Zoom' },
    text: {
      en: 'Working on FastAOI: a fast automatic optical inspection built on the stabilized Deep Zoom mode of DeepVision-Web. The board is evaluated automatically, cell by cell, and every component is judged by a model of its own. Private project — only occasional previews.',
      de: 'Arbeit am FastAOI: eine schnelle automatische optische Inspektion auf Basis des stabilisierten Deep-Zoom-Modus von DeepVision-Web. Die Platine wird automatisch Zelle für Zelle ausgewertet, jedes Bauteil von einem eigenen Modell beurteilt. Privates Projekt — nur vereinzelte Einblicke.',
    },
    layout: 'text',
    tags: ['aoi', 'computer-vision', 'webassembly'],
    project: 'DeepVision-Web-private',
  },
  {
    id: 'local-ai',
    status: 'now',
    date: '2026-10',
    title: { en: 'Local AI: ARIS, FLUID', de: 'Lokale KI: ARIS, FLUID' },
    text: {
      en: 'ARIS is a self-hosted AI agent with voice output and tool support.',
      de: 'ARIS ist ein selbst gehosteter KI-Agent mit Sprachausgabe und Werkzeugen.',
    },
    layout: 'text',
    tags: ['llm', 'agents'],
  },

  // ── Done ───────────────────────────────────────────────────────────────
  {
    id: 'deepvision-deep-zoom',
    series: 'deepvision-tracking',
    status: 'done',
    date: '2026-10-12',
    title: { en: 'DeepVision-Web: Deep Zoom with stabilized tracking works', de: 'DeepVision-Web: Deep Zoom mit stabilisiertem Tracking funktioniert' },
    text: {
      en: 'Zooming into a single component now holds steady: tracking keeps the board in place, even with a shaky hand. It is the base FastAOI builds on. Private project — only occasional previews.',
      de: 'Das Heranzoomen an ein einzelnes Bauteil bleibt jetzt ruhig: Das Tracking hält die Platine fest, auch aus der freien Hand. Darauf baut FastAOI auf. Privates Projekt — nur vereinzelte Einblicke.',
    },
    layout: 'text',
    tags: ['computer-vision', 'webassembly'],
    project: 'DeepVision-Web-private',
  },
  {
    id: 'po7-640-linux-control-center',
    status: 'done',
    date: '2026-11-28',
    title: {
      en: 'PO7-640 Linux Control Center: initial release',
      de: 'PO7-640 Linux Control Center: erste Veröffentlichung',
    },
    text: {
      en: 'Fan, temperature and RGB lighting control on Linux for the Acer Predator Orion 7000 (PO7-640). Version 0.1.0 is out as open source under the GPL.',
      de: 'Lüfter-, Temperatur- und RGB-Lichtsteuerung unter Linux für den Acer Predator Orion 7000 (PO7-640). Version 0.1.0 ist als Open Source unter der GPL erschienen.',
    },
    body: {
      en: 'On this desktop the usual Linux tools find no fans: its ITE IT8637E Super I/O is in no kernel driver, and Acer’s Linux drivers target the laptops. The release contains a hwmon kernel module with four fan channels and four temperatures that works with sensors and fancontrol, the po7ctl command-line tool with fan groups, and the Qt 6 interface po7cc for the six lighting zones and the fan setpoints.\n\nIf the driver stops, the firmware takes fan control back within seconds. So far it has been tested on one machine, so reports from other PO7-640 units and BIOS versions are very welcome.',
      de: 'Auf diesem Desktop finden die üblichen Linux-Werkzeuge keine Lüfter: Sein ITE-IT8637E-Super-I/O steht in keinem Kernel-Treiber, und Acers Linux-Treiber zielen auf die Laptops. Die Veröffentlichung enthält ein hwmon-Kernelmodul mit vier Lüfterkanälen und vier Temperaturen, das mit sensors und fancontrol funktioniert, das Kommandozeilenwerkzeug po7ctl mit Lüftergruppen und die Qt-6-Oberfläche po7cc für die sechs Lichtzonen und die Lüfter-Sollwerte.\n\nFällt der Treiber aus, übernimmt die Firmware die Lüfter innerhalb von Sekunden wieder. Bisher ist alles auf einem Rechner getestet, deshalb sind Berichte von weiteren PO7-640 und BIOS-Versionen sehr willkommen.',
    },
    layout: 'gallery',
    media: [
      { src: '/timeline/po7-640-lighting.webp', alt: { en: 'po7cc lighting tab: six zones on a chassis schematic with colour palette and effects', de: 'po7cc-Reiter Beleuchtung: sechs Zonen auf einem Gehäuseschema mit Farbpalette und Effekten' } },
      { src: '/timeline/po7-640-fans.webp', alt: { en: 'po7cc fans tab: temperatures, setpoints, live PWM and fan speeds', de: 'po7cc-Reiter Lüfter: Temperaturen, Sollwerte, aktuelle PWM und Drehzahlen' } },
    ],
    tags: ['linux', 'kernel-module', 'hwmon', 'qt6'],
    project: 'PO7-640-Linux-Control-Center',
    links: [
      { label: { en: 'Release v0.1.0', de: 'Release v0.1.0' }, href: 'https://github.com/arn-c0de/PO7-640-Linux-Control-Center/releases/tag/v0.1.0' },
    ],
    help: {
      areas: [
        { en: 'Hardware reports from other PO7-640 units and BIOS versions', de: 'Hardware-Berichte von weiteren PO7-640 und BIOS-Versionen' },
        { en: 'Testing on related Predator Orion desktops', de: 'Tests auf verwandten Predator-Orion-Desktops' },
      ],
      href: 'https://github.com/arn-c0de/PO7-640-Linux-Control-Center/discussions/categories/hardware-reports',
    },
  },
  {
    id: 'qlink-arena-wars-market-crossroads',
    series: 'qlink-worlds',
    status: 'done',
    date: '2026-11-28',
    title: {
      en: 'QLink: Arena wars and Market Crossroads residents',
      de: 'QLink: Arena-Schlachten und die Bewohner von Market Crossroads',
    },
    text: {
      en: 'Whole battles in the arena: shield walls, pike blocks and archery lines of up to 50 against 50 simulated NPCs. Market Crossroads is now lived in by named residents who trade, work and keep watch.',
      de: 'Ganze Schlachten in der Arena: Schildwälle, Pikenblöcke und Bogenschützenlinien mit bis zu 50 gegen 50 simulierten NPCs. In Market Crossroads leben jetzt Bewohner mit Namen, die handeln, arbeiten und Wache halten.',
    },
    body: {
      en: 'The arena stages 17 authored wars in four groups: mixed wars, one weapon a side, matchups such as pikes against shields, and armour or skill against the same mix. Every fighter is an NPC in the shared simulation with its own weapon, armour and morale. The images show six of them a few seconds after the start, as the lines meet.\n\nIn Market Crossroads, residents follow their day of work, meals, rest and patrols. A merchant greets customers and shows his goods, and missions send armed intruders to the town watch. All images are offline Vulkan renders on the PC.',
      de: 'Die Arena bietet 17 vorbereitete Schlachten in vier Gruppen: gemischte Heere, eine Waffe pro Seite, Duelle wie Piken gegen Schilde sowie Rüstung oder Können bei gleicher Aufstellung. Jeder Kämpfer ist ein NPC in der gemeinsamen Simulation mit eigener Waffe, Rüstung und Moral. Die Bilder zeigen sechs davon wenige Sekunden nach dem Start, wenn die Linien aufeinandertreffen.\n\nIn Market Crossroads folgen die Bewohner ihrem Tag aus Arbeit, Mahlzeiten, Ruhe und Patrouillen. Ein Händler begrüßt Kunden und zeigt seine Waren, und Missionen schicken bewaffnete Eindringlinge zur Stadtwache. Alle Bilder sind Offline-Vulkan-Renders am PC.',
    },
    layout: 'gallery',
    media: [
      { src: '/timeline/qlink-arena-war-pikes-against-shields.webp', alt: { en: 'A red pike block levels its shafts into a blue shield wall', de: 'Ein roter Pikenblock senkt seine Schäfte gegen einen blauen Schildwall' } },
      { src: '/timeline/qlink-arena-war-shield-wall.webp', alt: { en: 'Two shield walls meet with longswords behind and archers on the flanks', de: 'Zwei Schildwälle treffen aufeinander, Langschwerter dahinter, Bogenschützen an den Flanken' } },
      { src: '/timeline/qlink-arena-war-great-shield-wall.webp', alt: { en: 'A hundred shield bearers in mail locked across the sand', de: 'Hundert Schildträger in Kettenhemden ineinander verkeilt' } },
      { src: '/timeline/qlink-arena-war-push-of-pike.webp', alt: { en: 'Two pike walls in gambesons push into each other', de: 'Zwei Pikenwände in Gambesons drängen gegeneinander' } },
      { src: '/timeline/qlink-arena-war-archery-battle.webp', alt: { en: 'Longbowmen in two lines loosing across the arena', de: 'Langbogenschützen in zwei Linien schießen quer durch die Arena' } },
      { src: '/timeline/qlink-arena-war-pitched-battle.webp', alt: { en: 'Shields, longswords and archers of both sides mixed in the centre', de: 'Schilde, Langschwerter und Bogenschützen beider Seiten in der Mitte' } },
      { src: '/timeline/qlink-market-square.webp', alt: { en: 'Residents crossing the market square between timber-framed stalls', de: 'Bewohner überqueren den Marktplatz zwischen Fachwerkständen' } },
      { src: '/timeline/qlink-market-merchant-greeting.webp', alt: { en: 'The merchant greets a customer behind bread and jugs', de: 'Der Händler begrüßt hinter Brot und Krügen einen Kunden' } },
    ],
    tags: ['rust', 'simulation', 'worlds', 'npc'],
    project: 'QLink-preview',
    links: [
      { label: { en: 'Full preview gallery', de: 'Vollständige Preview-Galerie' }, href: 'https://github.com/arn-c0de/QLink-preview#gallery' },
    ],
  },
  {
    id: 'qlink-arena-biomes-no-mans-land',
    series: 'qlink-worlds',
    status: 'done',
    date: '2026-11-23',
    title: {
      en: 'QLink: Arena duels, Biomes trails and No Man’s Land',
      de: 'QLink: Arena-Duelle, Biomes-Waldwege und No Man’s Land',
    },
    text: {
      en: 'Three worlds in the PC preview: NPCs duel in the Arena, footsteps press into the muddy Biomes trail, and simulated mortar impacts throw up earth in No Man’s Land.',
      de: 'Drei Welten in der PC-Vorschau: NPCs duellieren sich in der Arena, Schritte hinterlassen Abdrücke auf dem matschigen Biomes-Waldweg und simulierte Mörsereinschläge werfen in No Man’s Land Erde auf.',
    },
    body: {
      en: 'The Arena supports swords, shields, unarmed fighting and archery. Biomes connects meadows, woods, heath and water with trails and ten named starting points. In No Man’s Land, two NPC teams fight across trenches and capture points. The new images come from offline PC renders.',
      de: 'Die Arena bietet Schwerter, Schilde, waffenlosen Kampf und Bogenschießen. In Biomes verbinden Pfade Wiesen, Wälder, Heide und Gewässer. Zehn benannte Startpunkte führen in die verschiedenen Landschaften. In No Man’s Land kämpfen zwei NPC-Teams um Schützengräben und Kontrollpunkte. Die neuen Bilder wurden offline am PC gerendert.',
    },
    layout: 'gallery',
    media: [
      { src: '/timeline/qlink-biomes-mud-footprints.webp', alt: { en: 'Footprints in the rain-soaked Biomes woodland trail', de: 'Fußabdrücke auf dem regennassen Biomes-Waldweg' } },
      { src: '/timeline/qlink-arena-npc-overhead-guard.webp', alt: { en: 'Two NPCs raising their longswords in the arena', de: 'Zwei NPCs heben in der Arena ihre Langschwerter' } },
      { src: '/timeline/qlink-no-mans-land-mortar-earth.webp', alt: { en: 'Earth thrown up by a simulated mortar impact', de: 'Aufgeworfene Erde nach einem simulierten Mörsereinschlag' } },
      { src: '/timeline/qlink-biomes-overview.webp', alt: { en: 'Aerial view of the Biomes lake and woodland', de: 'Luftaufnahme des Sees und der Wälder in Biomes' } },
    ],
    tags: ['rust', 'simulation', 'worlds', 'npc'],
    project: 'QLink-preview',
    links: [
      { label: { en: 'Full preview gallery', de: 'Vollständige Preview-Galerie' }, href: 'https://github.com/arn-c0de/QLink-preview#gallery' },
    ],
  },
  {
    id: 'qlink-aircraft',
    status: 'done',
    date: '2026-10-19',
    title: {
      en: 'QLink: first aircraft simulation with three test models and dynamic weather',
      de: 'QLink: erste Flugzeugsimulation mit drei Testmodellen und dynamischem Wetter',
    },
    text: {
      en: 'The aircraft simulation is taking shape. This early preview shows three test aircraft, jets and a Cessna, flying in the simulated world, with changing weather and a first rain simulation. The focus is on the aircraft models, the flight environment and the weather. Very early; aircraft, flight model and weather are still work in progress.',
      de: 'Die Flugzeugsimulation nimmt Form an. Diese frühe Vorschau zeigt drei Testflugzeuge, Jets und eine Cessna, die durch die simulierte Welt fliegen, dazu wechselndes Wetter und eine erste Regensimulation. Im Fokus stehen die Flugzeugmodelle, die Flugumgebung und das Wetter. Sehr früh; Flugzeuge, Flugmodell und Wetter sind noch in Arbeit.',
    },
    layout: 'image-left',
    media: [
      {
        youtube: 'https://www.youtube.com/watch?v=AFjYhrOw-Ys',
        title: {
          en: 'QLink: first aircraft simulation and dynamic weather (early preview)',
          de: 'QLink: erste Flugzeugsimulation und dynamisches Wetter (frühe Vorschau)',
        },
      },
    ],
    tags: ['aircraft', 'flight-simulation', 'weather', 'rust'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-shoothouse',
    status: 'done',
    date: '2026-10-11T20:00',
    title: {
      en: 'QLink: shoothouse run with new movement, NPCs, fear and stamina',
      de: 'QLink: Shoothouse-Lauf mit neuem Movement, NPCs, Angst und Stamina',
    },
    text: {
      en: 'A cut run through the shoothouse: reworked movement, NPCs that act on their own, first sounds, a fear system the NPCs react to, and stamina. All early; values, animations and sounds will keep changing. The video is age-restricted (18+) on YouTube because of the gore simulation.',
      de: 'Ein zusammengeschnittener Lauf durchs Shoothouse: überarbeitetes Movement, NPCs, die selbst handeln, erste Sounds, ein Angstsystem, auf das die NPCs reagieren, und Stamina. Alles noch früh; Werte, Animationen und Sounds ändern sich weiter. Das Video ist auf YouTube ab 18 freigegeben, wegen der Gore-Simulation.',
    },
    layout: 'image-left',
    media: [
      {
        youtube: 'https://youtu.be/ugbmEdZKVCA',
        title: { en: 'QLink shoothouse run', de: 'QLink-Shoothouse-Lauf' },
        ageRestricted: true,
      },
    ],
    tags: ['shoothouse', 'npc', 'movement', 'audio', 'rust'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-weather-sound',
    series: 'qlink-weather',
    status: 'done',
    date: '2026-10-11T17:00',
    title: {
      en: 'QLink: rain, wind and thunder now have sound',
      de: 'QLink: Regen, Wind und Gewitter jetzt mit Sound',
    },
    text: {
      en: 'The weather now has sound: rain, wind and thunder follow it as it changes, from a clear sky to a full thunderstorm. These are simple first sounds; they will be expanded step by step.',
      de: 'Das Wetter hat jetzt Sound: Regen, Wind und Gewitter folgen ihm, wenn es umschlägt, vom klaren Himmel bis zum Gewitter. Es sind einfache erste Sounds; sie werden Schritt für Schritt erweitert.',
    },
    layout: 'image-right',
    media: [
      {
        youtube: 'https://www.youtube.com/watch?v=gfXezigydU0',
        title: { en: 'QLink weather with sound', de: 'QLink-Wetter mit Sound' },
      },
    ],
    tags: ['weather', 'audio', 'sound-design', 'rust'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-weather',
    series: 'qlink-weather',
    status: 'done',
    date: '2026-10-11T12:00',
    title: {
      en: 'QLink: clear sky to thunderstorm, and FLUID waves',
      de: 'QLink: von klarem Himmel bis Gewitter, dazu FLUID-Wellen',
    },
    text: {
      en: 'QLink now has dynamic weather: the sky moves from clear to a full thunderstorm in real time. The video also shows the new FLUID wave system and a short look at the editor.',
      de: 'QLink hat jetzt dynamisches Wetter: Der Himmel wechselt in Echtzeit von klar bis zum Gewitter. Das Video zeigt außerdem das neue FLUID-Wellensystem und einen kurzen Blick in den Editor.',
    },
    layout: 'image-left',
    media: [
      {
        youtube: 'https://www.youtube.com/watch?v=nk8gpHifNbc',
        title: { en: 'QLink weather and FLUID waves', de: 'QLink-Wetter und FLUID-Wellen' },
      },
    ],
    tags: ['weather', 'fluid', 'editor', 'rust'],
    project: 'QLink-preview',
  },
  {
    id: 'agent-office-start',
    status: 'done',
    date: '2026-09-27',
    title: { en: 'Agent Office: started', de: 'Agent Office: gestartet' },
    text: {
      en: 'First commit of Agent Office, a private control plane for AI coding agents: one session per agent, isolated Git worktrees, budgets and approvals before anything risky runs.',
      de: 'Erster Commit von Agent Office, einer privaten Steuerzentrale für KI-Coding-Agenten: eine Sitzung pro Agent, isolierte Git-Worktrees, Budgets und Freigaben, bevor etwas Riskantes läuft.',
    },
    layout: 'text',
    tags: ['agents', 'typescript'],
    project: 'Agent-Office-private',
  },
  {
    id: 'qlink-feasibility',
    status: 'done',
    date: '2026-09-26',
    title: { en: 'QLink: first picture on the Quest 3', de: 'QLink: erstes Bild auf der Quest 3' },
    text: {
      en: 'First commit, and within a day of native work: connection, head tracking and a displayed video stream over USB — without the Quest Link PC app, on one Quest 3.',
      de: 'Erster Commit und innerhalb eines Tages nativer Arbeit: Verbindung, Kopf-Tracking und ein angezeigter Videostream per USB — ohne Quest-Link-PC-App, auf einer Quest 3.',
    },
    layout: 'text',
    tags: ['M0', 'usb', 'hevc'],
    project: 'QLink-preview',
  },
  {
    id: 'website-redesign',
    status: 'done',
    date: '2026-10-11',
    title: { en: 'Website redesign', de: 'Website-Redesign' },
    text: {
      en: 'New layout, one colour system for light and dark, a full German translation and this timeline.',
      de: 'Neues Layout, ein Farbsystem für hell und dunkel, eine vollständige deutsche Übersetzung und dieser Zeitstrahl.',
    },
    layout: 'gallery',
    media: [
      {
        video: '/timeline/website-walkthrough.webm',
        title: { en: 'A walk through the new site', de: 'Ein Rundgang durch die neue Seite' },
        caption: { en: 'Overview, timeline and stack', de: 'Übersicht, Zeitstrahl und Stack' },
        poster: '/timeline/website-overview.webp',
      },
      {
        src: '/timeline/website-overview.webp',
        alt: { en: 'The new overview page', de: 'Die neue Übersichtsseite' },
        caption: { en: 'Overview', de: 'Übersicht' },
        fit: 'cover',
      },
      {
        src: '/timeline/website-stack.webp',
        alt: { en: 'Activity chart and project timeline', de: 'Aktivitätsdiagramm und Projektzeitleiste' },
        caption: { en: 'Stack tab', de: 'Stack-Tab' },
        fit: 'cover',
      },
    ],
    tags: ['nextjs', 'react', 'typescript'],
    project: 'website',
  },
  {
    id: 'zombieescape',
    status: 'done',
    date: '2026-07-18',
    title: { en: 'ZombieEscape preview', de: 'ZombieEscape-Vorschau' },
    text: {
      en: 'An open-world, location-based zombie survival game for Android. The preview repository shows the development, screenshots and how to request a test build.',
      de: 'Ein ortsbasiertes Open-World-Zombie-Survival-Spiel für Android. Das Vorschau-Repository zeigt die Entwicklung, Screenshots und wie man einen Test-Build anfragt.',
    },
    layout: 'image-left',
    images: [
      {
        src: '/timeline/zombieescape.webp',
        alt: { en: 'ZombieEscape key art', de: 'ZombieEscape-Titelbild' },
        fit: 'cover',
      },
    ],
    tags: ['android', 'game-development', 'gps'],
    project: 'ZombieEscape-Preview',
  },
  {
    id: 'gpg-meister',
    status: 'done',
    date: '2026-05-12',
    title: 'GPG-Meister',
    text: {
      en: 'A local desktop app around GnuPG: create and import keys, encrypt and sign messages.',
      de: 'Eine lokale Desktop-App rund um GnuPG: Schlüssel erstellen und importieren, Nachrichten verschlüsseln und signieren.',
    },
    aside: {
      en: 'Exports protected backups. Built with Python and Qt 6, runs on Linux and Windows.',
      de: 'Exportiert geschützte Backups. Gebaut mit Python und Qt 6, läuft unter Linux und Windows.',
    },
    layout: 'image-center',
    images: [
      {
        src: '/timeline/gpg-meister.webp',
        alt: { en: 'GPG-Meister logo', de: 'GPG-Meister-Logo' },
        fit: 'contain',
      },
    ],
    tags: ['gnupg', 'pyside6', 'privacy'],
    project: 'GPG-Meister',
  },
  {
    id: 'emg',
    status: 'done',
    date: '2026-05-09',
    title: 'AD8232-EMG',
    text: {
      en: 'Wireless surface EMG with an ESP32 and the AD8232: real-time WiFi streaming, OTA updates, automatic calibration and a small Python GUI.',
      de: 'Drahtloses Oberflächen-EMG mit ESP32 und AD8232: Echtzeit-Übertragung per WLAN, OTA-Updates, automatische Kalibrierung und eine kleine Python-Oberfläche.',
    },
    layout: 'image-right',
    media: [
      { src: '/timeline/emg.webp', alt: { en: 'EMG Monitor: raw signal and RMS of two channels with thresholds', de: 'EMG Monitor: Rohsignal und RMS zweier Kanäle mit Schwellen' } },
    ],
    tags: ['esp32', 'biosignals', 'python'],
    project: 'AD8232-EMG',
  },
  {
    id: 'esp32-series',
    status: 'done',
    date: '2026-02',
    title: { en: 'ESP32 firmware series', de: 'ESP32-Firmware-Reihe' },
    text: {
      en: 'Security labs, a LoRa mesh server with AES-256-GCM, a USB HID key and a launcher that switches firmware from an SD card.',
      de: 'Sicherheits-Labs, ein LoRa-Mesh-Server mit AES-256-GCM, ein USB-HID-Schlüssel und ein Launcher, der Firmware von der SD-Karte wechselt.',
    },
    layout: 'gallery',
    media: [
      { src: '/timeline/esp32-series.webp', alt: { en: 'Two LoRa mesh prototypes on perfboard', de: 'Zwei LoRa-Mesh-Prototypen auf Lochraster' } },
      { src: '/timeline/esp32-series-2.webp', alt: { en: 'The SCADA training dashboard from ESP32-LABs', de: 'Das SCADA-Übungs-Dashboard aus ESP32-LABs' } },
    ],
    tags: ['esp32', 'lora', 'firmware'],
    project: 'ESP32-LoRa-Mesh-Server',
    mentions: ['ESP32-LABs', 'ESP-ProMicro-HidKey', 'ESP32-Multi-OS-Launcher'],
  },
  {
    id: 'anps',
    status: 'done',
    date: '2026-01-22',
    title: 'ANPS-TradeMeUp',
    text: {
      en: 'An LLM-based news prediction system for short- to medium-term market forecasts, with real-time analysis and a Dash dashboard.',
      de: 'Ein LLM-gestütztes System zur Nachrichtenauswertung für kurz- bis mittelfristige Marktprognosen, mit Echtzeitanalyse und Dash-Dashboard.',
    },
    layout: 'image-right',
    images: [
      {
        src: '/timeline/anps-trademeup.webp',
        alt: { en: 'ANPS logo', de: 'ANPS-Logo' },
        fit: 'cover',
      },
    ],
    tags: ['llm', 'fastapi', 'postgresql'],
    project: 'ANPS-TradeMeUp',
  },
  {
    id: 'first-projects',
    status: 'done',
    date: '2025-10',
    title: { en: 'First public projects', de: 'Erste öffentliche Projekte' },
    text: {
      en: 'Crawllama, a local AI research agent on Ollama, and GeoGrabber, an Android app for mapping WiFi and Bluetooth signals.',
      de: 'Crawllama, ein lokaler KI-Recherche-Agent auf Ollama, und GeoGrabber, eine Android-App zum Kartieren von WLAN- und Bluetooth-Signalen.',
    },
    layout: 'images-sides',
    images: [
      {
        src: '/timeline/crawllama.webp',
        alt: { en: 'Crawllama logo', de: 'Crawllama-Logo' },
        fit: 'contain',
      },
      {
        src: '/repo-icons/geograbber.webp',
        alt: { en: 'GeoGrabber icon', de: 'GeoGrabber-Icon' },
        fit: 'contain',
      },
    ],
    tags: ['ollama', 'rag', 'android'],
    project: 'Crawllama',
    mentions: ['Geograbber'],
  },
  {
    id: 'fritzdump-release',
    status: 'done',
    date: '2026-11-28T14:30',
    title: {
      en: 'FritzDump: live capture from the FRITZ!Box into Wireshark',
      de: 'FritzDump: Live-Mitschnitt der FRITZ!Box direkt in Wireshark',
    },
    text: {
      en: 'FritzDump logs in to the hidden packet-capture page of a FRITZ!Box and streams the live traffic of LAN, Wi-Fi or WAN straight into Wireshark, ntopng or a pcap file. Early release, for your own network only.',
      de: 'FritzDump meldet sich an der versteckten Mitschnitt-Seite einer FRITZ!Box an und leitet den Live-Verkehr von LAN, WLAN oder WAN direkt in Wireshark, ntopng oder eine pcap-Datei. Frühe Version, nur für das eigene Netz.',
    },
    body: {
      en: 'It supports the old MD5 login and the current PBKDF2 login of FRITZ!OS 7.24 and 8.x, and starts the capture without clicking through the web interface.\n\nVersion 0.1.1 followed the same day: every recording gets its own folder, so a new capture no longer replaces the last one, and with --redact unknown link types keep only timestamps and lengths. The 15 automated tests pass; compatibility with real routers and firmware versions is not yet verified, so reports are welcome.',
      de: 'Es beherrscht den alten MD5-Login und den aktuellen PBKDF2-Login von FRITZ!OS 7.24 und 8.x und startet den Mitschnitt, ohne dass man sich durch die Weboberfläche klicken muss.\n\nVersion 0.1.1 kam am selben Tag: Jede Aufnahme bekommt einen eigenen Ordner, ein neuer Mitschnitt ersetzt also nicht mehr den letzten, und mit --redact behalten unbekannte Link-Typen nur Zeitstempel und Längen. Die 15 automatischen Tests laufen durch; mit echten Routern und Firmware-Versionen ist es noch nicht geprüft, Rückmeldungen sind willkommen.',
    },
    layout: 'image-right',
    media: [
      {
        src: '/og/fritzdump.png',
        alt: { en: 'FritzDump project card', de: 'Projektkarte von FritzDump' },
      },
    ],
    tags: ['fritzbox', 'wireshark', 'packet-capture', 'python'],
    project: 'fritzdump',
  },
  {
    id: 'qlink-health-simulation',
    status: 'done',
    date: '2026-11-28T12:00',
    title: {
      en: 'QLink: hits run through organs instead of a health bar',
      de: 'QLink: Treffer gehen durch Organe statt durch einen Lebensbalken',
    },
    text: {
      en: 'QLink has no health bar. Each projectile path is traced through body regions and internal organs, and bleeding, fractures, breathing, consciousness, movement and weapon grip follow from what was hit.',
      de: 'QLink hat keinen Lebensbalken. Jede Projektilbahn wird durch Körperregionen und innere Organe verfolgt, und Blutung, Brüche, Atmung, Bewusstsein, Bewegung und Waffengriff ergeben sich aus dem, was getroffen wurde.',
    },
    body: {
      en: 'A desktop player can stop bleeding with a bandage in a body region they can reach. In the training-house scenarios, armed suspects show wound reactions and drop their weapons. The picture shows the overlay with the 17 hit zones and a close-up of the organs and blood vessels in the torso. Very early, offline on the PC.',
      de: 'Am Desktop kann man eine Blutung mit einem Verband stoppen, wenn man die Körperregion erreicht. In den Szenarien im Trainingshaus zeigen bewaffnete Verdächtige Reaktionen auf Wunden und lassen ihre Waffe fallen. Das Bild zeigt die Einblendung mit den 17 Trefferzonen und eine Nahaufnahme der Organe und Blutgefäße im Oberkörper. Sehr früh, offline am PC.',
    },
    layout: 'image-right',
    media: [
      {
        src: '/timeline/qlink-health-hit-zones.webp',
        alt: {
          en: 'A holographic overlay shows QLink’s 17 hit zones, with a close-up of the torso’s organs and blood vessels.',
          de: 'Eine holografische Einblendung zeigt die 17 Trefferzonen von QLink, mit einer Nahaufnahme der Organe und Blutgefäße im Oberkörper.',
        },
      },
    ],
    tags: ['health-simulation', 'npc', 'rust'],
    project: 'QLink-preview',
  },
  // Backfill 2026-11-29: repositories and changes the timeline had not covered yet.
  {
    id: 'seclog-linux',
    status: 'done',
    date: '2026-04-18',
    title: { en: 'seclog-linux', de: 'seclog-linux' },
    text: {
      en: 'SSH login alerts for Linux servers: a push via ntfy for every successful and failed SSH login, and a security banner when you log in. Runs as your own user, with one systemd user service and no root.',
      de: 'SSH-Login-Meldungen für Linux-Server: eine Push-Nachricht über ntfy bei jeder erfolgreichen und fehlgeschlagenen SSH-Anmeldung und beim Einloggen ein Sicherheits-Banner. Läuft als eigener Benutzer, mit einem systemd-User-Dienst und ohne Root.',
    },
    layout: 'image-right',
    media: [
      { src: '/og/seclog-linux.png', alt: { en: 'seclog-linux project card', de: 'Projektkarte von seclog-linux' } },
    ],
    tags: ['ssh', 'ntfy', 'linux', 'security'],
    project: 'seclog-linux',
  },
  {
    id: 'project-nova-hashkrieg',
    status: 'done',
    date: '2026-08-07',
    title: { en: 'Project Nova / Hashkrieg and its AI lab', de: 'Project Nova / Hashkrieg und sein KI-Labor' },
    text: {
      en: 'A real-time strategy game in the Command & Conquer tradition, built in Unity 6 and C# with a deterministic simulation core that runs without Unity. Two days later came Nova AI Lab, which plays the game’s AI matches headless thousands of times so a change to its behaviour can be measured and compared.',
      de: 'Ein Echtzeitstrategiespiel in der Command-&-Conquer-Tradition, gebaut mit Unity 6 und C# und einem deterministischen Simulationskern, der ohne Unity läuft. Zwei Tage später kam Nova AI Lab dazu: Es spielt die KI-Partien des Spiels tausendfach ohne Unity durch, damit sich eine Änderung am KI-Verhalten messen und vergleichen lässt.',
    },
    layout: 'gallery',
    media: [
      { src: '/timeline/project-nova-hashkrieg.webp', alt: { en: 'Concept art: the Alliance command centre', de: 'Concept-Art: die Kommandozentrale der Allianz' }, fit: 'contain' },
      { src: '/timeline/project-nova-hashkrieg-2.webp', alt: { en: 'Concept art: the Legion command post', de: 'Concept-Art: der Gefechtsstand der Legion' }, fit: 'contain' },
    ],
    tags: ['rts', 'unity', 'game-ai', 'simulation'],
    project: 'Nova.AiLab',
  },
  {
    id: 'gdef-suite',
    status: 'done',
    date: '2025-10-21',
    title: { en: 'GDEF: Counterflood and L1NK', de: 'GDEF: Counterflood und L1NK' },
    text: {
      en: 'Two defensive network tools. Counterflood detects and blocks floods, ARP spoofing and DHCP floods through the Windows Firewall or iptables. L1NK captures authorised traffic and shows live connections on an interactive 3D globe, with blocklist context.',
      de: 'Zwei defensive Netzwerk-Werkzeuge. Counterflood erkennt und blockiert Floods, ARP-Spoofing und DHCP-Floods über die Windows-Firewall oder iptables. L1NK schneidet erlaubten Verkehr mit und zeigt die Live-Verbindungen auf einem interaktiven 3D-Globus, mit Blocklisten-Kontext.',
    },
    layout: 'image-right',
    media: [
      { src: '/timeline/gdef-suite.webp', alt: { en: 'Counterflood listing flood sources next to its scanner in the terminal', de: 'Counterflood listet Flood-Quellen neben dem Scanner im Terminal' } },
    ],
    tags: ['network', 'blue-team', 'python', 'security'],
    project: 'GDEF-L1NK',
    mentions: ['GDEF-Counterflood-Software'],
  },
  {
    id: 'interactivechecklists',
    status: 'done',
    date: '2025-12-11',
    title: { en: 'InteractiveChecklists for DCS World', de: 'InteractiveChecklists für DCS World' },
    text: {
      en: 'An Android companion app for the DCS World flight simulator: map-based route planning and navigation, markers, interactive Markdown and PDF checklists, notes and a live telemetry display (DataPad).',
      de: 'Eine Android-Begleit-App für den Flugsimulator DCS World: Routenplanung und Navigation auf der Karte, Marker, interaktive Markdown- und PDF-Checklisten, Notizen und eine Live-Telemetrie-Anzeige (DataPad).',
    },
    layout: 'gallery',
    media: [
      { src: '/timeline/interactivechecklists.webp', alt: { en: 'Aviation map with planned legs, headings and distances', de: 'Flugkarte mit geplanten Etappen, Kursen und Entfernungen' }, fit: 'contain' },
      { src: '/timeline/interactivechecklists-2.webp', alt: { en: 'Markdown checklist viewer', de: 'Markdown-Checklisten-Ansicht' }, fit: 'contain' },
    ],
    tags: ['android', 'dcs', 'jetpack-compose'],
    project: 'InteractiveChecklists',
  },
  {
    id: 'esp-satdump',
    status: 'done',
    date: '2026-03-06',
    title: { en: 'ESP-SATDUMP: GPS satellites on a 4-inch screen', de: 'ESP-SATDUMP: GPS-Satelliten auf einem 4-Zoll-Display' },
    text: {
      en: 'ESP32 firmware that reads NMEA data from a u-blox NEO-6M and shows a polar sky view, signal strength per satellite, fix data and the raw NMEA stream on a 480×320 TFT. A rotary encoder switches pages. Development version.',
      de: 'ESP32-Firmware, die NMEA-Daten eines u-blox NEO-6M liest und auf einem 480×320-TFT eine polare Himmelsansicht, die Signalstärke je Satellit, die Positionsdaten und den rohen NMEA-Strom zeigt. Ein Drehgeber wechselt die Seiten. Entwicklungsversion.',
    },
    layout: 'image-right',
    media: [
      { src: '/timeline/esp-satdump.webp', alt: { en: 'The CLI GPS tool: fix, satellites and signal strengths, position blacked out', de: 'Das CLI-GPS-Werkzeug: Fix, Satelliten und Signalstärken, Position geschwärzt' } },
    ],
    tags: ['esp32', 'gps', 'tft', 'firmware'],
    project: 'ESP-SATDUMP',
  },
  {
    id: 'atmega-buttonpanel',
    status: 'done',
    date: '2026-03-12',
    title: { en: 'ATmega32U4 button panel', de: 'ATmega32U4-Tastenfeld' },
    text: {
      en: 'A custom input panel for flight simulators on the ATmega32U4: a 16-channel multiplexer, toggle switches, push buttons, a rotary encoder, three potentiometers and four LEDs. A learning project for PCB design, still at the prototype stage.',
      de: 'Ein eigenes Eingabe-Panel für Flugsimulatoren auf dem ATmega32U4: ein 16-Kanal-Multiplexer, Kippschalter, Taster, ein Drehgeber, drei Potentiometer und vier LEDs. Ein Lernprojekt für Platinen-Design, noch im Prototyp-Stadium.',
    },
    layout: 'gallery',
    media: [
      { src: '/timeline/atmega-buttonpanel.webp', alt: { en: 'The printed panel with toggle switches, buttons and knobs', de: 'Das gedruckte Panel mit Kippschaltern, Tastern und Drehknöpfen' } },
      { src: '/timeline/atmega-buttonpanel-2.webp', alt: { en: '3D model of the top plate', de: '3D-Modell der Frontplatte' } },
    ],
    tags: ['atmega32u4', 'pcb', 'flight-sim'],
    project: 'ATMEGA-ButtonPanel',
  },
  {
    id: 'esp-pin-spectrum-monitor',
    status: 'done',
    date: '2026-04-16',
    title: { en: 'ESP Pin Spectrum Monitor', de: 'ESP Pin Spectrum Monitor' },
    text: {
      en: 'Watches the GPIO pins of an ESP32 or Arduino Uno live in the browser, with an oscilloscope view and FFT spectrum analysis. The board talks over serial to a Python bridge that streams to the browser via a WebSocket on localhost.',
      de: 'Zeigt die GPIO-Pins eines ESP32 oder Arduino Uno live im Browser, mit Oszilloskop-Ansicht und FFT-Spektralanalyse. Die Platine spricht seriell mit einer Python-Brücke, die über einen WebSocket auf localhost an den Browser streamt.',
    },
    layout: 'image-right',
    media: [
      { src: '/og/esp-pin-spectrum-monitor.png', alt: { en: 'ESP Pin Spectrum Monitor project card', de: 'Projektkarte des ESP Pin Spectrum Monitor' } },
    ],
    tags: ['esp32', 'arduino', 'fft', 'websocket'],
    project: 'ESP-Pin-spectrum-monitor',
  },
  {
    id: 'sandisk-rescue-sdssde30',
    status: 'done',
    date: '2026-10-08',
    title: { en: 'Reaching a SanDisk SSD’s bridge from Linux', de: 'Die Bridge einer SanDisk-SSD unter Linux ansprechen' },
    text: {
      en: 'A write-up for the SanDisk SDSSDE30: how to reach the USB bridge’s vendor command channel from Linux, without the Windows-only updater.',
      de: 'Eine Anleitung für die SanDisk SDSSDE30: wie man den Hersteller-Befehlskanal der USB-Bridge unter Linux erreicht, ohne den Updater, den es nur für Windows gibt.',
    },
    layout: 'image-right',
    media: [
      { src: '/og/sandisk-rescue-sdssde30.png', alt: { en: 'SanDisk rescue project card', de: 'Projektkarte von SanDisk-Rescue' } },
    ],
    tags: ['linux', 'usb', 'ssd', 'write-up'],
    project: 'SanDisk-rescue-SDSSDE30',
  },
  {
    id: 'gpg-meister-folders',
    status: 'done',
    date: '2026-11-03',
    title: { en: 'GPG-Meister encrypts whole folders', de: 'GPG-Meister verschlüsselt ganze Ordner' },
    text: {
      en: 'Whole folders can now be encrypted and decrypted, with a key or a passphrase. Key loading, secret wrapping and the nonce check now share one implementation.',
      de: 'Ganze Ordner lassen sich jetzt ver- und entschlüsseln, mit einem Schlüssel oder einer Passphrase. Schlüssel laden, Geheimnisse verpacken und die Nonce-Prüfung laufen jetzt über eine gemeinsame Umsetzung.',
    },
    layout: 'image-right',
    media: [
      { src: '/timeline/gpg-meister-folders.webp', alt: { en: 'GPG-Meister encrypting a message for a test key', de: 'GPG-Meister verschlüsselt eine Nachricht für einen Testschlüssel' } },
    ],
    tags: ['gnupg', 'encryption'],
    project: 'GPG-Meister',
  },
  {
    id: 'esp-promicro-hidkey-security-review',
    status: 'done',
    date: '2026-06-03',
    title: { en: 'ESP-ProMicro-HidKey 2.0.2: security review', de: 'ESP-ProMicro-HidKey 2.0.2: Sicherheitsprüfung' },
    text: {
      en: 'A security review of the firmware and its tools: a threat model with 20 ranked findings, hardened secret wiping and decryption bounds, a lockout counter that fails closed, and README security claims corrected where they overstated. Dependencies are pinned and CI scans the firmware.',
      de: 'Eine Sicherheitsprüfung von Firmware und Werkzeugen: ein Bedrohungsmodell mit 20 gewichteten Befunden, gehärtetes Löschen von Geheimnissen und Grenzen beim Entschlüsseln, ein Sperrzähler, der im Fehlerfall sperrt, und korrigierte Sicherheitsangaben im README, wo sie zu viel versprachen. Abhängigkeiten sind festgeschrieben, und die CI prüft die Firmware.',
    },
    layout: 'image-right',
    media: [
      { src: '/timeline/esp-promicro-hidkey-security-review.webp', alt: { en: 'Back of the Pro Micro prototype with button, LED and resistor', de: 'Rückseite des Pro-Micro-Prototyps mit Taster, LED und Widerstand' }, fit: 'contain' },
    ],
    tags: ['security', 'atmega32u4', 'hid'],
    project: 'ESP-ProMicro-HidKey',
  },
  {
    id: 'esp32-multi-os-launcher-fixes',
    status: 'done',
    date: '2026-08-13',
    title: { en: 'ESP32 Multi-OS Launcher: bug-fix round', de: 'ESP32 Multi-OS Launcher: Fehlerkorrekturen' },
    text: {
      en: 'Firmware images are now found regardless of the case of .bin, the SD card mount is retried, OTA updates check size and end of file, and the main task gets a larger stack. In April the menu moved to the shared visual design.',
      de: 'Firmware-Dateien werden jetzt unabhängig von der Schreibweise von .bin erkannt, das Einhängen der SD-Karte wird wiederholt, OTA-Updates prüfen Größe und Dateiende, und die Haupt-Task bekommt einen größeren Stack. Im April bekam das Menü das gemeinsame Design.',
    },
    layout: 'image-right',
    media: [
      { src: '/og/esp32-multi-os-launcher.png', alt: { en: 'ESP32 Multi-OS Launcher project card', de: 'Projektkarte des ESP32 Multi-OS Launcher' } },
    ],
    tags: ['esp32', 'esp-idf', 'ota'],
    project: 'ESP32-Multi-OS-Launcher',
  },
  {
    id: 'geograbber-1-0-6',
    status: 'done',
    date: '2026-03-28',
    title: { en: 'GeoGrabber 1.0.6: faster map, fewer crashes', de: 'GeoGrabber 1.0.6: schnellere Karte, weniger Abstürze' },
    text: {
      en: 'The map clusters markers, draws on a canvas renderer and loads popups only when needed. Crashes on opening screens are fixed by correcting the package paths, and so are SQLite column mismatches.',
      de: 'Die Karte fasst Marker zusammen, zeichnet mit einem Canvas-Renderer und lädt Popups erst bei Bedarf. Abstürze beim Öffnen von Ansichten sind durch korrigierte Paketpfade behoben, ebenso nicht passende SQLite-Spalten.',
    },
    layout: 'image-right',
    media: [
      { src: '/timeline/geograbber-1-0-6.webp', alt: { en: 'GeoGrabber main screen with a found network (emulator)', de: 'GeoGrabber-Hauptansicht mit einem gefundenen Netz (Emulator)' }, fit: 'contain' },
    ],
    tags: ['android', 'wifi', 'bluetooth', 'maps'],
    project: 'Geograbber',
  },
  {
    id: 'anps-trademeup-review',
    status: 'done',
    date: '2026-07-29',
    title: { en: 'ANPS-TradeMeUp: realised returns, real token costs', de: 'ANPS-TradeMeUp: echte Renditen, echte Token-Kosten' },
    text: {
      en: 'Training data is now labelled with the returns that actually followed, and a trainer was added. Billed LLM tokens are recorded instead of estimated, prediction horizons are told apart and wasted LLM calls are cut. A command-injection fix cleared the open Dependabot alerts, and run.sh is the one entry point for setup and checks.',
      de: 'Trainingsdaten werden jetzt mit den Renditen beschriftet, die tatsächlich folgten, und ein Trainer ist dazugekommen. Abgerechnete LLM-Tokens werden erfasst statt geschätzt, Vorhersage-Horizonte werden unterschieden und unnötige LLM-Aufrufe fallen weg. Eine Korrektur gegen Command-Injection schloss die offenen Dependabot-Warnungen, und run.sh ist der eine Einstieg für Einrichtung und Prüfungen.',
    },
    layout: 'image-right',
    media: [
      { src: '/timeline/anps-trademeup-review.webp', alt: { en: 'The predictions view of ANPS-TradeMeUp', de: 'Die Vorhersage-Ansicht von ANPS-TradeMeUp' } },
    ],
    tags: ['llm', 'finance', 'python'],
    project: 'ANPS-TradeMeUp',
  },
  {
    id: 'gdef-l1nk-1-0-3',
    status: 'done',
    date: '2026-06-01',
    title: { en: 'GDEF-L1NK 1.0.3: live and history globe, faster capture', de: 'GDEF-L1NK 1.0.3: Globus live und im Verlauf, schnellere Erfassung' },
    text: {
      en: 'The globe switches between live traffic and history from the database, arcs move in the real direction of the traffic, and searches and filters reach back into the stored connections. Capture runs in parallel workers with a live health bar, connections from high-risk countries are flagged, and a hard-coded database password is gone.',
      de: 'Der Globus wechselt zwischen Live-Verkehr und dem Verlauf aus der Datenbank, die Bögen laufen in der echten Richtung des Verkehrs, und Suche und Filter reichen in die gespeicherten Verbindungen zurück. Die Erfassung läuft in parallelen Workern mit einer Live-Zustandsanzeige, Verbindungen aus Hochrisiko-Ländern werden markiert, und ein fest eingetragenes Datenbank-Passwort ist entfernt.',
    },
    layout: 'image-right',
    media: [
      { src: '/timeline/gdef-l1nk-1-0-3.webp', alt: { en: 'GDEF-L1NK 1.0.3: connection list next to the 3D globe with traffic arcs', de: 'GDEF-L1NK 1.0.3: Verbindungsliste neben dem 3D-Globus mit Verkehrsbögen' } },
    ],
    tags: ['network', '3d-globe', 'python', 'security'],
    project: 'GDEF-L1NK',
  },
  {
    id: 'interactivechecklists-nearest-airports',
    status: 'done',
    date: '2026-01-22',
    title: { en: 'InteractiveChecklists: nearest airports and an easier setup', de: 'InteractiveChecklists: nächste Flugplätze und einfachere Einrichtung' },
    text: {
      en: 'Version 1.0.25 lists the nearest airports, and the setup wizard installs the Export.lua that DCS World needs for the telemetry. A translation checker reports missing strings. Since February the map and DataPad work is paused, because there is no DCS test setup at the moment.',
      de: 'Version 1.0.25 zeigt die nächstgelegenen Flugplätze, und der Einrichtungsassistent installiert die Export.lua, die DCS World für die Telemetrie braucht. Ein Übersetzungsprüfer meldet fehlende Texte. Seit Februar ruht die Arbeit an Karte und DataPad, weil im Moment keine DCS-Testumgebung da ist.',
    },
    layout: 'image-right',
    media: [
      { src: '/timeline/interactivechecklists-nearest-airports.webp', alt: { en: 'First-time setup wizard of the DCS DataPad Server', de: 'Einrichtungsassistent des DCS-DataPad-Servers' } },
    ],
    tags: ['android', 'dcs', 'telemetry'],
    project: 'InteractiveChecklists',
  },
  {
    id: 'seclog-linux-connections-diagnose',
    status: 'done',
    date: '2026-05-05',
    title: { en: 'seclog-linux: connections at login, diagnose, signed updates', de: 'seclog-linux: Verbindungen beim Login, Diagnose, signierte Updates' },
    text: {
      en: 'At login the banner lists every active connection with its country. Updates are only installed when the commit signature checks out, and seclog-diagnose checks the whole setup and sends one test push.',
      de: 'Beim Login listet das Banner jede aktive Verbindung mit ihrem Land. Updates werden nur noch installiert, wenn die Commit-Signatur stimmt, und seclog-diagnose prüft die ganze Einrichtung und schickt eine Test-Push-Nachricht.',
    },
    layout: 'image-right',
    media: [
      { src: '/og/seclog-linux.png', alt: { en: 'seclog-linux project card', de: 'Projektkarte von seclog-linux' } },
    ],
    tags: ['ssh', 'linux', 'security'],
    project: 'seclog-linux',
  },
  // From the social manager: 2026-11-29-brief-8a1607a6da9a40d981d6075657fe3778.md
  {
    id: 'qlink-rain-puddle-reflections',
    series: 'qlink-weather',
    status: 'now',
    date: '2026-11-29T14:41',
    title: { en: 'QLink: rain, puddle physics and ground reflections', de: 'QLink: Regen, Pfützenphysik und Spiegelungen am Boden' },
    text: { en: 'The weather module in QLink now has rain, water and puddle physics. The puddles on the ground show full reflections. This is an early preview of the work in progress.', de: 'Das Wetter-Modul von QLink hat jetzt Regen, Wasser- und Pfützenphysik. Die Pfützen am Boden zeigen volle Spiegelungen. Das ist eine frühe Vorschau auf die laufende Arbeit.' },
    body: {
      en: "This weather preview brings rain, water and puddle physics into the Market scene. Standing water on the cobbled square reflects the surrounding half-timbered buildings.\n\nIt is an early test of wet ground and reflections. The later river test explores another part of the water work: current and the response to stones in a stretch beside the bridge.",
      de: "Diese Wettervorschau bringt Regen, Wasser- und Pfützenphysik in die Market-Szene. Stehendes Wasser auf dem gepflasterten Platz spiegelt die umliegenden Fachwerkhäuser.\n\nEs ist ein früher Test für nassen Boden und Spiegelungen. Der spätere Flusstest untersucht einen weiteren Teil der Wasserentwicklung: Strömung und die Reaktion auf Steine in einem Abschnitt an der Brücke.",
    },
    layout: 'image-right',
    media: [{ src: '/timeline/qlink-rain-puddle-reflections.webp', alt: { en: 'QLink market square in the rain: half-timbered houses mirrored in the water standing on the cobbles', de: 'QLink-Marktplatz im Regen: Fachwerkhäuser spiegeln sich im Wasser, das auf dem Pflaster steht' } }],
    tags: ['rust', 'gamedev', 'weather'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-03-brief-0bacec29bc83402bb64b2b114e270bc4.md
  {
    id: 'brief-0bacec29bc83402bb64b2b114e270bc4',
    series: 'qlink-worlds',
    status: 'done',
    date: '2026-12-03T17:17',
    title: { en: 'QLink: new textures, polished meshes and assets in the Market map', de: 'QLink: neue Texturen, überarbeitete Meshes und Assets in der Markt-Map' },
    text: { en: 'The Market map in QLink has received new textures, polished meshes and additional assets. The work is still in progress and the project remains an early development preview.', de: 'Die Markt-Map in QLink hat neue Texturen, überarbeitete Meshes und zusätzliche Assets erhalten. Die Arbeit ist noch im Gange, das Projekt bleibt eine frühe Entwicklungsvorschau.' },
    layout: 'gallery',
    media: [{ src: '/timeline/brief-0bacec29bc83402bb64b2b114e270bc4.webp', alt: { en: 'Residents crossing the market square between timber-framed stalls', de: 'Bewohner überqueren den Marktplatz zwischen Fachwerkständen' } }, { src: '/timeline/brief-0bacec29bc83402bb64b2b114e270bc4-2.webp', alt: { en: 'Residents crossing the market square between timber-framed stalls', de: 'Bewohner überqueren den Marktplatz zwischen Fachwerkständen' } }, { src: '/timeline/brief-0bacec29bc83402bb64b2b114e270bc4-3.webp', alt: { en: 'Residents crossing the market square between timber-framed stalls', de: 'Bewohner überqueren den Marktplatz zwischen Fachwerkständen' } }],
    tags: ['qlink', 'rust', 'gamedev'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-03-brief-6e7e1060a4a24cd3a220fde0680b7f67.md
  {
    id: 'brief-6e7e1060a4a24cd3a220fde0680b7f67',
    series: 'qlink-smoke',
    status: 'done',
    date: '2026-12-03T17:56',
    title: { en: 'QLink engine: chimney smoke at dusk', de: 'QLink-Engine: Schornsteinrauch in der Dämmerung' },
    text: { en: 'A new smoke simulation test shows two chimneys with different fire intensity. Four additional logs produce a thicker plume on the left, and the rising smoke responds to changing wind as it drifts across the rooftops.', de: 'Ein neuer Rauchsimulations-Test zeigt zwei Schornsteine mit unterschiedlicher Feuerstärke. Vier zusätzliche Holzscheite erzeugen links eine dichtere Rauchsäule, und der aufsteigende Rauch reagiert auf wechselnden Wind, während er über die Dächer zieht.' },
    body: {
      en: "Two chimneys make the effect of fire intensity visible in the same scene. Four additional logs produce a thicker plume on the left. As the wind changes, the rising smoke drifts over the rooftops.\n\nThe dusk scene is an early outdoor smoke test. It complements the indoor test, where smoke collects beneath a ceiling and escapes through an opened shutter.",
      de: "Zwei Schornsteine machen den Einfluss der Feuerstärke in derselben Szene sichtbar. Vier zusätzliche Holzscheite erzeugen links eine dichtere Rauchsäule. Wenn sich der Wind ändert, zieht der aufsteigende Rauch über die Dächer.\n\nDie Szene in der Dämmerung ist ein früher Rauchtest im Freien. Sie ergänzt den Innenraumtest, bei dem Rauch unter der Decke steht und durch eine geöffnete Klappe entweicht.",
    },
    layout: 'image-right',
    media: [{ src: '/timeline/brief-6e7e1060a4a24cd3a220fde0680b7f67.webp', alt: { en: 'Smoke simulation test in the QLink engine: two chimneys with plumes of different thickness drifting over half-timbered roofs at dusk', de: 'Rauchsimulation in der QLink-Engine: zwei Schornsteine mit unterschiedlich dichten Rauchsäulen über Fachwerkdächern in der Dämmerung' } }],
    tags: ['qlink', 'gamedev', 'simulation'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-05-brief-e0fe61fcf0b04af3bbc227500443ccd4.md
  {
    id: 'brief-e0fe61fcf0b04af3bbc227500443ccd4',
    series: 'qlink-smoke',
    status: 'done',
    date: '2026-12-05T12:24',
    title: { en: 'QLink engine: indoor smoke escapes through a shutter', de: 'QLink-Engine: Rauch im Innenraum entweicht durch eine Klappe' },
    text: { en: 'A wood fire\'s smoke collects under the ceiling and drifts upstairs. When the shutter opens, it slips outside just beneath it. Captured in real time in the QLink engine and shown in time-lapse.', de: 'Der Rauch eines Holzfeuers sammelt sich unter der Decke und zieht nach oben. Öffnet sich die Klappe, entweicht er direkt unterhalb davon nach draußen. In Echtzeit in der QLink-Engine aufgenommen und im Zeitraffer gezeigt.' },
    body: {
      en: "The indoor test follows smoke from an open wood fire as it collects beneath the ceiling and moves towards the upper floor. Opening the shutter gives it a route outside, where smoke escapes just beneath the opening.\n\nThe recording was captured in real time and presented as a time-lapse. It shows an early test of how the room and an opening affect the smoke's path.",
      de: "Der Innenraumtest verfolgt den Rauch eines offenen Holzfeuers. Er sammelt sich unter der Decke und zieht in Richtung Obergeschoss. Wird die Klappe geöffnet, entsteht ein Weg nach draußen, durch den der Rauch direkt unterhalb der Öffnung entweicht.\n\nDie Aufnahme entstand in Echtzeit und wird im Zeitraffer gezeigt. Sie zeigt einen frühen Test dazu, wie der Raum und eine Öffnung den Weg des Rauchs beeinflussen.",
    },
    layout: 'image-right',
    media: [{ src: '/timeline/brief-e0fe61fcf0b04af3bbc227500443ccd4.webp', alt: { en: 'Smoke simulation test in the QLink engine: smoke from an open fireplace collecting under the ceiling of a timber room, next to a staircase', de: 'Rauchsimulation in der QLink-Engine: Rauch eines offenen Kamins sammelt sich unter der Decke eines Holzraums neben einer Treppe' } }],
    tags: ['qlink', 'simulation', 'smoke'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-infirmary-medical-care',
    status: 'done',
    date: '2026-12-06',
    title: { en: 'QLink: a playable infirmary', de: 'QLink: eine spielbare Krankenstation' },
    text: {
      en: 'The new Hospital scene brings QLink’s injury simulation to the bedside. Examine patients, dress wounds, splint fractures and use a patient monitor and IV equipment.',
      de: 'Die neue Krankenstation bringt QLinks Verletzungssimulation ans Krankenbett. Du kannst Patienten untersuchen, Wunden verbinden, Brüche schienen und mit Patientenmonitor und Infusionsbesteck arbeiten.',
    },
    body: {
      en: 'Cases arrive with injuries that have already progressed in simulation. Blood loss, circulation and breathing keep changing during care. Dressings can soak through or loosen, and the monitor draws its ECG and oxygen readings from the patient’s simulated vital signs.\n\nIn the desktop development build, you can attach monitor sensors individually, hang an IV bag on its stand and aim the examination lamp. The room also has a practice dummy and supports staged surgical procedures.',
      de: 'Bei der Ankunft der Patienten sind ihre Verletzungen in der Simulation bereits fortgeschritten. Blutverlust, Kreislauf und Atmung verändern sich während der Versorgung weiter. Verbände können durchbluten oder sich lösen. EKG und Sauerstoffsättigung stammen aus den simulierten Vitalwerten.\n\nIn der Desktop-Entwicklungsversion kannst du die Monitorsensoren einzeln anbringen, einen Infusionsbeutel an den Ständer hängen und die Untersuchungslampe ausrichten. Es gibt auch eine Übungspuppe und chirurgische Eingriffe in mehreren Schritten.',
    },
    layout: 'image-right',
    media: [{ src: '/medical/hospital.webp', alt: { en: 'A patient on the Hospital treatment couch beside an examination lamp, patient monitor and instrument trolley', de: 'Ein Patient auf der Behandlungsliege im Hospital neben Untersuchungslampe, Patientenmonitor und Instrumentenwagen' } }],
    links: [{ label: 'Medical V0.2', href: 'https://arn-c0de.de/projects/qlink/medical/' }],
    tags: ['health-simulation', 'gamedev'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-stretcher-ambulance',
    status: 'now',
    date: '2026-12-06',
    title: { en: 'QLink: patient transport by stretcher and ambulance', de: 'QLink: Patiententransport mit Trage und Rettungswagen' },
    text: {
      en: 'A wheeled stretcher and a drivable ambulance extend patient care into transport. In offline simulation tests, a patient rides on the stretcher while it is pushed and while it is docked inside the moving ambulance.',
      de: 'Eine Rolltrage und ein fahrbarer Rettungswagen erweitern die Patientenversorgung um den Transport. In Offline-Tests fährt ein Patient auf der Trage mit, während sie geschoben wird und wenn sie im fahrenden Rettungswagen arretiert ist.',
    },
    body: {
      en: 'The stretcher has swivelling castors, an adjustable height and a tilting backrest. The ambulance has a walkable patient compartment behind its rear doors and a floor mount for the stretcher. Offline tests cover loading, driving and unloading.',
      de: 'Die Trage hat schwenkbare Rollen, eine verstellbare Höhe und eine neigbare Rückenlehne. Hinter den Hecktüren des Rettungswagens liegen ein begehbarer Patientenraum und die Bodenhalterung für die Trage. Offline-Tests prüfen das Einladen, die Fahrt und das Ausladen.',
    },
    layout: 'text',
    links: [{ label: 'Medical V0.2', href: 'https://arn-c0de.de/projects/qlink/medical/#transport' }],
    tags: ['health-simulation', 'vehicles'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-live-reload',
    status: 'done',
    date: '2026-12-06',
    title: { en: 'QLink engine: live reload for development', de: 'QLink-Engine: Live-Reload für die Entwicklung' },
    text: {
      en: 'The desktop console’s watch mode reloads registered treatment data, sound designs and world definitions when they are saved. It builds code changes in the background and can reopen the same world, camera view and infirmary case after a successful rebuild.',
      de: 'Im Watch-Modus lädt die Desktop-Konsole registrierte Behandlungsdaten, Sound-Definitionen und Weltbeschreibungen beim Speichern neu. Code-Änderungen werden im Hintergrund gebaut. Nach einem erfolgreichen Build kann die Konsole dieselbe Welt, Kameraperspektive und denselben Patientenfall wieder öffnen.',
    },
    layout: 'text',
    tags: ['gamedev', 'rust'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-06-brief-d96562440aee4018adb613687a5b186c.md
  {
    id: 'qlink-hospital-from-the-trench-to-the-infirmary',
    status: 'done',
    date: '2026-12-06T21:29',
    title: { en: 'QLink Hospital: from the trench to the infirmary', de: 'QLink-Hospital: vom Schützengraben auf die Krankenstation' },
    text: { en: 'A short shows a wounded soldier carried out of a trench, treated and dressed in the Hospital scene. Blood loss, circulation and breathing keep progressing during care, and the monitor draws its readings from the simulated vital signs. The stretcher and ambulance are still in offline testing and some animations are rough.', de: 'Ein Kurzvideo zeigt einen verwundeten Soldaten, der aus dem Schützengraben getragen und in der Hospital-Szene versorgt und verbunden wird. Blutverlust, Kreislauf und Atmung entwickeln sich während der Behandlung weiter, und der Monitor liest die simulierten Vitalwerte aus. Trage und Krankenwagen sind noch im Offline-Test, einige Animationen wirken noch unfertig.' },
    layout: 'image-right',
    media: [{ src: '/timeline/qlink-hospital-from-the-trench-to-the-infirmary.webp', alt: { en: 'A wounded soldier on a wheeled stretcher between an ambulance and the Hospital entrance, with a caregiver at the handles', de: 'Ein verwundeter Soldat auf einer Rolltrage zwischen Rettungswagen und Hospital-Eingang, mit einer Betreuungsperson an den Griffen' } }],
    tags: ['qlink', 'health-simulation'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-08-brief-4785d4f58be7491fa88233fab6edeb72.md
  {
    id: 'qlink-buildings-break-apart-in-explosions',
    status: 'done',
    date: '2026-12-08T10:08',
    title: { en: 'QLink: buildings break apart in explosions', de: 'QLink: Gebäude zerbrechen bei Explosionen' },
    text: { en: 'Buildings in the QLink engine can now be destroyed piece by piece, for example by explosions. In tests, a brick chimney breaks into single bricks and a half-timbered house loses its upper floor and roof. This is a rough proof of concept; a polished high-resolution version will follow later.', de: 'Gebäude in der QLink-Engine lassen sich jetzt in Bestandteile zerstören, zum Beispiel durch Explosionen. Im Test zerfällt ein Ziegelkamin in einzelne Ziegel, und ein Fachwerkhaus verliert Obergeschoss und Dach. Das ist eine grobe Machbarkeitsversion; eine ausgearbeitete, hochaufgelöste Fassung folgt später.' },
    body: {
      en: "The current destruction tests use a brick chimney and a half-timbered house. The chimney breaks into individual bricks. In the house test, an explosion removes the upper floor and roof, leaving wall sections and timber scattered across the market square.\n\nThe first image shows the intact building. The following views show the damaged ground floor and debris from street level and from above. They document the same early test rather than a finished destruction system.\n\nThis is a rough proof of concept for breaking buildings into their parts. The meshes and presentation are still being developed; the test does not mean every building in QLink is already destructible.",
      de: "Die aktuellen Zerstörungstests nutzen einen Ziegelkamin und ein Fachwerkhaus. Der Kamin zerfällt in einzelne Ziegel. Beim Haustest entfernt eine Explosion Obergeschoss und Dach; Wandteile und Holzbalken liegen anschließend auf dem Marktplatz.\n\nDas erste Bild zeigt das intakte Gebäude. Die folgenden Ansichten zeigen das beschädigte Erdgeschoss und die Trümmer vom Platz aus und von oben. Sie dokumentieren denselben frühen Test und noch kein fertiges Zerstörungssystem.\n\nDas ist eine grobe Machbarkeitsversion für Gebäude, die in ihre Bestandteile zerbrechen. Meshes und Darstellung werden noch weiterentwickelt. Der Test bedeutet nicht, dass bereits jedes Gebäude in QLink zerstörbar ist.",
    },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-buildings-break-apart-in-explosions.webp', alt: { en: "An intact two-storey half-timbered house beside barrels on the cobbled Market square before the destruction test", de: "Ein intaktes zweistöckiges Fachwerkhaus neben Fässern am gepflasterten Marktplatz vor dem Zerstörungstest" } }, { src: '/timeline/qlink-buildings-break-apart-in-explosions-2.webp', alt: { en: "The house after the destruction test, with its upper floor and roof gone and wall panels and timber across the square", de: "Das Haus nach dem Zerstörungstest ohne Obergeschoss und Dach, mit Wandteilen und Balken auf dem Platz" } }, { src: '/timeline/qlink-buildings-break-apart-in-explosions-3.webp', alt: { en: "Elevated view of the damaged house and scattered building debris between the market stalls", de: "Erhöhte Ansicht des beschädigten Hauses und verstreuter Gebäudetrümmer zwischen den Marktständen" } }],
    tags: ['qlink', 'gamedev', 'simulation'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-08-brief-06beda1a70434378baee86d4e590caeb.md
  {
    id: 'qlink-a-new-river-fluid-system-for-the',
    status: 'done',
    date: '2026-12-09T10:53',
    title: { en: 'QLink: a new river fluid system for the Market map', de: 'QLink: neues Fluss-Fluidsystem für die Market-Map' },
    text: { en: 'The river in QLink\'s Market map has a new fluid system, simulated on a stretch by the bridge. The water follows the current, flows around stones and bounces off them.', de: 'Der Fluss in der Market-Map von QLink hat ein neues Fluidsystem, simuliert auf einem Abschnitt an der Brücke. Das Wasser folgt der Strömung, weicht Steinen aus und prallt an ihnen ab.' },
    body: {
      en: "The new fluid test runs on a stretch of the Market river beside the wooden bridge. Water follows the current and reacts to stones in its path, flowing around them and bouncing off them. This is the part of the river used to test the simulation.\n\nThe gallery looks downstream from the bridge, follows a narrow stream towards the village and shows a pond with trees reflected on its surface. These stills show the water and its surroundings; the flow and its response to obstacles are the behaviour being tested.\n\nThe river test joins earlier work on rain, puddles and reflections. QLink remains an early development project, and this preview does not demonstrate a fluid simulation across the entire world.",
      de: "Der neue Fluid-Test läuft auf einem Abschnitt des Market-Flusses an der Holzbrücke. Das Wasser folgt der Strömung und reagiert auf Steine in seinem Weg: Es fließt um sie herum und prallt an ihnen ab. Dieser Flussabschnitt dient als Testbereich für die Simulation.\n\nDie Galerie zeigt den Blick von der Brücke flussabwärts, einen schmalen Bach in Richtung Dorf und einen Teich mit gespiegelten Bäumen. Die Standbilder zeigen das Wasser und seine Umgebung; getestet werden die Strömung und ihre Reaktion auf Hindernisse.\n\nDer Flusstest ergänzt die bisherigen Arbeiten an Regen, Pfützen und Spiegelungen. QLink ist weiterhin in früher Entwicklung. Diese Vorschau zeigt noch keine Fluidsimulation für die gesamte Welt.",
    },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-a-new-river-fluid-system-for-the.webp', alt: { en: "View downstream from a wooden bridge over the Market river, with stones in the water and reeds along the banks", de: "Blick von einer Holzbrücke flussabwärts über den Market-Fluss, mit Steinen im Wasser und Schilf an den Ufern" } }, { src: '/timeline/qlink-a-new-river-fluid-system-for-the-2.webp', alt: { en: "A narrow shallow stream runs through tall grass and reeds towards timber-framed village buildings", de: "Ein schmaler flacher Bach führt durch hohes Gras und Schilf zu Fachwerkgebäuden im Dorf" } }, { src: '/timeline/qlink-a-new-river-fluid-system-for-the-3.webp', alt: { en: "Trees reflected in a pond with lily pads near a shallow gravel shoreline", de: "Bäume spiegeln sich in einem Teich mit Seerosenblättern nahe einem flachen Kiesufer" } }],
    tags: ['simulation', 'fluid', 'rust'],
    project: 'QLink-preview',
  },
  {
    id: 'qlink-shared-world-vision',
    status: 'done',
    date: '2026-12-09',
    title: { en: 'QLink: updated vision for a shared persistent world', de: 'QLink: aktualisierte Vision einer gemeinsamen persistenten Welt' },
    text: {
      en: 'The updated vision describes one identity and lasting consequences across exploration, social life, building, trade and cooperative work. An adventurers’ guild is a proposed first connected experience. This is a direction for development, not a completed world; release and beta are TBA.',
      de: 'Die aktualisierte Vision beschreibt eine Identität und bleibende Folgen über Erkunden, soziales Leben, Bauen, Handel und gemeinsame Aufgaben hinweg. Eine Abenteurergilde ist als erster zusammenhängender Bereich vorgeschlagen. Das ist die Entwicklungsrichtung, keine fertige Welt; Release und Beta sind TBA.',
    },
    body: {
      en: 'The aim is a shared world that people can inhabit and shape. Settlements and their surrounding landscape would connect homes, shops, workshops and routes through ordinary travel. Objects, relationships and repairs should matter beyond a single activity. World size, supported player counts and many of the rules remain open.\n\nThe guild would bring players and NPCs to the same meeting place: find companions, form parties, accept delivery or rescue contracts and earn reputation and ranks. Contracts would use actual goods and funded rewards. The proposed first proof is a delivery whose stock changes, ownership and reward are settled once and survive a restart and reconnect. These mechanics are requested vision and candidate design, not validated features.\n\nThe proposed path starts with one connected local settlement and route, then a shared slice, compatible neighbouring regions and more activities and creator tools. This sequence is provisional and has no committed dates. Current demonstrations remain separate development scenes; they do not establish a continuous persistent online world.\n\nThe earlier roadmap dates are withdrawn. Public release and beta are TBA, and the remaining technical milestones have no delivery dates.',
      de: 'Das Ziel ist eine gemeinsame Welt, in der Menschen leben und die sie mitgestalten können. Siedlungen und ihre Umgebung sollen Wohnhäuser, Läden, Werkstätten und Wege durch gewöhnliche Reisen verbinden. Gegenstände, Beziehungen und Reparaturen sollen über eine einzelne Aktivität hinaus Bedeutung haben. Weltgröße, unterstützte Spielerzahlen und viele Regeln sind noch offen.\n\nDie Gilde soll Spieler und NPCs an denselben Treffpunkt bringen: Begleiter finden, Gruppen bilden, Liefer- oder Rettungsaufträge annehmen sowie Ansehen und Ränge erwerben. Aufträge sollen tatsächliche Güter und finanzierte Belohnungen nutzen. Der vorgeschlagene erste Nachweis ist eine Lieferung, deren Bestandsänderungen, Eigentum und Belohnung genau einmal verbucht werden und Neustart und Neuverbindung überstehen. Diese Mechaniken sind gewünschte Vision und vorläufiges Konzept, noch keine nachgewiesenen Funktionen.\n\nDer vorgeschlagene Weg beginnt mit einer lokal zusammenhängenden Siedlung und Route. Danach folgen ein gemeinsam spielbarer Ausschnitt, passende Nachbarregionen sowie weitere Aktivitäten und Werkzeuge für eigene Inhalte. Diese Reihenfolge ist vorläufig und hat keine zugesagten Termine. Die aktuellen Vorführungen bleiben getrennte Entwicklungsszenen; sie belegen noch keine zusammenhängende persistente Online-Welt.\n\nDie bisherigen Roadmap-Termine sind aufgehoben. Öffentlicher Release und Beta sind TBA, die übrigen technischen Meilensteine haben noch keine Liefertermine.',
    },
    layout: 'text',
    links: [{ label: { en: 'World vision', de: 'Weltvision' }, href: 'https://arn-c0de.de/projects/qlink/#vision' }],
    tags: ['qlink', 'vision', 'sandbox', 'persistent-world'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-10-qlink-devlog-trees-herbs.md
  {
    id: 'qlink-devlog-trees-herbs',
    status: 'done',
    date: '2026-12-09',
    title: { en: 'QLink: felling trees, a housewright\'s kit and herb foraging', de: 'QLink: Bäume fällen, Zimmermanns-Set und Kräuter sammeln' },
    text: { en: 'QLink has gained tree felling, a housewright\'s kit and herb foraging. The engine is still in very early development.', de: 'In QLink kann man jetzt Bäume fällen und Kräuter sammeln, dazu kommt ein Werkzeugsatz für den Hausbau. Die Engine ist noch in einer sehr frühen Entwicklungsphase.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-devlog-trees-herbs.webp', alt: { en: 'QLink renders: a felled log beside a fresh tree stump on a leaf-covered forest floor; a character in a green tunic swinging an axe at a large tree trunk; rows of flowering herbs in tilled soil at the edge of a wood.', de: 'QLink renders: a felled log beside a fresh tree stump on a leaf-covered forest floor; a character in a green tunic swinging an axe at a large tree trunk; rows of flowering herbs in tilled soil at the edge of a wood.' } }, { src: '/timeline/qlink-devlog-trees-herbs-2.webp', alt: { en: 'QLink renders: a felled log beside a fresh tree stump on a leaf-covered forest floor; a character in a green tunic swinging an axe at a large tree trunk; rows of flowering herbs in tilled soil at the edge of a wood.', de: 'QLink renders: a felled log beside a fresh tree stump on a leaf-covered forest floor; a character in a green tunic swinging an axe at a large tree trunk; rows of flowering herbs in tilled soil at the edge of a wood.' } }, { src: '/timeline/qlink-devlog-trees-herbs-3.webp', alt: { en: 'QLink renders: a felled log beside a fresh tree stump on a leaf-covered forest floor; a character in a green tunic swinging an axe at a large tree trunk; rows of flowering herbs in tilled soil at the edge of a wood.', de: 'QLink renders: a felled log beside a fresh tree stump on a leaf-covered forest floor; a character in a green tunic swinging an axe at a large tree trunk; rows of flowering herbs in tilled soil at the edge of a wood.' } }],
    tags: ['qlink', 'gamedev'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-11-brief-adf006aa8421412bab02cec613e2deb0.md
  {
    id: 'qlink-bodycam-shoothouse-run-with-new-movement-mechanics',
    status: 'done',
    date: '2026-12-11T18:17',
    title: { en: 'QLink: bodycam shoothouse run with new movement mechanics', de: 'QLink: Bodycam-Lauf durchs Shoothouse mit neuen Bewegungsmechaniken' },
    text: { en: 'A new Short shows a full shoothouse run in bodycam mode, with new movement mechanics and reworked weapons. This is an early version with known bugs, for example the arm can ride up when standing too close to a wall. Bodycam mode can be switched off completely.', de: 'Ein neues Short zeigt einen kompletten Lauf durchs Shoothouse im Bodycam-Modus, mit neuen Bewegungsmechaniken und überarbeiteten Waffen. Es ist eine frühe Version mit bekannten Fehlern, zum Beispiel kann der Arm zu nah an einer Wand nach oben rutschen. Der Bodycam-Modus lässt sich komplett abschalten.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-bodycam-shoothouse-run-with-new-movement-mechanics.webp', alt: { en: 'QLink engine renders in first person: a pistol aimed at a wooden barricade in a lit waiting room with blue chairs and a vending machine, a pistol aimed through tall storage racks in a dim warehouse, and a rifle held in a dim bedroom with barred windows', de: 'Ego-Ansicht in der QLink-Engine: Eine Pistole feuert in einem dunklen Shoothouse-Raum mit hohen Lagerregalen und vergitterten Fenstern' } }, { src: '/timeline/qlink-bodycam-shoothouse-run-with-new-movement-mechanics-2.webp', alt: { en: 'QLink engine renders in first person: a pistol aimed at a wooden barricade in a lit waiting room with blue chairs and a vending machine, a pistol aimed through tall storage racks in a dim warehouse, and a rifle held in a dim bedroom with barred windows', de: 'Ego-Ansicht in der QLink-Engine: Eine Pistole feuert in einem dunklen Shoothouse-Raum mit hohen Lagerregalen und vergitterten Fenstern' } }, { src: '/timeline/qlink-bodycam-shoothouse-run-with-new-movement-mechanics-3.webp', alt: { en: 'QLink engine renders in first person: a pistol aimed at a wooden barricade in a lit waiting room with blue chairs and a vending machine, a pistol aimed through tall storage racks in a dim warehouse, and a rifle held in a dim bedroom with barred windows', de: 'Ego-Ansicht in der QLink-Engine: Eine Pistole feuert in einem dunklen Shoothouse-Raum mit hohen Lagerregalen und vergitterten Fenstern' } }],
    tags: ['qlink', 'gamedev', 'shoothouse', 'movement'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-11-brief-38040ab442314f9bb908870d6acbbf21.md
  {
    id: 'qlink-reworked-military-outfits-and-new-hazmat-suits',
    status: 'done',
    date: '2026-12-11T19:39',
    title: { en: 'QLink: reworked military outfits and new hazmat suits', de: 'QLink: überarbeitete Militär-Outfits und neue ABC-Anzüge' },
    text: { en: 'QLink has reworked military outfits and a new modular hazmat suit in four colours and sizes S to XL, with respirator and hood cape. Weapon poses are fully controllable, and weapon positions, controls and gameplay have been reworked.', de: 'QLink hat überarbeitete Militär-Outfits und einen neuen modularen ABC-Anzug in vier Farben und den Größen S bis XL mit Atemschutzmaske und Haubenkragen. Die Waffenposen sind voll steuerbar; Waffenpositionen, Steuerung und Gameplay wurden überarbeitet.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-reworked-military-outfits-and-new-hazmat-suits.webp', alt: { en: 'new models', de: 'QLink-Figuren im ABC-Anzug und im Soldaten-Outfit mit Waffen in verschiedenen Posen' } }, { src: '/timeline/qlink-reworked-military-outfits-and-new-hazmat-suits-2.webp', alt: { en: 'new models', de: 'QLink-Figuren im ABC-Anzug und im Soldaten-Outfit mit Waffen in verschiedenen Posen' } }, { src: '/timeline/qlink-reworked-military-outfits-and-new-hazmat-suits-3.webp', alt: { en: 'new models', de: 'QLink-Figuren im ABC-Anzug und im Soldaten-Outfit mit Waffen in verschiedenen Posen' } }],
    tags: ['qlink', 'gamedev', 'rust'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-11-qlink-plastikbrand.md
  {
    id: 'qlink-plastikbrand',
    status: 'done',
    date: '2026-12-12T17:07',
    title: { en: 'QLink: burning materials can now spread fire', de: 'QLink: Brennende Materialien stecken jetzt Nebenliegendes an' },
    text: { en: 'Plastic and other materials now burn down in a full simulation in QLink and can set neighbouring objects on fire. This is early work, tested offline on PC.', de: 'Kunststoff und andere Materialien brennen in QLink jetzt vollständig simuliert ab und können Nebenliegendes anstecken. Das ist ein früher Stand, offline am PC getestet.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-plastikbrand.webp', alt: { en: 'QLink engine render of a building breaking apart in an explosion', de: 'QLink engine render of a building breaking apart in an explosion' } }, { src: '/timeline/qlink-plastikbrand-2.webp', alt: { en: 'QLink engine render of a building breaking apart in an explosion', de: 'QLink engine render of a building breaking apart in an explosion' } }, { src: '/timeline/qlink-plastikbrand-3.webp', alt: { en: 'QLink engine render of a building breaking apart in an explosion', de: 'QLink engine render of a building breaking apart in an explosion' } }],
    tags: ['qlink', 'simulation', 'fire'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-13-brief-54588f75be8c441f9f351220fb9aa730.md
  {
    id: 'qlink-station-nadir-a-windowless-underground-lab',
    status: 'done',
    date: '2026-12-13T00:52',
    title: { en: 'QLink: Station NADIR, a windowless underground lab', de: 'QLink: Station NADIR, ein fensterloses Untergrundlabor' },
    text: { en: 'Station NADIR is an early lab map built from procedural assets. Room layouts, room sizes, looks, lighting failures and weapon positions change on every start. Missions: a power outage with breakout, or a serum heist. QLife, the central life simulation, controls researchers, Class-D personnel and patrolling soldiers; armed units and creatures also fight each other.', de: 'Station NADIR ist eine frühe Laborkarte aus prozeduralen Assets. Raumaufteilung, Raumgrößen, Aussehen, Lichtausfälle und Waffenpositionen ändern sich bei jedem Start. Missionen: Stromausfall mit Ausbruch oder Serum-Raub. Die Lebenssimulation QLife steuert Forscher, Class-D-Personal und Soldaten; bewaffnete Einheiten und Kreaturen bekämpfen sich auch gegenseitig.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-station-nadir-a-windowless-underground-lab.webp', alt: { en: 'Offline QLink render on an airfield, not inside Station NADIR: a character in a yellow hazmat suit with respirator aims a carbine, shown from three angles', de: 'Offline-Render aus QLink auf einem Flugfeld, nicht aus Station NADIR: eine Figur im gelben Schutzanzug mit Atemmaske zielt mit einem Karabiner, aus drei Blickwinkeln' } }, { src: '/timeline/qlink-station-nadir-a-windowless-underground-lab-2.webp', alt: { en: 'Offline QLink render on an airfield, not inside Station NADIR: a character in a yellow hazmat suit with respirator aims a carbine, shown from three angles', de: 'Offline-Render aus QLink auf einem Flugfeld, nicht aus Station NADIR: eine Figur im gelben Schutzanzug mit Atemmaske zielt mit einem Karabiner, aus drei Blickwinkeln' } }, { src: '/timeline/qlink-station-nadir-a-windowless-underground-lab-3.webp', alt: { en: 'Offline QLink render on an airfield, not inside Station NADIR: a character in a yellow hazmat suit with respirator aims a carbine, shown from three angles', de: 'Offline-Render aus QLink auf einem Flugfeld, nicht aus Station NADIR: eine Figur im gelben Schutzanzug mit Atemmaske zielt mit einem Karabiner, aus drei Blickwinkeln' } }, { src: '/timeline/qlink-station-nadir-a-windowless-underground-lab-4.webp', alt: { en: 'Offline QLink render on an airfield, not inside Station NADIR: a character in a yellow hazmat suit with respirator aims a carbine, shown from three angles', de: 'Offline-Render aus QLink auf einem Flugfeld, nicht aus Station NADIR: eine Figur im gelben Schutzanzug mit Atemmaske zielt mit einem Karabiner, aus drei Blickwinkeln' } }],
    tags: ['qlink', 'gamedev', 'procgen'],
    links: [
      { label: { en: 'Station NADIR: plans and renders', de: 'Station NADIR: Grundrisse und Render' }, href: 'https://arn-c0de.de/projects/qlink/nadir/' },
      { label: { en: 'QLife: the life simulation', de: 'QLife: die Lebenssimulation' }, href: 'https://arn-c0de.de/projects/qlink/qlife/' },
    ],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-13-brief-27d97f68b87b474dbd487fe46c64cf8a.md
  {
    id: 'qlink-sunrise-on-the-river-in-the-market',
    status: 'done',
    date: '2026-12-13T17:19',
    title: { en: 'QLink: sunrise on the river in the market valley', de: 'QLink: Sonnenaufgang am Fluss im Markttal' },
    text: { en: 'A sunrise scene in QLink combines a calendar-driven sun, volumetric clouds, computed river flow, reflections, valley fog and light shafts, with no post-processing. It is not fully photorealistic yet: the stones are angular and the mountains look flat in the haze.', de: 'Eine Sonnenaufgangsszene in QLink verbindet den kalenderabhängigen Sonnenstand, volumetrische Wolken, berechnete Flussströmung, Spiegelungen, Talnebel und Lichtstrahlen, ganz ohne Nachbearbeitung. Fotorealistisch ist sie noch nicht: Die Steine sind kantig und die Berge wirken im Dunst flach.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-sunrise-on-the-river-in-the-market.webp', alt: { en: 'QLink at sunrise, a misty river with rocks and tree reflections, and the valley seen from a wooden bridge', de: 'QLink at sunrise, a misty river with rocks and tree reflections, and the valley seen from a wooden bridge' } }, { src: '/timeline/qlink-sunrise-on-the-river-in-the-market-2.webp', alt: { en: 'QLink at sunrise, a misty river with rocks and tree reflections, and the valley seen from a wooden bridge', de: 'QLink at sunrise, a misty river with rocks and tree reflections, and the valley seen from a wooden bridge' } }],
    tags: ['rendering', 'simulation', 'rust'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-17-brief-6a09ee2e00c649eeb9bf2f135c6b8783.md
  {
    id: 'armour-coverage-maps-in-qlink',
    status: 'done',
    date: '2026-12-17T14:03',
    title: { en: 'Armour coverage maps in QLink', de: 'Schutzkarten für Rüstungen in QLink' },
    text: { en: 'A new dev tool dresses a character in a kit and renders it from four sides next to a protection map. Each body area is coloured by how much energy the gear absorbs from a pistol and a rifle round, using the same hit volumes and armour values as the simulation. Twelve kits run in one pass and land on the review board as sheets.', de: 'Ein neues Entwicklerwerkzeug kleidet eine Figur in ein Kit ein und rendert sie aus vier Seiten neben einer Schutzkarte. Jeder Körperbereich wird danach eingefärbt, wie viel Energie die Ausrüstung von einer Pistolen- und einer Gewehrkugel aufnimmt, mit denselben Trefferkörpern und Rüstungswerten wie die Simulation. Zwölf Kits laufen in einem Durchgang und landen als Sheets auf dem Review-Board.' },
    layout: 'gallery',
    media: [{ src: '/timeline/armour-coverage-maps-in-qlink.webp', alt: { en: 'QLink character in a hazmat suit with respirator and hood cape, plus the hit zones of the body used for damage', de: 'QLink character in a hazmat suit with respirator and hood cape, plus the hit zones of the body used for damage' } }, { src: '/timeline/armour-coverage-maps-in-qlink-2.webp', alt: { en: 'QLink character in a hazmat suit with respirator and hood cape, plus the hit zones of the body used for damage', de: 'QLink character in a hazmat suit with respirator and hood cape, plus the hit zones of the body used for damage' } }],
    tags: ['qlink', 'gamedev', 'simulation'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-17-brief-ff088d85427e475da1b117058b302b93.md
  {
    id: 'qlink-injuries-that-reach-the-body',
    status: 'done',
    date: '2026-12-17T19:41',
    title: { en: 'QLink: injuries that reach the body', de: 'QLink: Verletzungen, die den Körper treffen' },
    text: { en: 'Every QLink character has a full inside: skin, muscle, bone, blood vessels, nerves and organs. It works closely with the medical system, so every hit and injury is simulated and damages the body. A new tool cuts the whole body into colour-coded slices to check the anatomy.', de: 'Jede QLink-Figur hat ein vollständiges Innenleben: Haut, Muskeln, Knochen, Blutgefäße, Nerven und Organe. Es arbeitet eng mit dem Medizinsystem zusammen, sodass jeder Treffer und jede Verletzung simuliert wird und den Körper schädigt. Ein neues Werkzeug schneidet den ganzen Körper in farbcodierte Schichten, um die Anatomie zu prüfen.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-injuries-that-reach-the-body.webp', alt: { en: 'QLink health and hit zones on a character body', de: 'Gesundheits- und Trefferzonen einer QLink-Figur' } }, { src: '/timeline/qlink-injuries-that-reach-the-body-2.webp', alt: { en: 'QLink health and hit zones on a character body', de: 'Gesundheits- und Trefferzonen einer QLink-Figur' } }, { src: '/timeline/qlink-injuries-that-reach-the-body-3.webp', alt: { en: 'QLink health and hit zones on a character body', de: 'Gesundheits- und Trefferzonen einer QLink-Figur' } }],
    tags: ['qlink', 'simulation', 'anatomy'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-17-brief-cab39351564d483caeec1d0a1f9ec30c.md
  {
    id: 'qlink-infection-worsens-vision-and-skin-in-stages',
    status: 'done',
    date: '2026-12-17T21:23',
    title: { en: 'QLink: infection worsens vision and skin in stages', de: 'QLink: Infektion verschlechtert Sicht und Haut stufenweise' },
    text: { en: 'A real infection run (dose 0.45) was rendered in the engine on the shooting range with the headset vision effects. The stages run from about 2% to 95% progress, shortly before transformation. The desktop view uses the same values and vein pattern as an overlay.', de: 'Ein echter Infektionsverlauf (Dosis 0,45) wurde in der Engine auf dem Schießstand mit den Headset-Sichteffekten gerendert. Die Stufen reichen von etwa 2 % bis 95 % Fortschritt, kurz vor der Verwandlung. Die Desktop-Ansicht nutzt dieselben Werte und dasselbe Adernmuster als Overlay.' },
    layout: 'image-right',
    media: [{ src: '/timeline/qlink-infection-worsens-vision-and-skin-in-stages.webp', alt: { en: 'QLink health system render with hit zones, used as a placeholder for the infection stage grid', de: 'QLink health system render with hit zones, used as a placeholder for the infection stage grid' } }],
    tags: ['qlink', 'gamedev', 'simulation'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-20-brief-1d22ce171ed54f82a7a15e450b6e8f93.md
  {
    id: 'qlink-destructible-buildings-and-first-ruins-in-the',
    status: 'done',
    date: '2026-12-20T16:51',
    title: { en: 'QLink: destructible buildings and first ruins in the Zone map', de: 'QLink: zerstörbare Gebäude und erste Ruinen in der Zone-Map' },
    text: { en: 'The new Zone map in QLink is getting its own building kits with village houses and panel blocks, all fully destructible. Work on ruins has started: roofs come off, sag and break, and the hospital can lose part of its facade. This is still early and rough.', de: 'Die neue Zone-Map in QLink bekommt eigene Gebäude-Kits mit Dorfhäusern und Plattenbauten, alle voll zerstörbar. Die Arbeit an Ruinen hat begonnen: Dächer lösen sich, hängen durch und brechen, und das Krankenhaus kann einen Teil seiner Fassade verlieren. Das ist noch früh und unfertig.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-destructible-buildings-and-first-ruins-in-the.webp', alt: { en: '.', de: '.' } }, { src: '/timeline/qlink-destructible-buildings-and-first-ruins-in-the-2.webp', alt: { en: '.', de: '.' } }],
    tags: ['qlink', 'gamedev', 'simulation'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-20-brief-280c517491be4a8ebaa03e641ea8bd7f.md
  {
    id: 'qlink-first-stress-test-with-thousands-of-houses',
    status: 'done',
    date: '2026-12-20T19:51',
    title: { en: 'QLink: first stress test with thousands of houses in the Zone', de: 'QLink: erster Härtetest mit tausenden Häusern in der Zone' },
    text: { en: 'QLink\'s Zone map is in first stress tests with thousands of streamed houses, each enterable with a full interior and items. It runs at about 45 FPS and improving; the goal is a constant 60+ in the complete world. The 2 copy-pasted building variants are for testing only, and houses will vary widely in the game. Frame spikes are not solved yet.', de: 'Die Zone-Map in QLink durchläuft erste Härtetests mit tausenden gestreamten Häusern. Jedes Haus ist begehbar und hat ein volles Interieur mit Items. Aktuell sind es etwa 45 FPS, Tendenz steigend; Ziel sind konstant 60+ in der kompletten Welt. Die 2 kopierten Gebäudevarianten dienen nur zum Testen, im Spiel sollen sich die Häuser stark unterscheiden. Ruckler sind noch nicht gelöst.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-first-stress-test-with-thousands-of-houses.webp', alt: { en: 'building performance tests', de: 'building performance tests' } }, { src: '/timeline/qlink-first-stress-test-with-thousands-of-houses-2.webp', alt: { en: 'building performance tests', de: 'building performance tests' } }],
    tags: ['qlink', 'gamedev', 'performance'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-20-brief-8a03999b06e0455ea8dd69d66fd2241d.md
  {
    id: 'qlink-first-version-of-new-road-textures-in',
    status: 'done',
    date: '2026-12-21T18:34',
    title: { en: 'QLink: first version of new road textures in the Zone', de: 'QLink: erste Version neuer Straßentexturen in der Zone' },
    text: { en: 'Roads in QLink\'s Zone have a first version of new CC0 photographic textures: old patched asphalt on sidewalks, mud with tyre tracks on dirt roads and new gravel edges. They will continue to be improved. Frame rates have not been measured yet.', de: 'Die Straßen in der Zone von QLink haben eine erste Version neuer fotografischer CC0-Texturen: alter geflickter Asphalt auf Gehwegen, Schlamm mit Reifenspuren auf Feldwegen und ein neuer Kiesrand. Sie werden weiter verbessert. Die Bildrate wurde noch nicht gemessen.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-first-version-of-new-road-textures-in.webp', alt: { en: 'new qlink zone 3d roads and textures', de: 'new qlink zone 3d roads and textures' } }, { src: '/timeline/qlink-first-version-of-new-road-textures-in-2.webp', alt: { en: 'new qlink zone 3d roads and textures', de: 'new qlink zone 3d roads and textures' } }, { src: '/timeline/qlink-first-version-of-new-road-textures-in-3.webp', alt: { en: 'new qlink zone 3d roads and textures', de: 'new qlink zone 3d roads and textures' } }, { src: '/timeline/qlink-first-version-of-new-road-textures-in-4.webp', alt: { en: 'new qlink zone 3d roads and textures', de: 'new qlink zone 3d roads and textures' } }],
    tags: ['qlink', 'gamedev', 'textures'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-19-brief-c1c7238769244963961b9eb0a03477f5.md
  {
    id: 'new-usable-furniture-in-qlink',
    status: 'done',
    date: '2026-12-21T21:19',
    title: { en: 'New usable furniture in QLink', de: 'Neue benutzbare Möbel in QLink' },
    text: { en: 'QLink has new furniture assets: a dresser, a twelve-drawer apothecary cabinet, a sideboard with swing doors, a hutch with a shelf top and a rustic wooden shelf. Every drawer and door can be used, with the mouse on a monitor and with your hands in VR.', de: 'QLink hat neue Möbel: eine Kommode, einen Apothekerschrank mit zwölf Schubladen, ein Sideboard mit Flügeltüren, einen Schrank mit Regalaufsatz und ein rustikales Holzregal. Jede Schublade und Tür lässt sich benutzen, am Monitor mit der Maus und in VR mit den Händen.' },
    layout: 'gallery',
    media: [{ src: '/timeline/new-usable-furniture-in-qlink.webp', alt: { en: '.', de: '.' } }, { src: '/timeline/new-usable-furniture-in-qlink-2.webp', alt: { en: '.', de: '.' } }],
    tags: ['qlink', 'gamedev', 'vr'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-23-brief-4d02af1fdcad4630bd2d49fe41c9522e.md
  {
    id: 'qlink-a-walkable-drivable-multi-crew-apc',
    status: 'done',
    date: '2026-12-24T14:09',
    title: { en: 'QLink: a walkable, drivable multi-crew APC', de: 'QLink: begehbarer, fahrbarer APC für mehrere Besatzungsmitglieder' },
    text: { en: 'QLink now has an armoured personnel carrier that can be walked through and driven by a multi-person crew, with simulated weapons and a turret. It transports both players and NPCs. This is early development work, and there is no public build.', de: 'QLink hat jetzt einen Mannschaftstransporter, den man begehen und mit mehreren Besatzungsmitgliedern fahren kann, mit simulierten Waffen und Geschützturm. Er transportiert sowohl Spieler als auch NPCs. Das ist eine frühe Entwicklungsarbeit, einen öffentlichen Build gibt es nicht.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-a-walkable-drivable-multi-crew-apc.webp', alt: { en: 'walkable, drivable multi-crew APC with weapons and a turret, carrying players and NPCs', de: 'walkable, drivable multi-crew APC with weapons and a turret, carrying players and NPCs' } }, { src: '/timeline/qlink-a-walkable-drivable-multi-crew-apc-2.webp', alt: { en: 'walkable, drivable multi-crew APC with weapons and a turret, carrying players and NPCs', de: 'walkable, drivable multi-crew APC with weapons and a turret, carrying players and NPCs' } }, { src: '/timeline/qlink-a-walkable-drivable-multi-crew-apc-3.webp', alt: { en: 'walkable, drivable multi-crew APC with weapons and a turret, carrying players and NPCs', de: 'walkable, drivable multi-crew APC with weapons and a turret, carrying players and NPCs' } }, { src: '/timeline/qlink-a-walkable-drivable-multi-crew-apc-4.webp', alt: { en: 'walkable, drivable multi-crew APC with weapons and a turret, carrying players and NPCs', de: 'walkable, drivable multi-crew APC with weapons and a turret, carrying players and NPCs' } }],
    tags: ['qlink', 'vehicles', 'simulation'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-24-brief-7901f87eda8a4805acbaeb2db3e81ef7.md
  {
    id: 'qlink-sentries-man-the-watchtowers',
    status: 'done',
    date: '2026-12-25T16:07',
    title: { en: 'QLink: sentries man the watchtowers', de: 'QLink: Wachposten besetzen die Wachtürme' },
    text: { en: 'NPC sentries now climb the watchtowers rung by rung with the rifle on their back, take aim and climb down again. Each tower has a doorway from the ladder and open sights. People in the zone also wear their faction\'s kit.', de: 'NPC-Wachposten steigen jetzt Sprosse für Sprosse mit dem Gewehr auf dem Rücken auf die Wachtürme, legen an und klettern wieder hinunter. Jeder Turm hat einen Einstieg von der Leiter und freie Sicht. Die Menschen in der Zone tragen außerdem die Ausrüstung ihrer Fraktion.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-sentries-man-the-watchtowers.webp', alt: { en: '-', de: '-' } }, { src: '/timeline/qlink-sentries-man-the-watchtowers-2.webp', alt: { en: '-', de: '-' } }, { src: '/timeline/qlink-sentries-man-the-watchtowers-3.webp', alt: { en: '-', de: '-' } }, { src: '/timeline/qlink-sentries-man-the-watchtowers-4.webp', alt: { en: '-', de: '-' } }],
    tags: ['qlink', 'gamedev'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-26-brief-54096d97106044239ef76ec378a0619b.md
  {
    id: 'a-lada-joins-qlink-s-vehicles',
    status: 'done',
    date: '2026-12-26T14:07',
    title: { en: 'A Lada joins QLink\'s vehicles', de: 'Ein Lada kommt zu den Fahrzeugen in QLink' },
    text: { en: 'QLink is getting a new vehicle: a Lada. The engine is still in very early development.', de: 'QLink bekommt ein neues Fahrzeug: einen Lada. Die Engine ist noch in einem sehr frühen Entwicklungsstand.' },
    layout: 'image-right',
    media: [{ src: '/timeline/a-lada-joins-qlink-s-vehicles.webp', alt: { en: '-', de: 'Zerfurchter Feldweg in QLink durch eine Wiesenlandschaft mit Büschen und Bäumen unter bewölktem Himmel' } }],
    tags: ['qlink', 'vehicles'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-27-brief-a77ce41b74e44377ad8047a803032e4b.md
  {
    id: 'a-working-in-game-smartphone-in-qlink',
    status: 'done',
    date: '2026-12-27T14:06',
    title: { en: 'A working in-game smartphone in QLink', de: 'Ein funktionierendes Smartphone im Spiel in QLink' },
    text: { en: 'QLink now has a working in-game smartphone with apps. Players can use it to send each other photos and to chat. The engine is still in early development and has no public server yet.', de: 'QLink hat jetzt ein funktionierendes Smartphone mit Apps im Spiel. Spieler können sich damit gegenseitig Fotos schicken und chatten. Die Engine ist noch früh in der Entwicklung und hat noch keinen öffentlichen Server.' },
    layout: 'image-right',
    media: [{ src: '/timeline/a-working-in-game-smartphone-in-qlink.webp', alt: { en: '..', de: 'Eine Figur in rotem Hemd winkt hinter einem Marktstand in QLink mit Brotlaiben und Tonkrügen' } }],
    tags: ['qlink', 'gamedev', 'multiplayer'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-26-brief-348f0a08e8ef4fb997335a5debe402b3.md
  {
    id: 'qlink-working-snack-and-drink-vending-machines',
    status: 'done',
    date: '2026-12-28T15:08',
    title: { en: 'QLink: working snack and drink vending machines', de: 'QLink: funktionierende Snack- und Getränkeautomaten' },
    text: { en: 'QLink now has snack and drink vending machines, and they are fully functional. The engine is still in very early development and there is no public build yet.', de: 'QLink hat jetzt Snack- und Getränkeautomaten, die voll funktionsfähig sind. Die Engine ist noch in einer sehr frühen Entwicklungsphase, einen öffentlichen Build gibt es noch nicht.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-working-snack-and-drink-vending-machines.webp', alt: { en: 'In-game screenshots of vending machines in QLink: a character stands before an orange snack machine and a red cola machine beside a sports court; another faces a snack machine, a blue drink machine and a coffee machine, with a stool and a standing table nearby.', de: 'In-game screenshots of vending machines in QLink: a character stands before an orange snack machine and a red cola machine beside a sports court; another faces a snack machine, a blue drink machine and a coffee machine, with a stool and a standing table nearby.' } }, { src: '/timeline/qlink-working-snack-and-drink-vending-machines-2.webp', alt: { en: 'In-game screenshots of vending machines in QLink: a character stands before an orange snack machine and a red cola machine beside a sports court; another faces a snack machine, a blue drink machine and a coffee machine, with a stool and a standing table nearby.', de: 'In-game screenshots of vending machines in QLink: a character stands before an orange snack machine and a red cola machine beside a sports court; another faces a snack machine, a blue drink machine and a coffee machine, with a stool and a standing table nearby.' } }],
    tags: ['qlink', 'gamedev'],
    project: 'QLink-preview',
  },
  // From the social manager: 2026-12-26-brief-681b663189384a4c9691286fab3c63af.md
  {
    id: 'qlink-gets-a-first-farming-system',
    status: 'done',
    date: '2027-01-01T12:09',
    title: { en: 'QLink gets a first farming system', de: 'QLink bekommt ein erstes Landwirtschaftssystem' },
    text: { en: 'QLink now has a first version of its farming system. It covers field work such as ploughing, planting, mowing and threshing. The engine is still in very early development.', de: 'QLink hat jetzt eine erste Version eines Landwirtschaftssystems. Es deckt Feldarbeiten wie Pflügen, Pflanzen, Mähen und Dreschen ab. Die Engine ist noch in einer sehr frühen Entwicklungsphase.' },
    layout: 'gallery',
    media: [{ src: '/timeline/qlink-gets-a-first-farming-system.webp', alt: { en: '.', de: '.' } }, { src: '/timeline/qlink-gets-a-first-farming-system-2.webp', alt: { en: '.', de: '.' } }],
    tags: ['qlink', 'farming', 'simulation'],
    project: 'QLink-preview',
  },
]

export default timeline
