# Documentation export and review

These helpers are documentation tools and do not flash hardware, alter the
running database, or change application source/version. Run from project root.

1. Review docs/RELEASE_STATUS.md and all source guides against actual code/results.
   Historical test files remain unchanged; describe superseded results explicitly.
2. Run `backend/.venv/Scripts/python.exe docs/tools/export_api_schema.py` to refresh
   docs/api/openapi.json and database/schema.sql from the current routes/models.
   It uses SQLAlchemy's MySQL dialect in the backend environment;
   these are references, not database operations. The current migration head is 0004.
3. Update the release section of `docs/reports/PROJECT_AND_AI_USAGE.md` with
   verified results. Keep the recorded interaction audit cutoff unless rerunning
   it from complete turn records. Store only counts and timing metadata in the
   metrics file.
4. Use the bundled document Python runtime, or install the measured dependency
   set in `docs/tools/requirements.txt` into a separate documentation environment.
   Run `python docs/tools/export_current_documents.py`.
   This reuses the existing layout exporter with current version/date footers,
   regenerates four engineering PDFs and the AI report. The firmware PDF includes
   the current circuit drawing. Update the distributed PDF copies in
   `CLIENT-demo-ppt/` after verification.
   Use this command instead of the older export script's fixed-date footer.
5. Update the current pin mapping and release claims in the affected demo and
   stakeholder decks. Keep the editable text, theme, slide size and dates on
   older screenshots. Update the distributed PowerPoint copies in `CLIENT-demo-ppt/`.
   `update_stakeholder.mjs` was used for the archived five-slide v1.1.8 review.
   Run it only in a separate workspace for that version.
6. Render every PDF page and slide; inspect for clipping, table overflow, missing
   glyphs, unreadable screenshots and inconsistent dates. Verify local links,
   API paths, schema tables, binary hash and version identity.
   `verify_documentation.py` and `finalize_docs_package.py` verify the archived
   v1.1.8 review. Use the current release identity and checks for newer reviews.
7. Run `backend/.venv/Scripts/python.exe scripts/sync_version.py --check`.
   A documentation-only edit keeps the firmware and GUI version. Package with
   `scripts/package_release.py --build-directory build`. Set the manifest flags
   from evidence for the exact binary. For v1.1.25, use `--hardware-flashed`
   for the confirmed USB flash.
8. Record the reviewed files and checks in `docs/testing/documentation-review.json`.

The original build/test evidence includes failures. A documentation export is
not a hardware test. Never change hardware_flashed or timing acceptance to true
without new evidence for the exact packaged firmware.
