/**
 * The one file you edit to change what the site shows.
 *
 * Repository data is pulled live from the GitHub API at runtime; everything in
 * here decides which of those repos appear, in what order, and with what text.
 * Nothing else needs touching — commit a change here and the deploy workflow
 * publishes it.
 */

export interface ProjectOverride {
  /** Replaces the repo name as the card headline. */
  title?: string
  /** Replaces the GitHub description. Use when the repo blurb reads poorly. */
  description?: string
  /** Forces a category instead of letting it be inferred from topics. */
  category?: string
  /** Replaces the repo's topic list for display and filtering. */
  topics?: string[]
  /** Extra links shown in the detail panel (demo, docs, release, …). */
  links?: { label: string; href: string }[]
  /** Hides this repo everywhere, same as listing it in `hidden`. */
  hidden?: boolean
  /**
   * Shows the repo even when the filters below would drop it — the case being
   * a fork of my own project while `showForks` is false. Loses to `hidden`.
   */
  show?: boolean
  status?: 'active' | 'research' | 'private' | 'preview' | 'archived'
  /**
   * 'YYYY-MM-DD' on which the site was last checked against the repo. Pushes
   * before it count as seen by the content audit, so a push that is not worth
   * a timeline post stops being reported. See CONTENT.md.
   */
  reviewed?: string
  /**
   * Markdown files from the repo shown on its project page under the readme.
   * Found on their own by name (roadmap, milestones, features, changelog);
   * list paths here to add others or pick a different file, or set false to
   * show none. See lib/repoDocs.ts.
   */
  docs?: string[] | false
}

export interface SiteConfig {
  /** GitHub account the projects are read from. */
  username: string
  /** Repos listed here lead the grid, in exactly this order. */
  featured: string[]
  /** Repos listed here never appear. */
  hidden: string[]
  /** Forks are hidden unless this is true. */
  showForks: boolean
  /** Archived repos are hidden unless this is true. */
  showArchived: boolean
  /**
   * false → only `featured` is shown, everything else sits behind the
   * "show all projects" switch. true → the full list is shown immediately.
   */
  showAllByDefault: boolean
  /** Per-repo text and metadata overrides, keyed by exact repo name. */
  overrides: Record<string, ProjectOverride>
  /**
   * Category inference, evaluated top to bottom — first match wins. A repo
   * matches when one of its topics, or its language, is in `match`.
   */
  categories: { name: string; match: string[] }[]
  /** Fallback category for repos that match nothing above. */
  fallbackCategory: string
}

const config: SiteConfig = {
  username: 'arn-c0de',

  // The strongest by stars, then what is being built right now. Reorder
  // freely — this array is the display order.
  featured: [
    'QLink-preview',
    'JobFinder-private',
    'DeepVision-Web-private',
    'Agent-Office-private',
    'Trace-private',
    'anon-WebMirror-private',
    'PO7-640-Linux-Control-Center',
    'Crawllama',
    'InteractiveChecklists',
    'ANPS-TradeMeUp',
    'Geograbber',
    'seclog-linux',
    'GPG-Meister',
    'Nova.AiLab',
    'Project_Nova',
    'AD8232-EMG',
    'ZombieEscape-Preview',
  ],

  // 'arn-c0de' is the profile README repo, 'website' is this website itself.
  // Drop 'website' from this list if you want the site to list
  // its own source alongside the projects.
  hidden: ['arn-c0de', 'website'],

  showForks: false,
  showArchived: false,
  // Every public repo is on the page from the start; `featured` now only
  // controls which ones lead the grid, not which ones exist.
  showAllByDefault: true,

  overrides: {
    'QLink-preview': {
      title: 'QLink',
      description:
        'Custom game and simulation engine for Linux, written in Rust. Runs on Linux without the Meta Quest Link PC app: the simulation is shown directly as the Link home on Quest 3 over USB, while the same world runs in 2D on the PC desktop. Planned to fully replace the Link app, so Steam and other VR games can be launched through it. Current development scenes cover combat, medical care, water and destruction. The long-term vision is a shared persistent world. Public release and beta: TBA; no public build. Test versions by invitation.',
      category: 'Games & Simulation',
      status: 'preview',
      links: [
        { label: 'Medical V0.2', href: 'https://arn-c0de.de/projects/qlink/medical/' },
        { label: 'Request a test version', href: 'https://github.com/arn-c0de/QLink-preview/issues/new?template=tester-interest.yml' },
        { label: 'Contribute assets', href: 'https://arn-c0de.de/projects/qlink/#contribute' },
        { label: 'IndieDB', href: 'https://www.indiedb.com/engines/qlink-engine' },
        { label: 'Share an idea', href: 'https://github.com/arn-c0de/QLink-preview/issues/new?template=idea.yml' },
        { label: 'Discussions', href: 'https://github.com/arn-c0de/QLink-preview/discussions' },
      ],
    },
    'PO7-640-Linux-Control-Center': {
      title: 'PO7-640 Linux Control Center',
      description:
        'Fan, temperature and RGB lighting control on Linux for the Acer Predator Orion 7000 (PO7-640): hwmon kernel module for the IT8637E Super I/O, po7ctl command line and Qt 6 interface. Initial release, tested on one machine; hardware reports welcome.',
      category: 'Embedded',
      status: 'active',
      links: [
        { label: 'Release v0.1.0', href: 'https://github.com/arn-c0de/PO7-640-Linux-Control-Center/releases/tag/v0.1.0' },
        { label: 'Hardware reports', href: 'https://github.com/arn-c0de/PO7-640-Linux-Control-Center/discussions/categories/hardware-reports' },
        { label: 'Discussions', href: 'https://github.com/arn-c0de/PO7-640-Linux-Control-Center/discussions' },
      ],
    },
    Crawllama: {
      category: 'AI & Agents',
      reviewed: '2026-11-29', // 2026-11-13: dependency bumps only
      links: [{ label: 'Contributing', href: 'https://github.com/arn-c0de/Crawllama#contributing' }],
    },
    InteractiveChecklists: {
      category: 'Mobile',
      links: [{ label: 'Project page', href: 'https://arn-c0de.github.io/InteractiveChecklists/' }],
      reviewed: '2026-11-29', // 2026-09-04: listener binding fix only
    },
    'ANPS-TradeMeUp': { category: 'AI & Agents', reviewed: '2026-11-29' }, // 2026-10-30: SQLAlchemy 2.0 migration and fixes
    Geograbber: {
      title: 'GeoGrabber',
      category: 'Security & Networking',
      reviewed: '2026-11-29', // 2026-08-20: CodeQL fixes only
    },
    'seclog-linux': { category: 'Security & Networking', reviewed: '2026-11-29' }, // 1.0.3 goes out through the social manager
    'GPG-Meister': { category: 'Security & Networking' },
    'GDEF-Counterflood-Software': { reviewed: '2026-11-29' }, // 2026-01-31: re-initialised, no new feature
    'ESP-SATDUMP': {
      description:
        'GPS satellite tracker firmware for ESP32 with a 4-inch TFT: sky view, signal strength per satellite, fix data and the raw NMEA stream from a u-blox NEO-6M.',
    },
    'AD8232-EMG': { category: 'Embedded' },
    // No topics on GitHub; without any it is hard to find through the filters.
    'SanDisk-rescue-SDSSDE30': { topics: ['sandisk', 'ssd', 'usb', 'firmware', 'linux'] },
    'Nova.AiLab': {
      title: 'Nova AI Lab',
      description:
        'Deterministic simulation and diagnostics lab for the AI behind Project Nova / Hashkrieg: NPC goal systems, round-based RPG fights and movement run headless, so a change can be replayed, measured and compared against the branch before it.',
      category: 'Games & Simulation',
      links: [{ label: 'The game', href: 'https://github.com/arn-c0de/Project_Nova' }],
    },
    // A fork of my own repository, so `show` is what keeps it on the page.
    Project_Nova: {
      title: 'Hashkrieg',
      description:
        'Real-time strategy game in the Command & Conquer tradition. Unity 6 and C#, with a deterministic simulation core that runs without Unity, developed in the open. Working title moving from Project Nova to Hashkrieg.',
      category: 'Games & Simulation',
      show: true,
      links: [{ label: 'AI lab', href: 'https://github.com/arn-c0de/Nova.AiLab' }],
    },
    'ZombieEscape-Preview': {
      title: 'ZombieEscape',
      description:
        'Open-world, location-based zombie survival game for Android. Development preview with screenshots, test builds and contribution info.',
      category: 'Mobile',
      status: 'preview',
    },

    // Repos with thin GitHub descriptions.
    'ATMEGA-ButtonPanel': {
      description:
        'ATmega32U4 flight panel with 16-channel multiplexer, rotary encoder and 19+ inputs.',
      category: 'Embedded',
    },
    'ESP32-LABs': {
      description: 'ESP32 laboratory firmware and experiments for red/blue team exercises.',
      category: 'Embedded',
    },
    // Tagged as JavaScript because of its web UI, but the project is firmware.
    'ESP-Pin-spectrum-monitor': { category: 'Embedded' },
    'A-AIO-process-optimization-and-training': {
      title: 'AIO Process Optimization',
      description:
        'Prototyping ground for AOI/AI concepts, built as clean and reproducible building blocks. Proprietary — source is published for reference only.',
      category: 'AI & Agents',
    },
  },

  categories: [
    { name: 'Private', match: ['private-access', 'pcvr'] },
    {
      name: 'AI & Agents',
      match: ['rag', 'llm', 'local-llm', 'knowledge-retrieval', 'multi-hop-reasoning', 'news-analysis', 'market-prediction'],
    },
    {
      name: 'Games & Simulation',
      match: [
        'game-ai', 'npc-goals', 'game-development', 'unity', 'rts', 'turn-based-combat',
        'simulation', 'deterministic-simulation', 'ai-simulation', 'combat-simulation',
        'replay-system', 'C#',
      ],
    },
    {
      name: 'Security & Networking',
      match: [
        'cybersecurity', 'infosec', 'network-security', 'network-monitoring', 'packet-capture',
        'packet-sniffing', 'threat-detection', 'flood-detection', 'arp-spoofing', 'privacy',
        'cryptography', 'encryption', 'gpg', 'openpgp', 'osint', 'wardriving', 'network-analysis',
      ],
    },
    {
      name: 'Embedded',
      match: ['esp32', 'arduino', 'embedded', 'iot', 'lora', 'hid', 'atmega32u4', 'signal-processing', 'C', 'C++'],
    },
    {
      name: 'Mobile',
      match: ['android', 'android-application', 'jetpack-compose', 'mobile-app', 'Kotlin', 'Java'],
    },
  ],

  fallbackCategory: 'Tools',
}

export default config
