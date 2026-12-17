import type { Locale } from './i18n'
import type { medicalCaptures } from './qlinkMedicalCaptures'

type Text = Record<Locale, string>

export const medicalDescription: Text = {
  en: 'QLink’s medical simulation, from injury and bedside diagnosis to X-ray, CT, surgery and ambulance transport. Explore the hospital, its walk-in clinic and the patient scenarios.',
  de: 'QLinks Medizinsimulation von Verletzung und Diagnose bis zu Röntgen, CT, Chirurgie und Rettungswagen. Mit Hospital, laufendem Klinikbetrieb und Übersicht aller Patientenfälle.',
}

export type MedicalFigure = {
  image: keyof typeof medicalCaptures
  alt: Text
  caption: Text
  size?: { width: number; height: number }
}

export const hospitalFigure: MedicalFigure = {
  image: 'hospital',
  size: { width: 1920, height: 1080 },
  alt: {
    en: 'The Hospital building and paved forecourt, seen from outside.',
    de: 'Das Hospitalgebäude mit gepflastertem Vorplatz in der Außenansicht.',
  },
  caption: {
    en: 'The main entrance of the Hospital, captured in the QLink engine.',
    de: 'Der Haupteingang des Hospitals, aufgenommen in der QLink-Engine.',
  },
}

const ambulanceFigures: MedicalFigure[] = [
  {
    image: 'ambulance-front',
    alt: { en: 'Parked ambulance with a box body, red side markings and blue emergency lights.', de: 'Geparkter Rettungswagen mit Kofferaufbau, roten Seitenmarkierungen und Blaulicht.' },
    caption: { en: 'The drivable ambulance outside the Hospital.', de: 'Der fahrbare Rettungswagen vor der Krankenstation.' },
  },
  {
    image: 'ambulance-rear',
    alt: { en: 'An attendant beside the ambulance, viewed from the rear quarter.', de: 'Ein Sanitäter neben dem Rettungswagen in schräger Heckansicht.' },
    caption: { en: 'Rear view of the ambulance and its patient-compartment doors.', de: 'Heckansicht des Rettungswagens mit den Türen zum Patientenraum.' },
  },
  {
    image: 'ambulance-compartment',
    alt: { en: 'Interior of the ambulance with medical storage, a patient monitor and attendant seating.', de: 'Innenraum des Rettungswagens mit Materialfächern, Patientenmonitor und Sitzplätzen.' },
    caption: { en: 'View into the walk-in patient compartment.', de: 'Blick in den begehbaren Patientenraum.' },
  },
  {
    image: 'ambulance-supplies',
    alt: { en: 'Portable patient monitor on the worktop beside medical supplies on the shelves.', de: 'Tragbarer Patientenmonitor auf der Arbeitsfläche neben den medizinischen Vorräten.' },
    caption: { en: 'Portable patient monitor and supplies that can be picked up and used.', de: 'Tragbarer Patientenmonitor und Vorräte zum Aufnehmen und Verwenden.' },
  },
]

export const medicalSections: {
  id: string
  title: Text
  paragraphs: Text[]
  figure?: MedicalFigure
  gallery?: MedicalFigure[]
}[] = [
  {
    id: 'hospital',
    title: { en: 'The Hospital', de: 'Das Hospital' },
    paragraphs: [
      {
        en: 'The Hospital is a single-storey building with reception, triage, emergency treatment, recovery and ward rooms, a laboratory, an X-ray room and a CT room. It was enlarged in mid-December: there are now two operating theatres with a sterile store between them, an anaesthesia induction room, a three-bed intensive care room and a changing room. Sterile services, staff and utility rooms, accessible toilets, a paved ambulance apron and a helicopter pad complete the site.',
        de: 'Das Hospital ist ein eingeschossiges Gebäude mit Empfang, Triage, Notfallbehandlung, Aufwachbereich, Patientenzimmern, Labor, Röntgen- und CT-Raum. Mitte Dezember wurde es erweitert: Es gibt jetzt zwei OP-Säle mit einem Sterillager dazwischen, einen Einleitungsraum für die Narkose, eine Intensivstation mit drei Betten und einen Umkleideraum. Sterilgutaufbereitung, Personal- und Nebenräume, barrierefreie Toiletten, eine befestigte Rettungswagenzufahrt und ein Hubschrauberlandeplatz gehören ebenfalls dazu.',
      },
      {
        en: 'Select a case to admit a patient, restart the same admission or draw a random case by difficulty. The case history tells you what happened and what care the patient may already have received. The practice dummy keeps its vital signs steady so you can learn the controls at your own pace.',
        de: 'Du kannst einen Fall auswählen, dieselbe Aufnahme neu starten oder einen Zufallsfall nach Schwierigkeit wählen. Die Vorgeschichte beschreibt den Unfallhergang und eine mögliche Erstversorgung. Bei der Übungspuppe bleiben die Vitalwerte stabil, damit du die Bedienung in deinem Tempo kennenlernen kannst.',
      },
    ],
  },
  {
    id: 'hospital-life',
    title: { en: 'Reception, mobility and supplies', de: 'Empfang, Mobilität und Material' },
    paragraphs: [
      {
        en: 'Take a numbered ticket at reception; the reception computers call the next waiting number and share the queue with the lobby display. Wheelchairs can be occupied, steered and pushed by another person. Cubicle curtains move on their rails and respond to contact. Loose furniture and supplies retain their simulated positions when you return during the same session.',
        de: 'Am Empfang kannst du eine Wartenummer ziehen. Die Empfangsrechner rufen die nächste Nummer auf und teilen die Warteschlange mit der Lobbyanzeige. Rollstühle lassen sich besetzen, lenken und von einer anderen Person schieben. Die Vorhänge der Behandlungsplätze bewegen sich auf Schienen und reagieren auf Berührung. Lose Möbel und Vorräte behalten bei einer Rückkehr innerhalb derselben Sitzung ihre simulierte Position.',
      },
      {
        en: 'Treatment rooms can be reserved with a button beside the door. A green open padlock means free, a red closed one means taken; staff and walk-in patients then leave the room to you. In the changing room, scrubs, physician coats and a patient gown hang as simulated cloth. You can take a garment off its hook or hang one back.',
        de: 'Behandlungsräume lassen sich mit einem Knopf neben der Tür reservieren. Ein grünes offenes Schloss bedeutet frei, ein rotes geschlossenes belegt; Personal und ambulante Patienten überlassen dir dann den Raum. Im Umkleideraum hängen Kasacks, Arztkittel und ein Patientenhemd als simulierter Stoff. Du kannst ein Kleidungsstück vom Haken nehmen oder wieder aufhängen.',
      },
      {
        en: 'The treatment room’s free development catalog issues supported medication, dressings, fluids and instruments into your inventory. Search and category filters help select supplies; batch issue is limited by bag capacity and owned items can be returned. Ordinary supplies remain physical objects. Aim and hold F to pick up a loose item; reception controls and doors use a tap.',
        de: 'Der kostenlose Entwicklungskatalog im Behandlungsraum gibt unterstützte Medikamente, Verbände, Infusionen und Instrumente ins Inventar aus. Suche und Kategorien helfen bei der Auswahl. Die Taschengröße begrenzt Sammelausgaben; eigene Artikel lassen sich zurückgeben. Gewöhnliche Vorräte bleiben physische Gegenstände. Ziele auf einen losen Gegenstand und halte F zum Aufnehmen; Empfangsbedienung und Türen reagieren auf kurzes Drücken.',
      },
    ],
    gallery: [
      { image: 'hospital-lobby', size: { width: 1920, height: 1080 }, alt: { en: 'Hospital lobby with seating and wayfinding signs.', de: 'Hospital-Lobby mit Sitzplätzen und Wegweisern.' }, caption: { en: 'Reception and waiting area.', de: 'Empfang und Wartebereich.' } },
      { image: 'hospital-resus', size: { width: 1920, height: 1080 }, alt: { en: 'Resuscitation room with a patient couch and clinical equipment.', de: 'Schockraum mit Patientenliege und klinischer Ausstattung.' }, caption: { en: 'Emergency treatment room and bedside equipment.', de: 'Notfallbehandlung und Ausstattung am Patientenbett.' } },
      { image: 'hospital-theatre', alt: { en: 'Operating theatre with an operating table, surgical lights, anaesthesia machine and instrument tables.', de: 'Operationssaal mit OP-Tisch, Operationsleuchten, Narkosegerät und Instrumententischen.' }, caption: { en: 'The enlarged first theatre.', de: 'Der vergrößerte erste OP-Saal.' } },
      { image: 'hospital-theatre-2', alt: { en: 'Second operating theatre with ceiling pendants and a glazed storage wall.', de: 'Zweiter Operationssaal mit Deckenversorgungseinheiten und verglaster Schrankwand.' }, caption: { en: 'The second theatre.', de: 'Der zweite OP-Saal.' } },
      { image: 'hospital-intensive-care', alt: { en: 'Intensive care room with a drawn bed curtain and the nurses’ desk.', de: 'Intensivstation mit zugezogenem Bettvorhang und Pflegestützpunkt.' }, caption: { en: 'Intensive care and its desk.', de: 'Intensivstation mit Pflegestützpunkt.' } },
      { image: 'hospital-changing', alt: { en: 'Open wardrobes with green scrubs and a white coat on hangers.', de: 'Offene Schränke mit grüner OP-Kleidung und weißem Kittel auf Bügeln.' }, caption: { en: 'Changing room with clothes that hang as cloth.', de: 'Umkleideraum mit Kleidung, die als Stoff hängt.' } },
      { image: 'hospital-lab', size: { width: 1920, height: 1080 }, alt: { en: 'Laboratory benches and equipment in the Hospital.', de: 'Arbeitsflächen und Geräte im Hospital-Labor.' }, caption: { en: 'Laboratory room; the room capture does not demonstrate laboratory procedures.', de: 'Laborraum; die Raumaufnahme belegt keine Laborverfahren.' } },
      { image: 'hospital-xray', size: { width: 1920, height: 1080 }, alt: { en: 'X-ray room with examination equipment.', de: 'Röntgenraum mit Untersuchungsausstattung.' }, caption: { en: 'X-ray room. Example radiographs are shown under X-ray and CT.', de: 'Röntgenraum. Beispielaufnahmen stehen unter Röntgen und CT.' } },
    ],
  },
  {
    id: 'clinic',
    title: { en: 'Walk-in clinic', de: 'Ambulanter Klinikbetrieb' },
    paragraphs: [
      {
        en: 'With QLife switched on, the Hospital runs itself. A receptionist sits at the desk, and two nurses and two doctors do their rounds until someone needs them. Patients arrive in their own everyday clothes, register, take a ticket and wait on a seat. A nurse triages them, they walk to a bed, are treated, rest and leave. Urgent cases go straight to a bed.',
        de: 'Mit eingeschaltetem QLife läuft das Hospital von selbst. Am Empfang sitzt eine Kraft, zwei Pflegekräfte und zwei Ärzte machen ihre Runden, bis jemand sie braucht. Patienten kommen in eigener Alltagskleidung, melden sich an, ziehen eine Nummer und warten auf einem Stuhl. Nach der Triage gehen sie zu einem Bett, werden behandelt, ruhen sich aus und gehen wieder. Dringende Fälle kommen direkt auf ein Bett.',
      },
      {
        en: 'Walk-ins come with cuts, burns or a broken forearm. Their wounds use the same injury model as the authored cases, and the staff treat them with the same care actions and supplies you use. Surgery and gunshot cases are not part of the walk-in clinic yet, and you cannot join its queue as a patient.',
        de: 'Ambulante Patienten kommen mit Schnittwunden, Verbrennungen oder einem gebrochenen Unterarm. Ihre Wunden nutzen dasselbe Verletzungsmodell wie die vorbereiteten Fälle, und das Personal behandelt sie mit denselben Maßnahmen und Materialien wie du. Operationen und Schussverletzungen gehören noch nicht zum ambulanten Betrieb, und du kannst dich dort nicht selbst als Patient einreihen.',
      },
    ],
    gallery: [
      { image: 'hospital-reception', alt: { en: 'Receptionist in scrubs behind the reception desk, with a wheelchair beside it.', de: 'Empfangskraft in Klinikkleidung hinter dem Empfangstresen, daneben ein Rollstuhl.' }, caption: { en: 'The staffed reception desk.', de: 'Der besetzte Empfang.' } },
      { image: 'hospital-triage', alt: { en: 'Nurse standing in the triage room beside the wash basin and a vital-signs stand.', de: 'Pflegekraft im Triageraum neben Waschbecken und Vitalwertständer.' }, caption: { en: 'A nurse in the triage room.', de: 'Eine Pflegekraft im Triageraum.' } },
      { image: 'hospital-ward', alt: { en: 'Ward with a row of beds and a nurse sitting at the far side.', de: 'Patientenzimmer mit Bettenreihe und einer sitzenden Pflegekraft im Hintergrund.' }, caption: { en: 'A nurse between rounds on the ward.', de: 'Eine Pflegekraft zwischen zwei Runden im Patientenzimmer.' } },
    ],
  },
  {
    id: 'hospital-systems',
    title: { en: 'Power, alarms and sterile instruments', de: 'Strom, Alarme und steriles Instrumentarium' },
    paragraphs: [
      {
        en: 'The Hospital has its own systems. If the mains breaker is pulled, a standby generator starts after three seconds and feeds the rooms that need it most: resuscitation, recovery, both theatres, induction and intensive care. Elsewhere only some lamps stay dimly lit.',
        de: 'Das Hospital hat eigene Haustechnik. Wird der Hauptschalter gezogen, startet nach drei Sekunden ein Notstromaggregat und versorgt die wichtigsten Räume: Schockraum, Aufwachbereich, beide OP-Säle, Einleitung und Intensivstation. In den übrigen Räumen leuchten nur einzelne Lampen schwach weiter.',
      },
      {
        en: 'A critical patient on a monitored bed sets off that bed’s alarm and calls a free nurse or doctor. An operation soils the theatre’s instrument set, which then has to go through washing, packing and the autoclave before it returns to the store. A call box by the pad brings in an air ambulance that hands over a casualty on a cot.',
        de: 'Ein kritischer Patient an einem überwachten Bett löst den Alarm dieses Betts aus und ruft eine freie Pflegekraft oder einen Arzt. Eine Operation verschmutzt das Instrumentenset des Saals. Es muss dann gewaschen, gepackt und autoklaviert werden, bevor es zurück ins Lager kommt. Eine Rufsäule am Landeplatz holt einen Rettungshubschrauber, der einen Verletzten auf einer Trage übergibt.',
      },
    ],
  },
  {
    id: 'controls',
    title: { en: 'Using the desktop controls', de: 'Bedienung am Desktop' },
    paragraphs: [
      {
        en: 'In local Play with the simulation enabled, H opens medical mode. Tap H to look around or return to treatment; hold H to leave medical mode. Look at a patient to select a body part, or choose it on the patient card. Right-click a body part for its local actions. Choose Treat yourself to open your own body map. You can also pick up loose supplies by holding F and use compatible items directly from your hands.',
        de: 'Im lokalen Play-Modus mit aktiver Simulation öffnet H den Medizinmodus. Tippe H zum Umschalten zwischen Umsehen und Behandlung; halte H zum Verlassen des Medizinmodus. Wähle eine Körperregion, indem du den Patienten ansiehst oder die Region auf der Patientenkarte anklickst. Ein Rechtsklick öffnet die Aktionen für diese Stelle. Mit Selbst behandeln öffnest du deine eigene Körperübersicht. Durch Halten von F nimmst du loses Material auf und kannst passende Gegenstände direkt aus der Hand verwenden.',
      },
      {
        en: 'The menu shows which actions you can start, how much stock you carry and how long each action takes. Unavailable actions explain the reason. The case clock keeps running while the menu is open. An on-screen strip shows progress and the age of recent observations, and you can stop a treatment from the panel.',
        de: 'Das Menü zeigt, welche Aktionen du starten kannst, wie viel Material du trägst und wie lange die jeweilige Aktion dauert. Bei nicht verfügbaren Aktionen wird der Grund angezeigt. Die Falluhr läuft bei geöffnetem Menü weiter. Eine Anzeige zeigt den Fortschritt und das Alter der letzten Befunde. Eine laufende Behandlung kannst du im Menü abbrechen.',
      },
    ],
  },
  {
    id: 'care-guide',
    title: { en: 'Care guide', de: 'Behandlungsratgeber' },
    paragraphs: [
      {
        en: 'A searchable guide inside the game explains how each kind of injury is treated. Its 25 articles run from the first check of a patient through bleeding, chest wounds and fractures to anaesthesia and basic surgery. Steps that need a drug name it with dose and route. Shift + F1 opens the guide, and the documented injuries of the patient in front of you come first.',
        de: 'Ein durchsuchbarer Ratgeber im Spiel erklärt, wie die einzelnen Verletzungen behandelt werden. Seine 25 Artikel reichen von der ersten Untersuchung über Blutungen, Brustverletzungen und Brüche bis zu Narkose und chirurgischen Grundlagen. Braucht ein Schritt ein Medikament, stehen Dosis und Verabreichungsweg dabei. Umschalt + F1 öffnet den Ratgeber; die dokumentierten Verletzungen des Patienten vor dir stehen oben.',
      },
      {
        en: 'The wall screens in the theatres and the resuscitation room can show an article too, or follow the operation live: depth of anaesthesia, tourniquet time, the step in progress and a suggestion for the next one. The guide describes the rules of the game. It is not medical advice.',
        de: 'Auch die Wandmonitore in den OP-Sälen und im Schockraum können einen Artikel zeigen oder die Operation live begleiten: Narkosetiefe, Dauer der Abbindung, laufender Schritt und ein Vorschlag für den nächsten. Der Ratgeber beschreibt die Spielregeln und ist keine medizinische Beratung.',
      },
    ],
    figure: { image: 'operation-board', alt: { en: 'Text screen headed Operation, listing injuries, anaesthesia depth, tourniquet time, the current step and the next step.', de: 'Textanzeige mit dem Titel Operation, darunter Verletzungen, Narkosetiefe, Abbindezeit, aktueller und nächster Schritt.' }, caption: { en: 'Layout of the live operation board with sample data, drawn outside the 3D scene.', de: 'Aufbau der Live-Operationsanzeige mit Beispieldaten, außerhalb der 3D-Szene gezeichnet.' } },
  },
  {
    id: 'injury',
    title: { en: 'Injury, circulation and breathing', de: 'Verletzungen, Kreislauf und Atmung' },
    paragraphs: [
      {
        en: 'Injuries start with a mechanism and a location. A penetrating wound can trace through skin, deeper tissues, vessels and organs. Blunt trauma can damage tissue or break a bone, with consequences for pain, movement and grip. Burns, swelling and internal bleeding can affect a patient even when relatively little blood is visible.',
        de: 'Verletzungen entstehen aus einem Mechanismus und einer Körperstelle. Eine eindringende Verletzung kann Haut, tieferes Gewebe, Gefäße und Organe betreffen. Stumpfe Gewalteinwirkung kann Gewebe schädigen oder Knochen brechen und dadurch Schmerzen, Bewegung und Griffkraft beeinflussen. Verbrennungen, Schwellungen und innere Blutungen können den Patienten belasten, auch wenn wenig Blut sichtbar ist.',
      },
      {
        en: 'The body runs from the moment of injury through arrival and treatment. Blood loss changes circulation and oxygen delivery. Chest injuries can limit breathing, and inadequate circulation or breathing can lead to loss of consciousness and cardiac arrest. The scenario begins with the result of that simulated history, including any care the patient received along the way.',
        de: 'Die Simulation berechnet den Zustand ab der Verletzung über die Ankunft bis zur Behandlung. Blutverlust verändert Kreislauf und Sauerstoffversorgung. Brustverletzungen können die Atmung einschränken. Bei unzureichendem Kreislauf oder unzureichender Atmung kann der Patient das Bewusstsein verlieren oder einen Kreislaufstillstand erleiden. Die Aufnahme beginnt mit dem Zustand, der sich aus diesem Verlauf und einer möglichen Erstversorgung ergibt.',
      },
      {
        en: 'Every body now breathes to its own rhythm. Rate and depth follow effort, pain, blood loss and chest injuries, the chest visibly rises, and the bedside monitor counts the same breaths. Blood vessels follow curved paths through the limbs, so a shot or cut meets them where they run. The heartbeat also sets the pulse of an arterial bleed.',
        de: 'Jeder Körper atmet jetzt in seinem eigenen Rhythmus. Frequenz und Tiefe folgen Anstrengung, Schmerz, Blutverlust und Brustverletzungen, der Brustkorb hebt sich sichtbar, und der Monitor zählt dieselben Atemzüge. Blutgefäße verlaufen gekrümmt durch die Gliedmaßen, sodass ein Schuss oder Schnitt sie dort trifft, wo sie liegen. Der Herzschlag gibt auch den Takt einer arteriellen Blutung vor.',
      },
    ],
  },
  {
    id: 'anatomy',
    title: { en: 'Anatomy under the skin', de: 'Anatomie unter der Haut' },
    paragraphs: [
      {
        en: 'The body has a volumetric anatomy with 425 named structures, including individual limb muscles, bones, vessels, nerves and organs. Each trunk organ has an inside of its own: the heart has chambers and valves, the lungs have branching airways, the kidneys have a cortex and pyramids, and the bowel is a hollow tube with a folded lining.',
        de: 'Der Körper besitzt eine räumliche Anatomie mit 425 benannten Strukturen, darunter einzelne Muskeln der Gliedmaßen, Knochen, Gefäße, Nerven und Organe. Jedes Rumpforgan hat ein eigenes Innenleben: das Herz Kammern und Klappen, die Lunge verzweigte Atemwege, die Niere Rinde und Pyramiden, und der Darm ist ein Hohlorgan mit gefalteter Schleimhaut.',
      },
      {
        en: 'These pictures come from the engine’s anatomy review tool. X-ray and CT already read the tissue model. During play, open wounds and surgery still use a simpler drawing, and the detailed organs are not shown there yet. Shapes and sizes are set by eye, and hands and feet are simplified.',
        de: 'Diese Bilder stammen aus dem Anatomie-Prüfwerkzeug der Engine. Röntgen und CT nutzen das Gewebemodell bereits. Im Spiel werden offene Wunden und Operationen noch einfacher gezeichnet; die detaillierten Organe sind dort noch nicht zu sehen. Formen und Größen sind nach Augenmaß angelegt, Hände und Füße vereinfacht.',
      },
    ],
    figure: { image: 'organs', alt: { en: 'Heart, lung, liver, stomach, kidney, spleen, intestines and bladder, each shown whole and cut open.', de: 'Herz, Lunge, Leber, Magen, Niere, Milz, Darm und Blase, jeweils ganz und aufgeschnitten.' }, caption: { en: 'Eight organs, whole and opened.', de: 'Acht Organe, ganz und aufgeschnitten.' } },
    gallery: [
      { image: 'anatomy-sections', alt: { en: 'Colour-coded cross-sections through head, chest, abdomen, thighs, knees, lower legs and feet.', de: 'Farbcodierte Querschnitte durch Kopf, Brust, Bauch, Oberschenkel, Knie, Unterschenkel und Füße.' }, caption: { en: 'Cross-sections from head to foot.', de: 'Querschnitte vom Kopf bis zu den Füßen.' } },
    ],
  },
  {
    id: 'examination',
    title: { en: 'Examination and patient card', de: 'Untersuchung und Patientenkarte' },
    paragraphs: [
      {
        en: 'At the bedside, the treatment menu focuses on the body region you select. Urgent actions, examinations, clothing, wound care, medication and surgery appear where applicable. You can examine a wound, take a pulse or count breaths. The patient card records what you found, where you found it and how long ago. The body figure helps locate the recorded findings.',
        de: 'Am Krankenbett bezieht sich das Behandlungsmenü auf die gewählte Körperregion. Je nach Befund stehen dringende Maßnahmen, Untersuchung, Kleidung, Wundversorgung, Medikamente oder Chirurgie zur Auswahl. Du kannst eine Wunde ansehen, den Puls fühlen oder die Atemzüge zählen. Die Patientenkarte hält fest, was du wo festgestellt hast und wie alt der Befund ist. Eine Körperfigur zeigt die zugehörigen Regionen.',
      },
      {
        en: 'You can cut clothing away with trauma shears or remove a garment through the menu. Reach follows the patient’s pose, so moving around a couch, crouching beside someone on the ground or freeing up a hand can change which interactions are possible. Moving away can interrupt a timed action before it completes.',
        de: 'Kleidung lässt sich mit der Kleiderschere aufschneiden oder über das Menü ausziehen. Die Reichweite richtet sich nach der Lage des Patienten. Je nachdem, auf welcher Seite der Liege du stehst, ob du dich zu einer Person am Boden beugst und ob du eine Hand frei hast, stehen andere Interaktionen zur Verfügung. Wenn du dich entfernst, kann eine laufende Aktion abbrechen.',
      },
    ],
    figure: {
      image: 'examination',
      alt: {
        en: 'Bedside view with the combined medical panel, treatment actions, examination findings and highlighted body regions on the left.',
        de: 'Ansicht am Krankenbett mit gemeinsamem Medizinpanel, Behandlungsaktionen, Befunden und markierten Körperregionen links.',
      },
      caption: { en: 'Desktop treatment menu and patient card after an examination.', de: 'Desktop-Behandlungsmenü und Patientenkarte nach einer Untersuchung.' },
    },
  },
  {
    id: 'imaging',
    title: { en: 'X-ray and CT', de: 'Röntgen und CT' },
    paragraphs: [
      {
        en: 'X-ray pictures are computed from the simulated patient on the table. The engine casts rays through the posed bones, organs and wounds, so a fracture, a plate, a retained bullet, air or blood in the chest and a missing limb all show where they really are. You choose a frontal, oblique or lateral view, and you can send the picture to the screens in the treatment room and the theatres.',
        de: 'Röntgenbilder werden aus dem simulierten Patienten auf dem Tisch berechnet. Die Engine schickt Strahlen durch Knochen, Organe und Wunden in ihrer aktuellen Lage. Ein Bruch, eine Platte, ein verbliebenes Projektil, Luft oder Blut im Brustkorb und fehlende Gliedmaßen erscheinen dort, wo sie tatsächlich sind. Du wählst eine frontale, schräge oder seitliche Aufnahme und kannst das Bild auf die Monitore im Behandlungsraum und in den OP-Sälen übertragen.',
      },
      {
        en: 'On the review screens you can zoom in, switch between soft tissue, organs, bone and metal, and have the findings marked. The CT moves the patient through the gantry and acquires 32 axial slices from head to pelvis, which you page through in the control room. You can also lie down on the X-ray table, the CT or a treatment couch yourself. The model leaves out radiation dose, and the detector response is simplified.',
        de: 'Auf den Befundmonitoren kannst du hineinzoomen, zwischen Weichteilen, Organen, Knochen und Metall wechseln und Befunde markieren lassen. Das CT fährt den Patienten durch die Röhre und nimmt 32 axiale Schichten vom Kopf bis zum Becken auf, die du im Kontrollraum durchblätterst. Du kannst dich auch selbst auf Röntgentisch, CT oder Behandlungsliege legen. Eine Strahlendosis wird nicht modelliert, und das Verhalten des Detektors ist vereinfacht.',
      },
    ],
    gallery: [
      { image: 'radiograph', alt: { en: 'Whole-body radiograph of the simulated body, from the front and from the side.', de: 'Ganzkörper-Röntgenbild des simulierten Körpers von vorn und von der Seite.' }, caption: { en: 'Uninjured body, frontal and lateral, computed by the X-ray model outside the 3D scene.', de: 'Unverletzter Körper, frontal und seitlich, vom Röntgenmodell außerhalb der 3D-Szene berechnet.' } },
      { image: 'radiograph-shin', alt: { en: 'Two radiographs of a lower leg, intact on the left and with both bones broken on the right.', de: 'Zwei Röntgenbilder eines Unterschenkels, links intakt, rechts mit Bruch beider Knochen.' }, caption: { en: 'Lower leg before and after a fracture.', de: 'Unterschenkel vor und nach einem Bruch.' } },
      { image: 'radiograph-chest', alt: { en: 'Two chest radiographs; on the right one half of the chest is dark with a light band below.', de: 'Zwei Röntgenbilder des Brustkorbs; rechts ist eine Brusthälfte dunkel mit hellem Bereich darunter.' }, caption: { en: 'Chest before and after air and blood entered the pleural space.', de: 'Brustkorb vor und nach dem Eindringen von Luft und Blut in den Pleuraraum.' } },
    ],
  },
  {
    id: 'monitoring',
    title: { en: 'Monitor and vital signs', de: 'Monitor und Vitalwerte' },
    paragraphs: [
      {
        en: 'The bedside monitor has three independently attachable sensors. Chest leads provide the ECG and respiratory rate, an upper-arm cuff takes periodic pressure readings, and a finger probe reads pulse and oxygen saturation. Each sensor controls the channels you can see. A missing lead, a weak peripheral pulse or an out-of-range cable can leave a reading unavailable.',
        de: 'Der Monitor am Krankenbett hat drei Sensoren, die sich einzeln anbringen lassen. Die Brustelektroden liefern EKG und Atemfrequenz, die Oberarmmanschette misst regelmäßig den Blutdruck, und der Fingerclip erfasst Puls und Sauerstoffsättigung. Welche Werte du siehst, hängt von den angeschlossenen Sensoren ab. Bei abgezogenem Sensor, schwachem peripherem Puls oder zu großer Entfernung zum Gerät kann eine Anzeige ausfallen.',
      },
      {
        en: 'The ECG follows the simulated rhythm, including changes during arrest and artefacts during chest compressions. Audible alarms react to conditions in the model. A portable monitor uses the same readings and can accompany a patient on other simulated maps within cable reach.',
        de: 'Das EKG folgt dem simulierten Herzrhythmus, auch bei Kreislaufstillstand und mit Störungen durch Herzdruckmassage. Akustische Alarme reagieren auf Zustände im Modell. Ein tragbarer Monitor nutzt dieselben Messgrößen und kann Patienten auf anderen Simulationskarten innerhalb der Kabelreichweite begleiten.',
      },
      {
        en: 'A clinical wall display is bound to the resuscitation couch. It uses the occupant’s acquired examinations and sensor readings, leaving unknown values unavailable. Its advice follows the same patient state as treatment and monitoring.',
        de: 'Eine klinische Wandanzeige ist der Schockraumliege zugeordnet. Sie verwendet erhobene Befunde und angeschlossene Sensoren des jeweiligen Patienten; unbekannte Werte bleiben offen. Ihre Hinweise folgen demselben Patientenzustand wie Behandlung und Monitoring.',
      },
    ],
    figure: {
      image: 'monitor',
      size: { width: 1920, height: 1080 },
      alt: {
        en: 'QLink monitor showing an ECG trace, pulse, cuff pressure, oxygen saturation and respiratory rate.',
        de: 'QLink-Monitor mit EKG-Kurve, Puls, Manschettenblutdruck, Sauerstoffsättigung und Atemfrequenz.',
      },
      caption: { en: 'Readings from a simulated patient in the lower-leg fracture scenario.', de: 'Messwerte eines simulierten Patienten im Fall mit Unterschenkelfraktur.' },
    },
  },
  {
    id: 'wounds',
    title: { en: 'Wounds, dressings and fractures', de: 'Wunden, Verbände und Brüche' },
    paragraphs: [
      {
        en: 'The wound model distinguishes abrasions, cuts, punctures, projectile tracks, burns and other injury types. The action menu matches supplies to the selected wound or region. It includes ordinary and pressure dressings, packing gauze, burn dressings, chest seals, tourniquets, irrigation, sutures and splints. A dressing can soak through or loosen, a wound can reopen, and contamination and infection can affect healing.',
        de: 'Das Wundmodell unterscheidet Schürf-, Schnitt- und Stichwunden, Schusskanäle, Verbrennungen und weitere Verletzungsarten. Das Aktionsmenü ordnet Material der gewählten Wunde oder Körperregion zu. Dazu gehören einfache Verbände, Druckverbände, Tamponadematerial, Brandwundenauflagen, Thoraxpflaster, Tourniquets, Spülung, Naht und Schienen. Verbände können durchbluten oder sich lockern, Wunden wieder aufgehen, und Verunreinigung und Infektion können die Heilung beeinflussen.',
      },
      {
        en: 'Each treatment has its own hand motion with the item in hand, for you and for NPC carers alike: winding a bandage, stitching, holding a breathing mask over mouth and nose. Zombie bites can pass on a pathogen. Rinsing the wound within a minute or a tourniquet can hold it back; once it is in the blood, the antidote works until the body turns.',
        de: 'Jede Behandlung hat ihre eigene Handbewegung mit dem Material in der Hand, bei dir genauso wie bei NPC-Helfern: einen Verband wickeln, nähen, eine Beatmungsmaske über Mund und Nase halten. Zombiebisse können einen Erreger übertragen. Spülen innerhalb einer Minute oder ein Tourniquet können ihn aufhalten; ist er im Blut, wirkt das Gegenmittel, bis der Körper sich verwandelt.',
      },
      {
        en: 'The fracture model tracks the bone, whether the injury is open, and how far the fragments are displaced. A fracture can limit support and movement and contribute to hidden blood loss. Splinting, reduction and surgical fixation update the same injury state, so later movement and healing can reflect what was done.',
        de: 'Das Bruchmodell erfasst den betroffenen Knochen, ob der Bruch offen ist und wie weit die Bruchstücke verschoben sind. Eine Fraktur kann Belastbarkeit und Bewegung einschränken und zu verborgenem Blutverlust beitragen. Schienung, Reposition und operative Fixierung verändern denselben Verletzungszustand. So können sich die Maßnahmen auf spätere Bewegung und Heilung auswirken.',
      },
    ],
  },
  {
    id: 'medication',
    title: { en: 'IV lines, medication and resuscitation', de: 'Infusionen, Medikamente und Wiederbelebung' },
    paragraphs: [
      {
        en: 'You can prepare a line through the treatment menu or interact directly with supplies. An IV bag is an object you can pick up and hang on a free hook. The line and its connection determine whether fluid can flow, and empty bags can be swapped. Saline and blood have distinct roles in the circulation model, and the case log tracks infused fluid separately from blood lost.',
        de: 'Einen Zugang kannst du über das Behandlungsmenü vorbereiten oder direkt mit dem Material arbeiten. Einen Infusionsbeutel kannst du aufnehmen und an einen freien Haken hängen. Leitung und Anschluss bestimmen, ob Flüssigkeit fließt. Leere Beutel lassen sich wechseln. Kochsalzlösung und Blut haben unterschiedliche Funktionen im Kreislaufmodell. Das Fallprotokoll erfasst zugeführte Flüssigkeit getrennt vom Blutverlust.',
      },
      {
        en: 'Medication effects evolve after administration. The model includes changes in pain, breathing, circulation and other responses, so the patient’s condition can change during observation. Cardiac arrest scenarios include chest compressions and assisted ventilation. The model evaluates whether circulation returns and tracks the consequences of the time without adequate oxygen delivery.',
        de: 'Medikamentenwirkungen entwickeln sich nach der Gabe über die Zeit. Das Modell erfasst unter anderem Veränderungen von Schmerzen, Atmung und Kreislauf. Der Zustand kann sich daher während der Beobachtung weiter verändern. Bei Kreislaufstillstand stehen Herzdruckmassage und unterstützte Beatmung zur Verfügung. Das Modell prüft, ob der Kreislauf zurückkehrt, und erfasst Folgen der Zeit mit unzureichender Sauerstoffversorgung.',
      },
    ],
  },
  {
    id: 'surgery',
    title: { en: 'Surgery and instruments', de: 'Chirurgie und Instrumente' },
    paragraphs: [
      {
        en: 'The operative field belongs to a body region. On desktop, you can draw a scalpel stroke over exposed skin and see the resulting incision. Deeper structures become accessible as the field is opened. Retractors, suction, clamps, forceps and cautery affect the same simulated field, including what is visible and whether bleeding persists.',
        de: 'Das Operationsfeld gehört zu einer Körperregion. Am Desktop kannst du mit dem Skalpell eine Schnittlinie auf freiliegender Haut zeichnen und den entstehenden Schnitt sehen. Beim Öffnen des Felds werden tiefere Strukturen zugänglich. Wundspreizer, Absaugung, Klemmen, Pinzetten und Kauter wirken auf dasselbe simulierte Feld, etwa auf die Sicht und die verbleibende Blutung.',
      },
      {
        en: 'Available procedures cover case-specific work such as removing a retained fragment, controlling bleeding in an open field, repairing accessible tissue, placing a drain or fixing a fracture with a plate. The simulation checks the site, instrument and state of the operative field. Closure is modelled in layers, with sutures represented on the patient.',
        de: 'Je nach Fall lassen sich etwa ein verbliebener Fremdkörper entfernen, eine Blutung im offenen Feld stillen, zugängliches Gewebe versorgen, eine Drainage legen oder ein Bruch mit einer Platte fixieren. Die Simulation prüft Körperstelle, Instrument und Zustand des Operationsfelds. Der Wundverschluss ist in Schichten modelliert. Nähte werden am Patienten dargestellt.',
      },
      {
        en: 'Medical targeting, scalpel previews, incisions and skin sutures now share the character’s shaped skin surface. Changes to a supported humanoid’s stature, build or face move existing injury and surgery anchors while preserving care state. Internal anatomy remains authored; arbitrary rigs and new organ layouts need separate integration.',
        de: 'Medizinisches Zielen, Skalpellvorschau, Schnitte und Hautnähte verwenden jetzt gemeinsam die geformte Hautoberfläche der Figur. Änderungen an Größe, Körperbau oder Gesicht eines unterstützten Humanoiden verschieben bestehende Verletzungs- und Operationsanker, während der Behandlungszustand erhalten bleibt. Die innere Anatomie bleibt vorgegeben; beliebige Skelette und neue Organanordnungen benötigen eine eigene Integration.',
      },
    ],
    figure: {
      image: 'equipment',
      alt: { en: 'Instrument trolley with forceps, scissors and a stethoscope beside the glass cabinet.', de: 'Instrumentenwagen mit Zangen, Schere und Stethoskop neben dem Glasschrank.' },
      caption: { en: 'Instruments laid out on the Hospital trolley.', de: 'Ausgelegte Instrumente auf dem Wagen der Krankenstation.' },
    },
  },
  {
    id: 'transport',
    title: { en: 'Moving casualties and ambulance transport', de: 'Verletzte bewegen und im Rettungswagen transportieren' },
    paragraphs: [
      {
        en: 'A downed person can be dragged, carried or placed on a bed or stretcher. The simulation handles the person’s pose and contact with the environment. The NPC medic work uses the same injury and carrying systems, so first aid and casualty movement can happen outside the treatment room.',
        de: 'Eine am Boden liegende Person kann gezogen, getragen oder auf ein Bett oder eine Trage gelegt werden. Die Simulation berechnet ihre Körperhaltung und Kontakte zur Umgebung. Die Arbeit an NPC-Sanitätern nutzt dieselben Verletzungs- und Tragesysteme. Damit können Erstversorgung und das Bewegen von Verletzten auch außerhalb der Krankenstation stattfinden.',
      },
      {
        en: 'The wheeled stretcher has swivelling castors, an adjustable deck and a tilting backrest. It can carry someone while being pushed or pulled. In the ambulance prototype, the rear doors open into a walkable patient compartment and the stretcher docks to a floor mount. Offline tests exercise loading, driving with a patient and unloading. The integrated transport workflow is still in development.',
        de: 'Die Rolltrage hat schwenkbare Rollen, eine höhenverstellbare Liegefläche und eine neigbare Rückenlehne. Ein Patient kann beim Schieben oder Ziehen auf der Trage liegen bleiben. Im Rettungswagen-Prototyp führen die Hecktüren in einen begehbaren Patientenraum. Die Trage rastet dort in einer Bodenhalterung ein. Offline-Tests prüfen Einladen, Fahrt mit Patient und Ausladen. Der durchgängige Transportablauf ist noch in Entwicklung.',
      },
      {
        en: 'The resuscitation room has its own transfer cot. You lift the patient from the couch onto it, wheel it through the corridor to the X-ray room and move them onto the table. Injuries and treatment travel with the patient.',
        de: 'Im Schockraum steht eine eigene Umlagerungstrage. Du hebst den Patienten von der Liege darauf, schiebst ihn durch den Flur in den Röntgenraum und legst ihn dort auf den Tisch. Verletzungen und Behandlung bleiben dabei erhalten.',
      },
      {
        en: 'The Hospital ambulance carries dressings, medication, IV fluid bags and instruments from the same item catalog as the treatment room. Its portable monitor can read a patient on the docked stretcher once its sensors are connected.',
        de: 'Der Rettungswagen der Krankenstation führt Verbände, Medikamente, Infusionsbeutel und Instrumente aus demselben Inventar wie der Behandlungsraum. Sobald die Sensoren angeschlossen sind, kann sein tragbarer Monitor die Vitalwerte eines Patienten auf der eingerasteten Trage anzeigen.',
      },
    ],
    gallery: ambulanceFigures,
  },
  {
    id: 'sound',
    title: { en: 'Sound and visual feedback', de: 'Ton und visuelle Rückmeldung' },
    paragraphs: [
      {
        en: 'Monitor beeps and alarms come from the simulated signals. The pitch changes with oxygen saturation, and a disconnected lead has its own sound. During care, the scene plays cues for opening a packet, wrapping a bandage or using an instrument. The cues track action progress, so an interrupted treatment ends before its completion sound.',
        de: 'Signaltöne und Alarme des Monitors folgen den simulierten Messwerten. Die Tonhöhe verändert sich mit der Sauerstoffsättigung, und ein abgezogener Sensor hat seinen eigenen Ton. Bei der Versorgung hörst du etwa eine aufgerissene Packung, das Wickeln eines Verbands oder den Einsatz eines Instruments. Die Geräusche folgen dem Aktionsfortschritt. Bei Abbruch entfällt der Abschlusston.',
      },
      {
        en: 'The body, monitor, patient card and case log show different parts of the same situation. The body shows local changes such as visible dressings or incisions. The monitor supplies live channels when connected, while the card retains observations with timestamps and the log retains the order of completed actions.',
        de: 'Körper, Monitor, Patientenkarte und Fallprotokoll zeigen unterschiedliche Aspekte desselben Zustands. Am Körper siehst du lokale Veränderungen wie Verbände oder Schnitte. Der angeschlossene Monitor liefert aktuelle Messwerte, die Patientenkarte bewahrt Befunde mit Zeitangabe, und das Protokoll hält die Reihenfolge abgeschlossener Maßnahmen fest.',
      },
    ],
  },
  {
    id: 'debrief',
    title: { en: 'Case progression and debrief', de: 'Fallverlauf und Auswertung' },
    paragraphs: [
      {
        en: 'A case follows a running clock. The summary records blood lost before and after arrival, infused fluids, the order of interventions and the outcome. The engine considers a patient stabilised when circulation, bleeding, breathing and oxygenation stay within the scenario’s thresholds for a sustained interval. If the patient dies, the model records the cause.',
        de: 'Jeder Fall läuft mit eigener Uhr. Die Übersicht erfasst Blutverlust vor und nach der Ankunft, zugeführte Flüssigkeit, die Reihenfolge der Maßnahmen und den Ausgang. Als stabilisiert gilt ein Patient, wenn Kreislauf, Blutung, Atmung und Sauerstoffversorgung über einen festgelegten Zeitraum innerhalb der Szenariogrenzen bleiben. Stirbt der Patient, hält das Modell die Ursache fest.',
      },
      {
        en: 'The debrief highlights events such as untreated bleeding, a missed complication or a delayed monitor connection. Restarting restores the same starting conditions. That makes it possible to compare two approaches and see how timing and different actions change the course of the same simulated case.',
        de: 'Die Auswertung hebt Ereignisse wie fortbestehende Blutungen, übersehene Komplikationen oder verspätetes Monitoring hervor. Ein Neustart stellt dieselben Ausgangsbedingungen wieder her. So kannst du zwei Abläufe vergleichen und sehen, wie sich Zeitpunkt und Reihenfolge der Aktionen auf denselben simulierten Fall auswirken.',
      },
    ],
  },
  {
    id: 'validation',
    title: { en: 'Development status and validation', de: 'Entwicklungsstand und Validierung' },
    paragraphs: [
      {
        en: 'This page describes the desktop development build reviewed on 17 December 2026. The engine owns injury progression, care actions, vital signs and transport state. The desktop console sends player actions and shows the results. Registered treatment and procedure data can be reloaded in a development session while the scene is open.',
        de: 'Diese Seite beschreibt den am 17. Dezember 2026 geprüften Desktop-Entwicklungsstand. Die Engine verarbeitet Verletzungsverlauf, Behandlungsaktionen, Vitalwerte und Transportzustand. Die Desktop-Konsole übermittelt die Eingaben und zeigt die Ergebnisse. Registrierte Behandlungs- und Prozedurdaten lassen sich in einer Entwicklungssitzung bei geöffneter Szene neu laden.',
      },
      {
        en: 'Scripted offline scenarios compare untreated cases, treatment variants and common mistakes. Separate simulation tests cover stretcher handling and ambulance motion, including repeatability with identical inputs. The findings describe game behaviour on a PC. The dedicated medical workflow is documented for desktop, and the shared online world remains the long-term direction.',
        de: 'Skriptgesteuerte Offline-Szenarien vergleichen unbehandelte Fälle, Behandlungsvarianten und typische Fehler. Separate Simulationstests prüfen das Verhalten von Trage und Rettungswagen, einschließlich gleicher Ergebnisse bei identischen Eingaben. Die Ergebnisse beziehen sich auf das Spielverhalten am PC. Der medizinische Ablauf ist für den Desktop dokumentiert. Die gemeinsame Online-Welt bleibt das langfristige Ziel.',
      },
      {
        en: 'The December additions, including the walk-in clinic, CT, standby power and air ambulance, have been checked in automated tests and offline renders. A full play-through of them, a headset check and a frame-rate measurement of the enlarged building are still open.',
        de: 'Die Neuerungen vom Dezember, darunter Klinikbetrieb, CT, Notstrom und Rettungshubschrauber, wurden in automatischen Tests und Offline-Renderings geprüft. Ein vollständiger Durchlauf im Spiel, ein Test im Headset und eine Messung der Bildrate im vergrößerten Gebäude stehen noch aus.',
      },
    ],
  },
]

type Difficulty = 'training' | 'easy' | 'moderate' | 'hard' | 'critical'

export const medicalDifficulties: Record<Difficulty, Text> = {
  training: { en: 'Practice', de: 'Übung' },
  easy: { en: 'Easy', de: 'Leicht' },
  moderate: { en: 'Moderate', de: 'Mittel' },
  hard: { en: 'Hard', de: 'Schwer' },
  critical: { en: 'Critical', de: 'Kritisch' },
}

export const medicalCases: { title: Text; difficulty: Difficulty }[] = [
  { title: { en: 'Practice dummy with a deep forearm cut', de: 'Übungspuppe mit tiefem Unterarmschnitt' }, difficulty: 'training' },
  { title: { en: 'Forearm cut', de: 'Schnittwunde am Unterarm' }, difficulty: 'easy' },
  { title: { en: 'Burns to the arm and chest', de: 'Verbrennungen an Arm und Brust' }, difficulty: 'easy' },
  { title: { en: 'Gunshot wound to the thigh', de: 'Schusswunde am Oberschenkel' }, difficulty: 'moderate' },
  { title: { en: 'Rifle wound to the upper arm with a field tourniquet', de: 'Schusswunde am Oberarm mit bereits angelegtem Tourniquet' }, difficulty: 'moderate' },
  { title: { en: 'Open fracture of the lower leg', de: 'Offener Unterschenkelbruch' }, difficulty: 'moderate' },
  { title: { en: 'Closed fracture of the thigh bone', de: 'Geschlossener Oberschenkelbruch' }, difficulty: 'moderate' },
  { title: { en: 'Traumatic lower-leg amputation', de: 'Traumatische Unterschenkelamputation' }, difficulty: 'moderate' },
  { title: { en: 'Morphine overdose', de: 'Morphinüberdosis' }, difficulty: 'moderate' },
  { title: { en: 'Open chest wound with a retained fragment', de: 'Offene Brustverletzung mit verbliebenem Fremdkörper' }, difficulty: 'hard' },
  { title: { en: 'Abdominal stab wound', de: 'Stichwunde am Bauch' }, difficulty: 'hard' },
  { title: { en: 'Multiple blast fragment wounds', de: 'Mehrere Splitterverletzungen nach einer Explosion' }, difficulty: 'hard' },
  { title: { en: 'Chest injury with tension pneumothorax', de: 'Brustverletzung mit Spannungspneumothorax' }, difficulty: 'hard' },
  { title: { en: 'Crushed lower leg after prolonged tourniquet use', de: 'Quetschverletzung am Unterschenkel nach längerer Abbindung' }, difficulty: 'hard' },
  { title: { en: 'Groin wound with junctional bleeding', de: 'Leistenwunde mit Blutung am Übergang zum Rumpf' }, difficulty: 'critical' },
  { title: { en: 'Combined thigh and chest injuries', de: 'Kombinierte Oberschenkel- und Brustverletzung' }, difficulty: 'critical' },
  { title: { en: 'Cardiac arrest from blood loss', de: 'Kreislaufstillstand durch Blutverlust' }, difficulty: 'critical' },
  { title: { en: 'Training: retained projectile in the upper arm', de: 'Übung: verbliebenes Projektil im Oberarm' }, difficulty: 'training' },
  { title: { en: 'Training: broken arrow shaft in the upper arm', de: 'Übung: abgebrochener Pfeilschaft im Oberarm' }, difficulty: 'training' },
  { title: { en: 'Retained projectile in the upper arm', de: 'Verbliebenes Projektil im Oberarm' }, difficulty: 'easy' },
  { title: { en: 'Broken arrow shaft in the upper arm', de: 'Abgebrochener Pfeilschaft im Oberarm' }, difficulty: 'easy' },
  { title: { en: 'Three traumatic amputations, immediate rescue', de: 'Drei traumatische Amputationen, sofortige Rettung' }, difficulty: 'critical' },
]
