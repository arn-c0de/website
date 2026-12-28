import type { Project } from './types'

/** Where inquiries go; shared with the address shown on the Contact tab. */
export const INQUIRY_EMAIL = 'arn-c0de@protonmail.com'

/** Most mail clients choke on very long mailto URLs; Outlook is the strictest. */
export const MAILTO_LIMIT = 1900

/**
 * Neutral wording on purpose: this is a way to get in touch about the work,
 * not a price list. No "commissioned", no rates, no budget field.
 */
export const INQUIRY_TYPES = [
  { id: 'question', label: 'Question about a project' },
  { id: 'access', label: 'Test access or early build' },
  { id: 'assets', label: 'Contribute assets to QLink' },
  { id: 'build', label: 'Something you would like built' },
  { id: 'collaboration', label: 'Collaboration' },
  { id: 'issue', label: 'Bug or feature request' },
  { id: 'licensing', label: 'Licence or sublicence for a tool' },
  { id: 'other', label: 'Something else' },
] as const

export type InquiryTypeId = (typeof INQUIRY_TYPES)[number]['id']

/**
 * The QLink asset areas a contributor can ask to join. Most are a private
 * repository of the QLink-Engine organisation on GitHub (world, effects
 * and controls have none of their own yet); access is by invitation, so the request needs the contributor's GitHub username.
 */
export const QLINK_ASSET_AREAS = [
  { id: 'qlink-weapons', title: 'QLink assets: Weapons', short: 'Weapons', text: 'Firearms, melee weapons, bows and explosives', keywords: 'weapon gun rifle sword bow arrow 3d model blender gltf' },
  { id: 'qlink-vehicles', title: 'QLink assets: Vehicles', short: 'Vehicles', text: 'Cars, trucks, boats and aircraft, with cockpits', keywords: 'vehicle car truck aircraft plane helicopter cockpit 3d model' },
  { id: 'qlink-buildings', title: 'QLink assets: Buildings', short: 'Buildings', text: 'Architecture, building kits, furniture and props', keywords: 'building architecture house furniture props level kit' },
  { id: 'qlink-clothes', title: 'QLink assets: Clothes', short: 'Clothes', text: 'Garments, armour shells and helmets', keywords: 'clothing garment armour helmet fashion pattern' },
  { id: 'qlink-tools', title: 'QLink assets: Tools', short: 'Tools', text: 'Hand and work tools', keywords: 'tools spade axe hammer saw props' },
  { id: 'qlink-nature', title: 'QLink assets: Nature', short: 'Nature', text: 'Plants, trees, ground cover and livestock', keywords: 'nature vegetation tree plant grass animal livestock' },
  { id: 'qlink-characters', title: 'QLink assets: Characters', short: 'Characters', text: 'Bodies, faces and animation clips', keywords: 'character body face animation rig mocap' },
  { id: 'qlink-sounds', title: 'QLink assets: Sound Designer', short: 'Sound Designer', text: 'Synthesised sound designs, no recordings', keywords: 'sound audio synthesis sfx design' },
  { id: 'qlink-world', title: 'QLink assets: World Designer', short: 'World Designer', text: 'Places, landscapes and level layouts', keywords: 'world level design map terrain landscape environment editor' },
  { id: 'qlink-effects', title: 'QLink assets: Effect Designer', short: 'Effect Designer', text: 'Smoke, fire, explosions and particles', keywords: 'effects vfx fx particles smoke fire explosion shader' },
  { id: 'qlink-controls', title: 'QLink assets: Control Layout Designer', short: 'Control Layout Designer', text: 'Controls and button layouts for PC and VR', keywords: 'controls control layout input bindings keyboard mouse controller buttons ux steuerung tastenbelegung' },
  { id: 'qlink-textures', title: 'QLink assets: Textures', short: 'Textures', text: 'Texture sources and packs', keywords: 'texture material pbr albedo normal map painting' },
  { id: 'qlink-packs', title: 'QLink assets: Content Packs', short: 'Content Packs', text: 'Optional scenes and assets for Clipmaker', keywords: 'content packs szenenpakete clipmaker animation lab scp story wardrobe credits attribution license lizenz quellen' },
] as const

export type QLinkAssetAreaId = (typeof QLINK_ASSET_AREAS)[number]['id']

/** GitHub's own rule: 1–39 letters, digits or single hyphens, not at either end. */
export function looksLikeGitHubUser(value: string): boolean {
  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(value.trim().replace(/^@/, ''))
}

/**
 * The pickable catalogue. Long enough to need the search box in the modal, and
 * every entry maps to work that actually exists in the repositories.
 * `keywords` only feeds the search — it never appears in the UI.
 */
export const SERVICE_AREAS = [
  { id: 'unsure', title: "I'm not sure yet", keywords: 'help advice unclear discuss scoping unsure' },
  { id: 'firmware', title: 'ESP32 & Arduino firmware', keywords: 'embedded microcontroller esp32 esp8266 arduino c cpp platformio' },
  { id: 'lora', title: 'LoRa & mesh networking', keywords: 'radio rf long range mesh multi-hop relay lorawan' },
  { id: 'sensors', title: 'Sensors & data acquisition', keywords: 'adc emg biosignal measurement sampling gpio spectrum fft oscilloscope' },
  { id: 'hid', title: 'USB HID & input devices', keywords: 'keyboard macro pad atmega32u4 pro micro encoder button panel joystick' },
  { id: 'wireless', title: 'WiFi & Bluetooth scanning', keywords: 'wardriving ble beacon signal mapping survey rssi' },
  { id: 'ota', title: 'OTA updates & device management', keywords: 'firmware update provisioning fleet bootloader sd card launcher' },
  { id: 'netmon', title: 'Network monitoring', keywords: 'traffic flows live view connections bandwidth ntopng' },
  { id: 'capture', title: 'Packet capture & analysis', keywords: 'pcap wireshark tcpdump sniffing fritzbox forensics' },
  { id: 'detection', title: 'Intrusion & flood detection', keywords: 'ids arp spoofing dhcp syn flood firewall nftables defence' },
  { id: 'crypto', title: 'Encryption & key management', keywords: 'pgp gnupg gpg openpgp keys signing backup secure storage aes' },
  { id: 'hardening', title: 'Server hardening & monitoring', keywords: 'linux ssh login alerts ntfy observability logs auditing vps' },
  { id: 'llm', title: 'Local LLMs & RAG', keywords: 'ollama assistant retrieval augmented generation embeddings chunking prompt offline ai agent' },
  { id: 'vectordb', title: 'Vector search & embeddings', keywords: 'vector database qdrant chroma faiss pgvector milvus weaviate similarity semantic search index rag' },
  { id: 'databases', title: 'Databases & storage', keywords: 'postgresql postgres mongodb sqlite schema migrations queries indexing files filesystem backup sqlcipher' },
  { id: 'osint', title: 'Web research & OSINT', keywords: 'scraping crawling ethical automation sources multi-hop reasoning' },
  { id: 'pipelines', title: 'Data pipelines & APIs', keywords: 'fastapi postgresql alembic etl ingestion backend rest scheduling' },
  { id: 'dashboards', title: 'Dashboards & visualisation', keywords: 'realtime charts plots globe map dash plotly websocket telemetry' },
  { id: 'desktop', title: 'Desktop applications', keywords: 'qt qt6 pyside gui cross-platform windows linux tkinter' },
  { id: 'android', title: 'Android apps', keywords: 'kotlin jetpack compose mobile mvvm offline sqlcipher room' },
  { id: 'geo', title: 'Maps & geolocation', keywords: 'gps routing markers navigation offline tiles coordinates' },
  { id: 'npcai', title: 'Game AI & NPC goal systems', keywords: 'npc goal system utility ai behaviour tree goap decision making steering pathfinding unity csharp enemy' },
  { id: 'rpgcombat', title: 'Round-based RPG combat systems', keywords: 'turn based fight battle initiative order abilities skills damage formulas stats loot balancing rpg' },
  { id: 'gamesim', title: 'Deterministic simulation & replays', keywords: 'lockstep fixed point tick simulation core replay determinism headless testing rts game' },
  { id: 'questlink', title: 'QLink engine & Linux PCVR', keywords: 'qlink questlink quest 3 pcvr linux usb vr headset stock link rust game engine simulation desktop' },
  { id: 'vrsimulation', title: 'VR simulation world & multiplayer', keywords: 'vr virtual reality simulation multiplayer sessions pc headset desktop 2d shared world rust qlink' },
  { id: 'qlinktester', title: 'QLink test version', keywords: 'qlink test version tester early build invitation quest 3 linux vr preview beta' },
  { id: 'licensing', title: 'Licensing & further use of a tool', keywords: 'licence license sublicence sublicense commercial use redistribution integration permission proprietary rights terms' },
  { id: 'privateaccess', title: 'Private project access & test builds', keywords: 'private access early tester test build preview jobfinder anon-webmirror zombieescape questlink qlink agent office agents' },
  ...QLINK_ASSET_AREAS.map(({ id, title, keywords }) => ({ id, title, keywords: `qlink assets contribute artist ${keywords}` })),
] as const

export type ServiceAreaId = (typeof SERVICE_AREAS)[number]['id']

export const TIMELINES = [
  'No fixed date',
  'As soon as possible',
  'Within a month',
  'Within three months',
  'Later this year',
] as const

export interface RequestDraft {
  name: string
  email: string
  type: InquiryTypeId
  areas: ServiceAreaId[]
  timeline: (typeof TIMELINES)[number]
  message: string
  projects: Project[]
  /** GitHub username, asked for asset contributions: invitations go to it. */
  github?: string
}

export function typeOf(id: InquiryTypeId) {
  return INQUIRY_TYPES.find((t) => t.id === id) ?? INQUIRY_TYPES[0]
}

export function areaTitles(ids: readonly ServiceAreaId[]): string[] {
  return SERVICE_AREAS.filter((a) => ids.includes(a.id)).map((a) => a.title)
}

/** Turns an English label into the visitor's language; English by default. */
export type Translate = (text: string, vars?: Record<string, string | number>) => string
const english: Translate = (text, vars) =>
  vars ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : text

function pad(label: string): string {
  // Never closer than one space, even when a translated label is longer.
  return (label + ':').padEnd(Math.max(11, label.length + 2), ' ')
}

/** A label plus continuation lines aligned under it. */
function block(label: string, values: string[]): string[] {
  const head = pad(label)
  return values.map((v, i) => (i === 0 ? head : ' '.repeat(head.length)) + v)
}

export function buildSubject(draft: RequestDraft, t: Translate = english): string {
  const type = t(typeOf(draft.type).label)
  const projects = draft.projects.map((p) => p.title)
  const areas = areaTitles(draft.areas.filter((id) => id !== 'unsure')).map((a) => t(a))

  const focus = projects.length ? projects : areas
  if (focus.length === 1) return `${type} — ${focus[0]}`
  if (focus.length > 1) return `${type} — ${focus[0]} ${t('+{n} more', { n: focus.length - 1 })}`
  return type
}

/**
 * A plain-text email the visitor only has to send. Everything is assembled in
 * the browser; nothing is transmitted until their own mail client sends it.
 */
export function buildBody(draft: RequestDraft, t: Translate = english): string {
  const lines: string[] = [t('Hello arn-c0de,'), '']

  lines.push(draft.message.trim() || t('(no message)'), '')

  lines.push(t('— Request —'))
  lines.push(pad(t('Type')) + t(typeOf(draft.type).label))

  const areas = areaTitles(draft.areas).map((a) => t(a))
  if (areas.length) lines.push(...block(t('Areas'), areas))

  if (draft.projects.length) {
    lines.push(...block(t('Projects'), draft.projects.map((p) => `${p.title} — ${p.html_url}`)))
  }

  lines.push(pad(t('Timeline')) + t(draft.timeline))
  lines.push('')

  lines.push(t('— Contact —'))
  lines.push(pad(t('Name')) + (draft.name.trim() || t('(not given)')))
  lines.push(pad(t('Email')) + (draft.email.trim() || t('(not given)')))
  const github = draft.github?.trim().replace(/^@/, '')
  if (github) lines.push(pad('GitHub') + `${github} — https://github.com/${github}`)

  return lines.join('\n')
}

export function buildMailto(draft: RequestDraft, t: Translate = english): string {
  const params = new URLSearchParams({
    subject: buildSubject(draft, t),
    body: buildBody(draft, t),
  })
  // URLSearchParams encodes spaces as "+", which mail clients show literally.
  return `mailto:${INQUIRY_EMAIL}?${params.toString().replace(/\+/g, '%20')}`
}

/** Rough check — a full RFC 5322 validation is not worth the false negatives. */
export function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
}
