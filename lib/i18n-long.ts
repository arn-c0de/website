/**
 * Long passages in both languages, under a short UPPER_CASE key — keeping a
 * whole paragraph as its own key would make every re-wording of the English
 * silently drop the translation. Both languages need this file; the German
 * strings keyed by their English text are in lib/i18n-de.ts, which only the
 * German pages load.
 */
export const LONG: Record<string, { en: string; de: string }> = {
  QLINK_WORLD_MAPS: { en: "World overviews and detail maps with their original render times. The gallery reads published maps directly from GitHub and refreshes on return and every five minutes. New worlds appear automatically after publication.", de: "Übersichten und Detailkarten mit dem ursprünglichen Renderzeitpunkt. Die Galerie lädt veröffentlichte Karten direkt aus GitHub und aktualisiert sich beim Zurückkehren sowie alle fünf Minuten. Neue Karten erscheinen nach ihrer Veröffentlichung automatisch." },
  TIMELINE_LEDE: {
    en: 'What is planned, what I am working on and what is done.',
    de: 'Was geplant ist, woran ich arbeite und was fertig ist.',
  },
  HERO_LEDE: {
    en: 'I build local AI, the harnesses around it and automation: agents that run on your own machine, with tools, budgets and approvals. Alongside that, web apps, backends and embedded. Much of it is open source on GitHub.',
    de: 'Ich baue lokale KI, die Harnesses drumherum und Automatisierung: Agenten, die auf dem eigenen Rechner laufen, mit Werkzeugen, Budgets und Freigaben. Dazu Web-Apps, Backends und Embedded. Vieles davon ist Open Source auf GitHub.',
  },
  QLINK_TEXT: {
    en: 'A Rust sandbox engine for Linux. You shape your own character, explore an abandoned zone of 40 by 40 kilometres, treat patients in the Hospital, and drive cars, trains and boats. The long-term goal is a shared online open world where people, vehicles, weather and medical care interact. Experimental wired PCVR streams from Linux over USB to the stock Quest Link receiver on Quest 3.',
    de: 'Eine Sandbox-Engine in Rust für Linux. Du gestaltest deine eigene Figur, erkundest eine verlassene Zone von 40 mal 40 Kilometern, versorgst Patienten im Hospital und fährst Autos, Züge und Boote. Langfristig sollen Menschen, Fahrzeuge, Wetter und medizinische Versorgung in einer gemeinsamen, online spielbaren offenen Welt zusammenwirken. Der experimentelle PCVR-Modus überträgt das Bild vom Linux-PC per USB an den serienmäßigen Quest-Link-Empfänger der Quest 3.',
  },
  QLINK_DESKTOP_SCENES: {
    en: 'The PC previews are separate scenes. The largest is the Exclusion Zone, 40 by 40 kilometres of streamed lowland with towns, villages, railway and tunnels. Station NADIR is an underground laboratory on five levels. In the Arena, NPCs fight with swords, shields and bows; in No Man’s Land two teams fight over trenches. Biomes, the Market, the Hospital and a race track are scenes of their own.',
    de: 'Die PC-Vorschauen sind getrennte Szenen. Die größte ist die Sperrzone: 40 mal 40 Kilometer Flussniederung mit Städten, Dörfern, Eisenbahn und Tunneln. Station NADIR ist ein unterirdisches Labor auf fünf Ebenen. In der Arena kämpfen NPCs mit Schwertern, Schilden und Bögen, in No Man’s Land kämpfen zwei Teams um Schützengräben. Biomes, der Markt, das Hospital und eine Rennstrecke sind eigene Szenen.',
  },
  QLINK_PATIENT_CARE: {
    en: 'Wounds and fractures affect bleeding, circulation, breathing and consciousness. In the Hospital, you can examine patients, attach individual monitor sensors, apply dressings or splints, and give fluids or medication. Cases can be restarted, and the care review shows the outcome, blood loss and treatment timeline.',
    de: 'Wunden und Brüche beeinflussen Blutverlust, Kreislauf, Atmung und Bewusstsein. Im Hospital kannst du Patienten untersuchen, einzelne Monitorsensoren anschließen, Verbände oder Schienen anlegen und Flüssigkeit oder Medikamente geben. Fälle lassen sich neu starten; die Auswertung zeigt Ergebnis, Blutverlust und den zeitlichen Ablauf der Versorgung.',
  },
  QLINK_CHARACTER_EDITOR: {
    en: 'You edit your own player, not a preview figure: height and build, 60 fine face shapes, 32 hairstyles, 12 beards, skin and eyes, make-up, camouflage, tattoos, voice, and clothes piece by piece. Characters can be saved, searched and undone step by step. The build matters in play, for strength, sprint and endurance. It works on the desktop; the headset has not been checked.',
    de: 'Du bearbeitest deinen eigenen Spieler, keine Vorschaufigur: Größe und Statur, 60 feine Gesichtsformen, 32 Frisuren, 12 Bärte, Haut und Augen, Make-up, Tarnung, Tattoos, Stimme und Kleidung Stück für Stück. Figuren lassen sich speichern und suchen, Änderungen schrittweise zurücknehmen. Die Statur wirkt sich im Spiel auf Kraft, Sprint und Ausdauer aus. Das läuft am Desktop; im Headset ist es noch nicht geprüft.',
  },
  QLINK_ZONE_MAP: {
    en: 'The zone is QLink’s main map and the place where all systems come together: 40 by 40 kilometres of abandoned river lowland with a power plant, a high-rise town, villages, a radar array 148 metres tall, 60 km of railway, a metro and tunnels. Factions, traders, animals and settlers live there. It can be walked on the desktop, but does not run at full frame rate yet.',
    de: 'Die Zone ist die Hauptkarte von QLink und der Ort, an dem alle Systeme zusammenkommen: 40 mal 40 Kilometer verlassene Flussniederung mit Kraftwerk, Hochhausstadt, Dörfern, einer 148 Meter hohen Radaranlage, 60 km Eisenbahn, U-Bahn und Tunneln. Dort leben Fraktionen, Händler, Tiere und Siedler. Sie ist am Desktop begehbar, läuft aber noch nicht mit voller Bildrate.',
  },
  QLINK_SANDBOX_WORK: {
    en: 'New in December: a rowing boat and a workboat that float by the water they displace, trains and buses that run to a timetable, a workshop for tuning vehicles, a phone with apps and chats, cash and bank accounts, traders in the zone, and wild animals that hunt and flee. Most of this has been checked in offline tests and renders. It does not yet add up to a finished, connected game.',
    de: 'Neu im Dezember: ein Ruderboot und ein Arbeitsboot, die durch ihre Wasserverdrängung schwimmen, Züge und Busse nach Fahrplan, eine Werkstatt zum Umbauen von Fahrzeugen, ein Smartphone mit Apps und Chats, Bargeld und Bankkonten, Händler in der Zone und Wildtiere, die jagen und fliehen. Das meiste ist in Offline-Tests und Rendern geprüft. Ein fertiges, zusammenhängendes Spiel ist es noch nicht.',
  },
  QLINK_VR_STATUS: {
    en: 'The wired Linux experiment has displayed a PC-rendered scene on one Quest 3 with one Linux PC and an RTX 3080. That result does not validate every desktop feature in VR. Current headset rendering, wider hardware support and live multiplayer still need validation. Support for standard VR games through OpenXR is planned.',
    de: 'Das kabelgebundene Linux-Experiment hat eine am PC gerenderte Szene auf einer Quest 3 mit einem Linux-PC und einer RTX 3080 angezeigt. Dieses Ergebnis bestätigt noch nicht jede Desktop-Funktion in VR. Die aktuelle Headset-Darstellung, weitere Hardware und Live-Multiplayer müssen noch geprüft werden. Unterstützung für gewöhnliche VR-Spiele über OpenXR ist geplant.',
  },
  QLINK_TEST_ACCESS: {
    en: 'The public preview contains documentation, screenshots and videos. There is no public engine source or downloadable build. Future testers can register interest; builds are intended to be offered by invitation, and registration does not guarantee access. Public release and beta dates remain TBA.',
    de: 'Die öffentliche Vorschau enthält Dokumentation, Screenshots und Videos. Engine-Quellcode und Builds stehen nicht öffentlich zum Download bereit. Künftige Tester können ihr Interesse anmelden; Builds sollen auf Einladung angeboten werden, eine Anmeldung garantiert keinen Zugang. Termine für öffentlichen Release und Beta sind weiterhin offen.',
  },
  QLINK_VISION_WORLD: {
    en: 'The long-term vision is a shared persistent world with one identity across exploration, social life, building, trade and cooperative work. Settlements and their surrounding landscape would connect homes, shops, workshops and routes through ordinary travel. Objects, relationships and changes to places should have lasting consequences.',
    de: 'Die langfristige Vision ist eine gemeinsame persistente Welt mit einer Identität über Erkunden, soziales Leben, Bauen, Handel und gemeinsame Aufgaben hinweg. Siedlungen und ihre Umgebung sollen Wohnhäuser, Läden, Werkstätten und Wege durch gewöhnliche Reisen verbinden. Gegenstände, Beziehungen und Veränderungen an Orten sollen bleibende Folgen haben.',
  },
  QLINK_VISION_GUILD: {
    en: 'An adventurers’ guild is a proposed first connected experience: players and NPCs meet, form parties, accept delivery or rescue contracts and build reputation and ranks. A first proof would connect a real delivery, stock changes and a funded reward that is settled once and survives a restart and reconnect.',
    de: 'Eine Abenteurergilde ist als erster zusammenhängender Bereich vorgeschlagen: Spieler und NPCs treffen sich, bilden Gruppen, übernehmen Liefer- oder Rettungsaufträge und erwerben Ansehen und Ränge. Ein erster Nachweis soll eine tatsächliche Lieferung mit Bestandsänderungen und einer finanzierten Belohnung verbinden, die genau einmal verbucht wird und Neustart und Neuverbindung übersteht.',
  },
  QLINK_VISION_BOUNDARY: {
    en: 'These are goals and candidate designs. Current previews are separate development scenes, not a completed persistent online world. The proposed path starts with a connected local slice, then a shared slice and neighbouring regions. Scope, player capacity and dates remain open; creator tools are a later goal.',
    de: 'Das sind Ziele und vorläufige Konzepte. Die aktuellen Vorschauen sind getrennte Entwicklungsszenen und noch keine fertige persistente Online-Welt. Der vorgeschlagene Weg beginnt mit einem verbundenen lokalen Ausschnitt, danach folgen ein gemeinsam spielbarer Ausschnitt und Nachbarregionen. Umfang, Spielerzahl und Termine sind offen; Werkzeuge für eigene Inhalte sind ein späteres Ziel.',
  },
  TILE_TIMELINE: {
    en: 'What is planned, in progress and done — with videos.',
    de: 'Was geplant, in Arbeit und fertig ist — mit Videos.',
  },
  TILE_STACK: {
    en: 'Languages and topics, counted from the repositories.',
    de: 'Sprachen und Themen, direkt aus den Repositories gezählt.',
  },
  TILE_ABOUT: {
    en: 'Background, current projects and tools.',
    de: 'Hintergrund, aktuelle Projekte und Werkzeuge.',
  },
  TILE_CONTACT: {
    en: 'Questions, bugs or ideas — via SimpleX, email or PGP.',
    de: 'Fragen, Bugs oder Ideen — per SimpleX, E-Mail oder PGP.',
  },
  PROJECTS_LEDE: {
    en: 'Web apps, backends, embedded, local AI and security projects, straight from GitHub.',
    de: 'Projekte zu Web-Apps, Backends, Embedded, lokaler KI und Sicherheit, direkt von GitHub.',
  },
  STACK_LEDE: {
    en: 'What the repositories are written in, and how active they are.',
    de: 'Worin die Repositories geschrieben sind und wie aktiv sie sind.',
  },
  STACK_LANG_HINT: {
    en: 'Share of repositories per language. Click one to filter the projects.',
    de: 'Anteil der Repositories je Sprache. Ein Klick filtert die Projekte.',
  },
  MEDICAL_CASES_LEDE: {
    en: 'The current development roster includes the practice dummy and timed patient cases. Choose a case by difficulty or use the random selection in the Hospital.',
    de: 'Der aktuelle Entwicklungsstand umfasst die Übungspuppe und Patientenfälle unter Zeitdruck. Du kannst einen Fall nach Schwierigkeit wählen oder die Zufallsauswahl in der Krankenstation nutzen.',
  },
  QLINK_ASSETS_TEXT: {
    en: 'Help create sounds, worlds, effects, control layouts, 3D models, textures or content packs for QLink. Contributors work in private GitHub repositories and preview their work in Asset Lab, Sound Lab or Clipmaker. To request an invitation, pick the areas you would like to join and include a sample of your work.',
    de: 'Hilf mit, Sounds, Welten, Effekte, Steuerungslayouts, 3D-Modelle, Texturen oder Content Packs für QLink zu erstellen. Mitwirkende arbeiten in privaten GitHub-Repositories und können ihre Beiträge in Asset Lab, Sound Lab oder Clipmaker ausprobieren. Wähl für deine Zugangsanfrage die gewünschten Bereiche aus und füge eine Arbeitsprobe bei.',
  },
  QLINK_CONTENT_PACKS_TEXT: {
    en: 'Content packs add optional scenes and assets to Clipmaker. The SCP pack contains two story previews based on source material and a Class D wardrobe scene. More packs are planned. Each pack includes its own source references, credits and licence details.',
    de: 'Content Packs ergänzen Clipmaker um optionale Szenen und Assets. Das SCP-Pack enthält zwei Story-Vorschauen auf Basis der Vorlagen und eine Garderobenszene für Klasse D. Weitere Packs sind geplant. Jedes Pack enthält seine eigenen Quellen, Credits und Lizenzangaben.',
  },
  STACK_ACTIVITY_HINT: {
    en: 'Projects active per month, and how many started.',
    de: 'Aktive Projekte pro Monat und wie viele neu begonnen wurden.',
  },
  STACK_TIMELINE_HINT: {
    en: 'Each repository from first commit to last push. Click a lane to open it.',
    de: 'Jedes Repository vom ersten Commit bis zum letzten Push. Ein Klick öffnet es.',
  },
  ABOUT_LEDE: {
    en: 'I build local AI, the harnesses around it and automation, and software from firmware to backends and apps. Recent work includes a Linux driver for the fans and lighting of a desktop PC, network and security tools, and QLink, a game engine in Rust. In training as an electronics technician for devices and systems.',
    de: 'Ich baue lokale KI, die Harnesses drumherum und Automatisierung, dazu Software von der Firmware bis zu Backends und Apps. Zuletzt kamen ein Linux-Treiber für Lüfter und Beleuchtung eines Desktop-PCs, Netzwerk- und Sicherheitswerkzeuge und QLink dazu, eine Spiel-Engine in Rust. In Ausbildung zum Elektroniker für Geräte und Systeme.',
  },
  ABOUT_WEB_FOCUS: {
    en: 'What I am working on right now, public and private.',
    de: 'Woran ich gerade arbeite, öffentlich und privat.',
  },
  ABOUT_WHY: {
    en: 'Most projects started as tools I needed myself. If they can help others, I clean them up and publish them. Data stays on your own device wherever possible.',
    de: 'Die meisten Projekte sind entstanden, weil ich sie selbst gebraucht habe. Wenn sie anderen helfen können, räume ich sie auf und veröffentliche sie. Daten bleiben möglichst auf dem eigenen Gerät.',
  },
  ABOUT_NOTE: {
    en: 'Questions or ideas? Write to me or open an issue in the repository.',
    de: 'Fragen oder Ideen? Schreib mir oder eröffne ein Issue im Repository.',
  },
  CONTACT_LEDE: {
    en: 'Questions, bugs or ideas — pick a channel. Please encrypt anything sensitive.',
    de: 'Fragen, Bugs oder Ideen — wähl einen Kanal. Sensibles bitte verschlüsseln.',
  },
  CONTACT_SIMPLEX: {
    en: 'No phone number, no account. The easiest way to send a private first message.',
    de: 'Keine Telefonnummer, kein Konto. Am einfachsten für eine private erste Nachricht.',
  },
  CONTACT_EMAIL: {
    en: 'For everything else. Encrypt sensitive details with the PGP key below.',
    de: 'Für alles andere. Sensible Details mit dem PGP-Schlüssel unten verschlüsseln.',
  },
  CONTACT_ACCESS: {
    en: 'For private projects or test access, send a short use case. Access is granted manually.',
    de: 'Für private Projekte oder Testzugang kurz den Anwendungsfall schicken. Zugang wird manuell vergeben.',
  },
  CONTACT_TRUST: {
    en: 'Verify the fingerprint through a second channel before sending anything sensitive.',
    de: 'Vor sensiblen Nachrichten den Fingerabdruck über einen zweiten Kanal prüfen.',
  },
  PANEL_PRIVATE_CLOSED: {
    en: 'Private project. Not open to requests or questions.',
    de: 'Privates Projekt. Keine Anfragen oder Fragen.',
  },
  PANEL_PRIVATE: {
    en: 'Private project. Use “Ask about this” to request access.',
    de: 'Privates Projekt. Zugang über „Danach fragen“ anfragen.',
  },
  README_IMAGES: {
    en: 'from GitHub. They only load when you click below.',
    de: 'von GitHub. Sie laden erst nach einem Klick unten.',
  },
  PRIVACY_1: {
    en: 'No cookies, no analytics, no tracking. Fonts and scripts come from this domain. Only your theme and language are stored in your browser. A content security policy enforces this.',
    de: 'Keine Cookies, keine Analyse, kein Tracking. Schriften und Skripte kommen von dieser Domain. Im Browser werden nur Farbschema und Sprache gespeichert. Eine Content Security Policy setzt das durch.',
  },
  PRIVACY_2_PRE: {
    en: 'Public repository requests go to',
    de: 'Öffentliche Repository-Anfragen gehen an',
  },
  PRIVACY_2_POST: {
    en: 'for the public repository list and readmes. QLink map data and images additionally load from raw.githubusercontent.com. Readme images load only after you click Load images.',
    de: 'für die öffentliche Repository-Liste und Readmes. QLink-Kartendaten und Bilder werden zusätzlich von raw.githubusercontent.com geladen. Bilder aus Readmes laden erst nach Klick auf „Bilder laden“.',
  },
  PRIVACY_VIDEO: {
    en: 'Videos in the timeline come from this site or from YouTube. A YouTube video loads nothing until you press play; then it runs in the privacy-enhanced youtube-nocookie.com player under Google’s privacy policy.',
    de: 'Videos im Zeitstrahl kommen von dieser Seite oder von YouTube. Ein YouTube-Video lädt nichts, bis du auf Abspielen drückst; dann läuft es im datenschutzfreundlichen Player von youtube-nocookie.com nach den Datenschutzbestimmungen von Google.',
  },
  PRIVACY_PAGE_LEDE: {
    en: 'No cookies, no analytics, no tracking. This page says what the site and my social accounts do with data.',
    de: 'Keine Cookies, keine Analyse, kein Tracking. Diese Seite sagt, was die Website und meine Social-Konten mit Daten tun.',
  },
  PRIVACY_SOCIAL: {
    en: 'I post about my projects on X, Mastodon, Bluesky, YouTube and Pinterest. Each post is written and approved by me before it goes out. This site does not load any widgets or scripts from those services and does not collect data about their users.',
    de: 'Ich poste über meine Projekte auf X, Mastodon, Bluesky, YouTube und Pinterest. Jeder Beitrag wird von mir geschrieben und freigegeben, bevor er rausgeht. Diese Seite lädt keine Widgets oder Skripte dieser Dienste und sammelt keine Daten über deren Nutzer.',
  },
  PRIVACY_PINTEREST: {
    en: 'To publish my own images as pins on pinterest.com/arnc0de I use a personal tool that talks to the Pinterest API with an access token for my own account. It creates pins with my own images, titles and descriptions on my own board and reads only my account name and board list. It does not read, store or share data about other Pinterest users, and it does not follow, like or message anyone.',
    de: 'Um meine eigenen Bilder als Pins auf pinterest.com/arnc0de zu veröffentlichen, nutze ich ein persönliches Werkzeug, das mit einem Zugangstoken für mein eigenes Konto mit der Pinterest-API spricht. Es legt Pins mit meinen eigenen Bildern, Titeln und Beschreibungen auf meinem eigenen Board an und liest nur meinen Kontonamen und die Board-Liste. Es liest, speichert oder teilt keine Daten anderer Pinterest-Nutzer und folgt, liket oder schreibt niemandem.',
  },
  PRIVACY_CONTACT: {
    en: 'Questions about data or a request to remove something: use the contact options on the overview page of this site.',
    de: 'Fragen zu Daten oder ein Wunsch, etwas zu entfernen: über die Kontaktmöglichkeiten auf der Übersichtsseite dieser Seite.',
  },
  PRIVACY_3: {
    en: 'Hosted on GitHub Pages. GitHub sees your IP address when it serves the page; I do not receive those logs.',
    de: 'Gehostet auf GitHub Pages. GitHub sieht beim Ausliefern deine IP-Adresse; diese Logs erhalte ich nicht.',
  },
  IMPRINT_1: {
    en: 'This site has no imprint. It is a private, non-commercial website: nothing is sold here, no service is offered for payment and there is no advertising, so the imprint duty of § 5 DDG does not apply.',
    de: 'Diese Seite hat kein Impressum. Sie ist ein privates, nicht kommerzielles Angebot: Hier wird nichts verkauft, keine Leistung gegen Bezahlung angeboten und keine Werbung geschaltet. Eine Impressumspflicht nach § 5 DDG besteht daher nicht.',
  },
  IMPRINT_2: {
    en: 'All projects shown here are private hobby projects. I do not work as a freelancer and take on no commissioned work; professional work happens only under employment contracts. A request sent through this site is not an order for a paid service.',
    de: 'Alle hier gezeigten Projekte sind private Hobbyprojekte. Ich arbeite nicht als Freelancer und nehme keine Auftragsarbeiten an; berufliche Tätigkeit läuft ausschließlich über Arbeitsverträge. Eine Anfrage über diese Seite ist keine Bestellung einer bezahlten Leistung.',
  },
  DV_LEDE: {
    en: 'PCB inspection with a phone, right in the browser: point the camera at a board, it is recognized, the placement data is laid over it, and each component can be zoomed into and checked. Camera frames stay on the device.',
    de: 'Leiterplatten-Prüfung mit dem Handy, direkt im Browser: Kamera auf die Platine halten, sie wird erkannt, die Bestückungsdaten werden darübergelegt, und jedes Bauteil lässt sich heranzoomen und prüfen. Kamerabilder bleiben auf dem Gerät.',
  },
  DV_PRIVATE: {
    en: 'Code and data are not public. This page shows occasional previews of the progress, not a product. Questions or test access: send a request.',
    de: 'Code und Daten sind nicht öffentlich. Diese Seite zeigt nur vereinzelte Einblicke in den Fortschritt, kein fertiges Produkt. Fragen oder Testzugang: gern über eine Anfrage.',
  },
  DV_STEP_RECOGNIZE: {
    en: 'The board is found in the camera image by its features (OpenCV in WebAssembly) and its pose is estimated.',
    de: 'Die Platine wird anhand ihrer Merkmale im Kamerabild gefunden (OpenCV in WebAssembly), ihre Lage wird geschätzt.',
  },
  DV_STEP_OVERLAY: {
    en: 'Component positions and outlines from the placement data are drawn over the live image and follow the board.',
    de: 'Positionen und Umrisse der Bauteile aus den Bestückungsdaten werden über das Live-Bild gelegt und folgen der Platine.',
  },
  DV_STEP_ZOOM: {
    en: 'Zoom into a single component while tracking keeps the view stable, even with a shaky hand.',
    de: 'Ein einzelnes Bauteil heranzoomen, während das Tracking die Ansicht ruhig hält — auch aus der freien Hand.',
  },
  DV_STEP_INSPECT: {
    en: 'Each component gets a result: fine, conspicuous, or not checkable from this view.',
    de: 'Jedes Bauteil bekommt ein Ergebnis: in Ordnung, auffällig oder aus dieser Ansicht nicht prüfbar.',
  },
  DV_FOCUS: {
    en: 'Right now I am building FastAOI: the stabilized Deep Zoom mode combined with a fast automatic optical inspection, so a whole board is evaluated automatically and every component is judged by a model of its own.',
    de: 'Gerade baue ich FastAOI: der stabilisierte Deep-Zoom-Modus kombiniert mit einer schnellen automatischen optischen Inspektion, damit eine ganze Platine automatisch ausgewertet und jedes Bauteil von einem eigenen Modell beurteilt wird.',
  },
  DV_FOCUS_GRID: {
    en: 'The board is split into cells that are zoomed into and captured one after another.',
    de: 'Die Platine wird in Zellen aufgeteilt, die nacheinander herangezoomt und erfasst werden.',
  },
  DV_FOCUS_FUSION: {
    en: 'Several frames per component are combined, so one blurry frame does not decide.',
    de: 'Mehrere Bilder pro Bauteil werden zusammengeführt, damit nicht ein einzelnes unscharfes Bild entscheidet.',
  },
  DV_FOCUS_MODEL: {
    en: 'Components are judged against references, later by an own trained model.',
    de: 'Bauteile werden mit Referenzen verglichen, später mit einem eigenen trainierten Modell beurteilt.',
  },
  DV_FOCUS_REVIEW: {
    en: 'A quick swipe review confirms or rejects results and calibrates the thresholds.',
    de: 'Eine schnelle Wisch-Prüfung bestätigt oder verwirft Ergebnisse und kalibriert die Schwellen.',
  },
  DV_FOCUS_SIDE: {
    en: 'Top and bottom side of the board are told apart automatically (draft).',
    de: 'Ober- und Unterseite der Platine werden automatisch unterschieden (Entwurf).',
  },
  DV_FOCUS_AUTO: {
    en: 'An autopilot runs photos, videos and scans through the app, measures how well each box sits, rates the crops and tunes thresholds, references and dataset itself, but only after a regression has passed.',
    de: 'Ein Autopilot schickt Fotos, Videos und Scans durch die App, misst, wie gut jeder Rahmen sitzt, bewertet die Crops und stellt Schwellen, Referenzen und Datensatz selbst nach, aber erst nach bestandener Regression.',
  },
  DV_PRINCIPLE_LOCAL: {
    en: 'Image processing runs on the device. Tuning with a local LLM only ever sees numbers, never images.',
    de: 'Die Bildverarbeitung läuft auf dem Gerät. Das Tuning mit einem lokalen LLM sieht nur Kennzahlen, nie Bilder.',
  },
  DV_PRINCIPLE_HONEST: {
    en: 'A pose held in the wrong place is not a success. False alarms and misses are counted separately, and “not checkable” is a result of its own.',
    de: 'Eine falsch gehaltene Lage ist kein Erfolg. Fehlalarme und übersehene Fehler werden getrennt gezählt, „nicht prüfbar“ ist ein eigenes Ergebnis.',
  },
  DV_PRINCIPLE_AID: {
    en: 'It points people at what to look at. The decision stays with the person doing the inspection.',
    de: 'Es zeigt, wo man genauer hinschauen sollte. Die Entscheidung bleibt bei dem Menschen, der prüft.',
  },
  DV_NEXT: {
    en: 'The latest phone run: about 19 poses a second at 30 camera frames, the overlay visible in three of four frames, and the anchors work on the device: they correct the pose by 1.5 to 14 px while tracking. What is left is a slight stutter. About every two seconds an anchor search runs for 0.6 to 0.9 s, tracking takes longer meanwhile and camera frames are dropped.',
    de: 'Der letzte Lauf am Handy: rund 19 Posen pro Sekunde bei 30 Kamerabildern, das Overlay in drei von vier Bildern sichtbar, und die Anker funktionieren auf dem Gerät: Sie korrigieren die Pose im Track um 1,5 bis 14 px. Übrig ist ein leichtes Ruckeln. Etwa alle zwei Sekunden läuft eine Ankersuche von 0,6 bis 0,9 s, die Verfolgung braucht in der Zeit länger und Kamerabilder fallen aus.',
  },
  DV_NEXT_1: {
    en: 'A cheaper feature search for anchors during tracking: the pose is already known there, so fewer features or a faster detector than AKAZE are enough.',
    de: 'Eine billigere Merkmalssuche für Anker im Track: Die Pose ist dort schon bekannt, also reichen weniger Merkmale oder ein schnelleres Verfahren als AKAZE.',
  },
  DV_NEXT_2: {
    en: 'Refining the anchor without the extra load on the tracking.',
    de: 'Den Anker nachführen, ohne die Verfolgung zusätzlich zu belasten.',
  },
  DV_NEXT_NOTE: {
    en: 'Both then go through the video regression and a run on the device again. Rarer anchors, fewer flow points, smaller frames, a search window for the anchor and other thread splits have already been tried and ruled out.',
    de: 'Beides geht danach wieder durch die Videoregression und einen Lauf auf dem Gerät. Seltenere Anker, weniger Flusspunkte, kleinere Bildbreiten, ein Suchausschnitt für den Anker und andere Thread-Aufteilungen sind schon ausprobiert und verworfen.',
  },
  DV_SYNTH: {
    en: 'A possible combination with AIO Process Optimization, my public sandbox for AOI models: its Simple-Sim pipeline generates synthetic datasets of components and defects, trains classifiers on them and ranks them in an arena. Such synthetic data could train DeepVision’s own component model for better recognition, before enough real board images exist. An idea under consideration, not a fixed plan.',
    de: 'Eine mögliche Kombination mit AIO Process Optimization, meiner öffentlichen Sandbox für AOI-Modelle: Deren Simple-Sim-Pipeline erzeugt synthetische Datensätze von Bauteilen und Fehlern, trainiert Klassifikatoren darauf und vergleicht sie in einer Arena. Solche synthetischen Daten könnten das eigene Bauteil-Modell von DeepVision für eine bessere Erkennung trainieren, bevor genug echte Platinenbilder vorliegen. Eine Idee, die ich prüfe, kein fester Plan.',
  },
  DV_STATE_AOI: {
    en: 'Built, measured on recordings',
    de: 'Gebaut, an Aufnahmen gemessen',
  },
  DV_STATUS_NOTE: {
    en: 'Deep Zoom with stabilized tracking works. FastAOI gives verdicts on real boards only once the camera is calibrated.',
    de: 'Deep Zoom mit stabilisiertem Tracking funktioniert. FastAOI liefert Urteile an echten Platinen erst nach der Kamera-Kalibrierung.',
  },
  AO_LEDE: {
    en: 'A private, local control plane for a small team of AI coding agents. It coordinates Claude Code and Codex sessions, gives every agent its own isolated workspace and a fixed budget, sends approvals to a phone-friendly page and shows the team as an isometric pixel-art office.',
    de: 'Eine private, lokale Steuerzentrale für ein kleines Team von KI-Coding-Agenten. Sie koordiniert Sitzungen von Claude Code und Codex, gibt jedem Agenten einen eigenen, isolierten Arbeitsbereich und ein festes Budget, schickt Freigaben auf eine handytaugliche Seite und zeigt das Team als isometrisches Pixel-Art-Büro.',
  },
  AO_PRIVATE: {
    en: 'The code is not public and the project is under active development. Test versions are available: send a request.',
    de: 'Der Code ist nicht öffentlich, das Projekt wird aktiv entwickelt. Testversionen gibt es: gern über eine Anfrage.',
  },
  AO_STEP_ASSIGN: {
    en: 'Every project gets its own floor with agents, roles, rules and a work queue. One active session per agent; unfinished requests are handed on to a colleague.',
    de: 'Jedes Projekt bekommt eine eigene Etage mit Agenten, Rollen, Regeln und einer Arbeitswarteschlange. Eine aktive Sitzung pro Agent; Unerledigtes wird an eine Kollegin oder einen Kollegen übergeben.',
  },
  AO_STEP_ISOLATE: {
    en: 'Each agent works in its own Git worktree. Commits are brokered, and the developer’s own checkout is never touched.',
    de: 'Jeder Agent arbeitet in einem eigenen Git-Worktree. Commits laufen über einen Vermittler, der eigene Checkout des Entwicklers bleibt unberührt.',
  },
  AO_STEP_APPROVE: {
    en: 'Risky operations wait for a decision on the phone. A changed, expired or replayed operation needs a fresh one.',
    de: 'Riskante Operationen warten auf eine Entscheidung am Handy. Eine geänderte, abgelaufene oder wiederholte Operation braucht eine neue.',
  },
  AO_STEP_WATCH: {
    en: 'The office shows who is working on what, with tickets, chat and a budget view of the real usage windows of the subscriptions.',
    de: 'Das Büro zeigt, wer woran arbeitet, mit Tickets, Chat und einer Budgetansicht der echten Nutzungsfenster der Abos.',
  },
  AO_WORLD: {
    en: 'A layer on top of the office: every employee becomes a resident of a small city, with needs, money, a home and hobbies. A good or a bad day may shape how they work — never whether they work safely and honestly.',
    de: 'Eine Ebene über dem Büro: Aus jedem Mitarbeiter wird ein Bewohner einer kleinen Stadt, mit Bedürfnissen, Geld, einem Zuhause und Hobbys. Ein guter oder schlechter Tag darf beeinflussen, wie sie arbeiten — nie, ob sie sicher und ehrlich arbeiten.',
  },
  AO_WORLD_NEEDS: {
    en: 'Needs, a wallet and a wardrobe: clothes wear out, and every figure is drawn in what it actually wears.',
    de: 'Bedürfnisse, eine Geldbörse und ein Kleiderschrank: Kleidung nutzt sich ab, jede Figur wird in dem gezeichnet, was sie wirklich trägt.',
  },
  AO_WORLD_CITY: {
    en: 'A city with districts, a supermarket, café, bakery, bookstore, gym and a clothing store, stocked with real goods from a warehouse.',
    de: 'Eine Stadt mit Vierteln, Supermarkt, Café, Bäckerei, Buchladen, Fitnessstudio und Modegeschäft, bestückt mit echten Waren aus einem Lager.',
  },
  AO_WORLD_FREE: {
    en: 'A fixed workday with guaranteed breaks and free time; off duty, residents decide on their own where to go.',
    de: 'Ein fester Arbeitstag mit garantierten Pausen und Freizeit; außer Dienst entscheiden die Bewohner selbst, wohin sie gehen.',
  },
  AO_WORLD_ORDERS: {
    en: 'Work is offered, not imposed: it starts when the resident accepts it or the owner overrides that on the record.',
    de: 'Arbeit wird angeboten, nicht aufgezwungen: Sie beginnt, wenn der Bewohner zusagt oder der Inhaber das nachvollziehbar überstimmt.',
  },
  AO_WORLD_SOCIAL: {
    en: 'Optional small talk between idle colleagues, from which personalities and relationships grow; every change can be traced and undone.',
    de: 'Optionaler Smalltalk zwischen freien Kollegen, aus dem Persönlichkeiten und Beziehungen wachsen; jede Änderung ist nachvollziehbar und umkehrbar.',
  },
  AO_WORLD_NOTE: {
    en: 'Off by default. The life simulation makes no model calls of its own; the small talk runs within a weekly token limit.',
    de: 'Standardmäßig aus. Die Lebenssimulation macht selbst keine Modellaufrufe; der Smalltalk läuft innerhalb eines wöchentlichen Token-Limits.',
  },
  AO_PRINCIPLE_CLOSED: {
    en: 'When sandboxing, sign-in, a policy check or a provider check is not available, nothing runs.',
    de: 'Ist Sandbox, Anmeldung, Richtlinienprüfung oder Anbieterprüfung nicht verfügbar, läuft nichts.',
  },
  AO_PRINCIPLE_APPROVE: {
    en: 'Nothing is pushed automatically. Pushes, syncs and risky tool calls wait for an explicit decision.',
    de: 'Nichts wird automatisch gepusht. Pushes, Abgleiche und riskante Werkzeugaufrufe warten auf eine ausdrückliche Entscheidung.',
  },
  AO_PRINCIPLE_LOCAL: {
    en: 'The app binds to the local machine and is reached on the LAN through HTTPS. Credentials never reach the agents.',
    de: 'Die App lauscht nur lokal und ist im LAN über HTTPS erreichbar. Zugangsdaten gelangen nie zu den Agenten.',
  },
  AO_STATE_BUILT: {
    en: 'Built, acceptance open',
    de: 'Gebaut, Abnahme offen',
  },
  AO_STATUS_NOTE: {
    en: 'A passing test suite does not mean it may run on its own: autonomous use stays off until the safety and provider checks have passed on the real machine.',
    de: 'Eine grüne Testsuite heißt nicht, dass es allein laufen darf: Der autonome Betrieb bleibt aus, bis die Sicherheits- und Anbieterprüfungen auf dem echten Rechner bestanden sind.',
  },
}
