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

The 17 December 2026 refresh takes its pictures from QLink's local Review Board
(renders of 14 and 17 December). Where the original file still exists,
`renderedAt` is its time; where only the board copy is left, it is the day of
the render without a time. `crop` gives the pixel box (left, top, right, bottom)
cut from the hashed source. The radiographs, organ views and cross-sections come
from the tissue model's review tools, and the operation board is an offline
drawing of the screen; the captions and texts say so.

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
