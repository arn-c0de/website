import { NADIR_PATH, PACKS_PATH, PACKS_TITLE, QLIFE_PATH, SCP_PACK_PATH, SCP_PACK_TITLE, same, type Article, type ArticleFigure, type Text } from './qlinkArticle'

const RERENDERED = ['researcher', 'technician', 'security', 'task-force', 'class-d', 'class-d-world', 'lab-suit', 'hazard-team']

function shot(name: string, width: number, height: number, en: string, de: string): ArticleFigure {
  const date = RERENDERED.includes(name) ? '2026-12-13' : '2026-12-12'
  return { src: `/qlink/packs/${name}.webp`, width, height, caption: { en, de }, alt: { en, de }, date }
}

const row = (...cells: [string, string][]) => cells.map(([en, de]) => ({ en, de }))

const early: Text = {
  en: 'This is an early stage. Right now the pack is mainly used for QLife: its figures are dangers for the people there to see, warn each other about and flee from. Looks, movement, sounds and behaviour will be polished later.',
  de: 'Das ist eine frühe Phase. Im Moment wird das Pack hauptsächlich für QLife genutzt: Seine Figuren sind Gefahren, die die Menschen dort sehen, vor denen sie einander warnen und fliehen. Aussehen, Bewegung, Klang und Verhalten werden später noch ausgearbeitet.',
}

export const scpPackArticle: Article = {
  path: SCP_PACK_PATH,
  title: SCP_PACK_TITLE,
  parent: { path: PACKS_PATH, label: PACKS_TITLE },
  description: {
    en: 'The first content pack for QLink, at an early stage: SCP figures, staff uniforms, missions and scenes, with their credits and license.',
    de: 'Das erste Inhaltspaket für QLink, in früher Phase: SCP-Figuren, Personaluniformen, Missionen und Szenen mit Nachweisen und Lizenz.',
  },
  hero: shot('lab-suit', 1400, 583, 'Sealed lab suit from the SCP pack.', 'Laborschutzanzug aus dem SCP-Pack.'),
  facts: [
    [same('Status'), { en: 'Early stage', de: 'Frühe Phase' }],
    [{ en: 'Pack', de: 'Pack' }, same('SCP')],
    [{ en: 'Figures in the engine', de: 'Figuren in der Engine' }, same('SCP-049, SCP-096')],
    [{ en: 'Outfits', de: 'Outfits' }, same('8')],
    [{ en: 'Missions', de: 'Missionen' }, same('2')],
    [{ en: 'Mainly used for', de: 'Hauptsächlich für' }, same('QLife')],
  ],
  sections: [
    {
      id: 'stage',
      title: { en: 'Where it stands', de: 'Stand' },
      paragraphs: [early],
      links: [
        { label: { en: 'QLife', de: 'QLife' }, href: QLIFE_PATH },
        { label: same('Station NADIR'), href: NADIR_PATH },
        { label: { en: 'All content packs', de: 'Alle Content Packs' }, href: PACKS_PATH },
      ],
    },
    {
      id: 'list',
      title: { en: 'SCP list', de: 'SCP-Liste' },
      table: {
        caption: { en: 'SCPs in the pack and candidates', de: 'SCPs im Pack und Kandidaten' },
        columns: row(['SCP', 'SCP'], ['State', 'Stand'], ['What there is, or what is proposed', 'Was da ist oder vorgeschlagen ist']),
        rows: [
          row(['SCP\u2011049', 'SCP\u2011049'], ['In the engine, early', 'In der Engine, früh'], ['Plague doctor body, behaviour, synthesised voice, interview scene', 'Körper des Pestdoktors, Verhalten, synthetische Stimme, Interview-Szene']),
          row(['SCP\u2011096', 'SCP\u2011096'], ['In the engine, early', 'In der Engine, früh'], ['Own body with opening jaw, gait, behaviour, synthesised voice', 'Eigener Körper mit aufreißendem Kiefer, Gang, Verhalten, synthetische Stimme']),
          row(['SCP\u2011173', 'SCP\u2011173'], ['Candidate, not built', 'Kandidat, nicht gebaut'], ['Keep it in sight while restoring a wing’s lighting', 'Im Blick behalten, während das Licht eines Flügels wiederhergestellt wird']),
          row(['SCP\u2011079', 'SCP\u2011079'], ['Candidate, not built', 'Kandidat, nicht gebaut'], ['Check what a terminal claims against shift records', 'Aussagen eines Terminals mit Schichtprotokollen vergleichen']),
          row(['SCP\u20115031', 'SCP\u20115031'], ['Candidate, not built', 'Kandidat, nicht gebaut'], ['Indirect observation under two test conditions', 'Indirekte Beobachtung unter zwei Testbedingungen']),
        ],
        note: {
          en: 'A research catalogue of 10,812 source records collects names, credits and sources for later choices. A record there does not mean the pack will use it.',
          de: 'Ein Recherchekatalog mit 10.812 Quelleneinträgen sammelt Namen, Urheber und Quellen für spätere Entscheidungen. Ein Eintrag dort heißt nicht, dass das Pack ihn nutzt.',
        },
      },
    },
    {
      id: 'figures',
      title: { en: 'Figures', de: 'Figuren' },
      gallery: [
        shot('049-full', 800, 1000, 'SCP-049.', 'SCP-049.'),
        shot('049-mask', 800, 1000, 'SCP-049, the mask.', 'SCP-049, die Maske.'),
        shot('096-full', 1200, 1500, 'SCP-096, standing.', 'SCP-096, stehend.'),
        shot('096-face', 1200, 1500, 'SCP-096, face.', 'SCP-096, Gesicht.'),
        shot('096-scream', 1200, 1500, 'SCP-096 with the jaw open.', 'SCP-096 mit offenem Kiefer.'),
      ],
    },
    {
      id: 'outfits',
      title: { en: 'Outfits', de: 'Outfits' },
      paragraphs: [
        {
          en: 'Six staff uniforms with emblem and lettering, the orange Class D coverall and a lab coat. Sealed suits carry name cards. These are engine renders in a preview view; some still show cloth flaws.',
          de: 'Sechs Personaluniformen mit Emblem und Schrift, der orange Class-D-Overall und ein Laborkittel. Die Schutzanzüge tragen Namensschilder. Das sind Engine-Render in einer Vorschauansicht; manche zeigen noch Stofffehler.',
        },
      ],
      gallery: [
        shot('researcher', 1200, 750, 'Researcher', 'Forscher'),
        shot('technician', 1200, 750, 'Technician', 'Techniker'),
        shot('security', 1200, 750, 'Site security', 'Standortwache'),
        shot('task-force', 1200, 750, 'Task force', 'Einsatzteam'),
        shot('lab-suit', 1400, 583, 'Lab suit', 'Laborschutzanzug'),
        shot('hazard-team', 1400, 583, 'Hazard team', 'Gefahrstoffteam'),
        shot('class-d', 1200, 750, 'Class D coverall', 'Class-D-Overall'),
        shot('class-d-world', 1200, 1500, 'Class D coverall in a world', 'Class-D-Overall in einer Welt'),
      ],
    },
    {
      id: 'scenes',
      title: { en: 'Missions and scenes', de: 'Missionen und Szenen' },
      list: [
        { en: 'First contact (NADIR): SCP-049 waits in the biology laboratory, SCP-096 in the generator room.', de: 'First contact (NADIR): SCP-049 wartet im Biologielabor, SCP-096 im Generatorraum.' },
        { en: 'Serum raid (NADIR): slip in during the incident, take the serum and get out past a retrieval squad and the specimens.', de: 'Serum raid (NADIR): während des Zwischenfalls eindringen, das Serum holen und an Bergungstrupp und Wesen vorbei entkommen.' },
        { en: 'Scenes for the clip maker: an SCP-049 interview, a reception scene, an SCP-096 study and a Class D wardrobe.', de: 'Szenen für den Clipmaker: ein Interview mit SCP-049, eine Empfangsszene, eine Studie zu SCP-096 und die Class-D-Kleidung.' },
      ],
      paragraphs: [
        {
          en: 'The missions have not been played live yet.',
          de: 'Die Missionen wurden noch nicht live gespielt.',
        },
      ],
    },
    {
      id: 'credits',
      title: { en: 'Credits and license', de: 'Nachweise und Lizenz' },
      list: [
        { en: 'SCP-049 by Gabriel Jade, rewritten by djkaktus and Gabriel Jade, SCP Wiki.', de: 'SCP-049 von Gabriel Jade, neu geschrieben von djkaktus und Gabriel Jade, SCP-Wiki.' },
        { en: 'SCP-096 by Dr Dan, SCP Wiki.', de: 'SCP-096 von Dr Dan, SCP-Wiki.' },
        { en: 'SCP Foundation emblem by Aelanna, SCP Wiki, redrawn for the uniforms.', de: 'Emblem der SCP Foundation von Aelanna, SCP-Wiki, für die Uniformen neu gezeichnet.' },
        { en: '“We Need To Talk About Fifty-Five” by qntm, SCP Wiki (reception scene).', de: '„We Need To Talk About Fifty-Five“ von qntm, SCP-Wiki (Empfangsszene).' },
        { en: 'Security Clearance Levels (Class D) by SCP Wiki contributors.', de: 'Security Clearance Levels (Class D) von Mitwirkenden des SCP-Wiki.' },
      ],
      paragraphs: [
        {
          en: 'The pack’s adaptations and the pictures of them on this page are licensed CC BY-SA 3.0.',
          de: 'Die Adaptionen des Packs und ihre Bilder auf dieser Seite stehen unter CC BY-SA 3.0.',
        },
      ],
      links: [
        { label: same('SCP Wiki'), href: 'https://scp-wiki.wikidot.com/' },
        { label: same('CC BY-SA 3.0'), href: 'https://creativecommons.org/licenses/by-sa/3.0/' },
      ],
    },
  ],
}

export const packsArticle: Article = {
  path: PACKS_PATH,
  title: PACKS_TITLE,
  description: {
    en: 'Optional content packs for QLink. Each pack has a page of its own with what it adds, its state, credits and license.',
    de: 'Optionale Inhaltspakete für QLink. Jedes Pack hat eine eigene Seite mit Inhalt, Stand, Nachweisen und Lizenz.',
  },
  hero: scpPackArticle.hero,
  facts: [
    [{ en: 'Packs', de: 'Packs' }, same('1')],
    [{ en: 'First pack', de: 'Erstes Pack' }, same('SCP')],
    [same('Status'), { en: 'Early stage', de: 'Frühe Phase' }],
  ],
  sections: [
    {
      id: 'what',
      title: { en: 'What a pack is', de: 'Was ein Pack ist' },
      paragraphs: [
        {
          en: 'A content pack is optional. It adds missions, characters, clothing, dialogue and scenes to the engine and brings its own credits and license notices. The engine runs without it.',
          de: 'Ein Inhaltspaket ist optional. Es ergänzt die Engine um Missionen, Figuren, Kleidung, Dialoge und Szenen und bringt eigene Nachweise und Lizenzhinweise mit. Die Engine läuft auch ohne.',
        },
      ],
      links: [{ label: { en: 'Contribute to packs', de: 'Bei Packs mitmachen' }, href: '/projects/qlink/#contribute' }],
    },
    {
      id: 'scp',
      title: same('SCP Pack'),
      paragraphs: [
        {
          en: 'SCP figures, staff uniforms, two missions on Station NADIR and scenes for the clip maker. Early stage, so far mainly used for QLife.',
          de: 'SCP-Figuren, Personaluniformen, zwei Missionen auf Station NADIR und Szenen für den Clipmaker. Frühe Phase, bisher hauptsächlich für QLife genutzt.',
        },
      ],
      gallery: [
        shot('096-face', 1200, 1500, 'SCP-096, licensed CC BY-SA 3.0; credits on the pack page.', 'SCP-096, Lizenz CC BY-SA 3.0; Nachweise auf der Pack-Seite.'),
        shot('049-mask', 800, 1000, 'SCP-049, licensed CC BY-SA 3.0; credits on the pack page.', 'SCP-049, Lizenz CC BY-SA 3.0; Nachweise auf der Pack-Seite.'),
      ],
      links: [{ label: { en: 'Open the SCP pack page', de: 'Zur Seite des SCP-Packs' }, href: SCP_PACK_PATH }],
    },
  ],
}
