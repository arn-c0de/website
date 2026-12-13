# Medical page captures

`lib/qlinkMedicalCaptures.ts` records the UTC render time, original PNG hash,
review-relative source file and dimensions for each image on `/projects/qlink/medical/`.
The shared `Capture` component prints the original time below every figure in
both languages. Never replace that time with a conversion, file-copy or deploy time.

The 11 December 2026 refresh uses the production QLink GPU renderer on an
NVIDIA GeForce RTX 3080 with installed avatar and world material packs.
Original PNGs, logs and the capture manifest are preserved in QLink's ignored
`Content/review/website-medical-2026-12-11/` directory. Website WebP files are
encoded from those originals at quality 86. They are engine captures, not
illustrations or claims of clinical accuracy.

Existing QLink capture entry points:

- `hospital_building_review`: exterior, rooms, and the connected monitor.
- `hospital_review`: instrument trolley.
- `ambulance_review … model`: ambulance exterior and interior.
- `medical_ui_review` ignored console test: examination UI and patient card.

Build changed capture programs with `devfast` in the checkout's configured Cargo
target directory. Use a fresh review output directory and inspect every selected
original image before replacing a Website file. Keep the source PNG hashes and
actual per-file capture timestamps when updating the manifest. Run typecheck,
tests and the Website smoke test before publishing.
