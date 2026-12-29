# Consumables Manager — Codex development handover

**Repository:** https://github.com/Greihawk/Consumables-Manager  
**Stable public baseline:** V2.5 (verify the current repository before changing it).  
**Development baseline:** unpublished V2.6 test build supplied alongside this document.  
**Handover date:** 29 December 2026.

## Project purpose and non-negotiable constraints

A simple stockroom consumables manager for workshops, training departments and small operations that do not need ERP, accounting or purchasing software. The application is free and open source under the existing MIT licence.

- Keep the production application as one self-contained HTML file, opened in desktop Chrome or Edge directly from disk.
- No installer, executables, additional runtime, external script/CDN dependencies, online account, telemetry, network service, database server or subscriptions.
- Preserve local SQLite file storage using embedded sql.js/WASM and existing file-picker permissions. Do not change the database format or migrate existing databases without a specific, justified, approved need.
- No dependence on Microsoft accounts or Active Directory. Local PIN roles are for ordinary workshop workflow and approximate transaction attribution, not strong security or protection of the underlying file.
- No attempts to bypass organisation-managed security, administrator permissions or printer-driver policies. The experimental portable Windows executable is ABANDONED and must not be continued or included in the release.
- Maintain single-workstation operation; do not add concurrent database writes from different PCs or advertise shared-drive multi-writer support. Shared-drive concurrency would need a separate reliability design.
- Prioritise data integrity, reliability, simplicity and good workshop usability.
- Keep the public project pseudonymous (Greihawk). Never include personal names, employer/organisation details, personal emails, local paths, real stock databases, backups, real staff accounts, or identifying screenshots in public commits, release files, sample data or metadata. Audit before release.
- Preserve existing MIT and third-party attribution/notice files, including embedded sql.js licence requirements.

## Stable functionality to preserve

Dashboard and inventory; photos, item numbers, barcodes, manufacturer/part numbers, quantities and storage locations; stock in/out; stocktake; suppliers, RFQ generation and history; reorder suggestions; usage reports and valuation; transaction history and reversal safeguards; printable labels and workshop identification labels marked NOT COUNTED; CSV import/export and AI-assisted photo inventory prompt; local SQLite database with verified saves and backup/restore; custom organisation details/logo; light/dark mode.

Roles: Administrator (full management), Stores officer (ordinary stockroom management and backup access), Workshop user (stock out only). Preserve existing permission checks, automatic inactivity sign-out, per-user transaction attribution, and safeguards protecting the last active administrator.

## Baseline and files

The attached V2.6 test HTML was built from the V2.5 public release. Import it into a new development branch, without replacing the stable release or changing main. Verify which work is already present in the repository first.

- `Consumables_Manager_V2.6_Test.html` — latest unpublished app.
- `Consumables_Manager_V2.6_Regression_Tests.cjs` — dependency-free Node.js VM regression suite reading the HTML alongside it.
- `V2.6_Label_Printer_Test_Guide.txt` — printer test plan and prior test results.
- `CODEX_HANDOVER.md` — this context and outstanding work.

Run from the directory containing the test HTML and script:

```sh
node Consumables_Manager_V2.6_Regression_Tests.cjs
```

All VM tests passed when rerun at handover. Existing coverage includes safe new database/restore filename collision handling, scan-versus-quantity entry safeguards, explicit stock movements, stocktake zero, history pagination, strict CSV header checking, PIN cooldown on reload, supplier/user Enter handlers, role restrictions, SQLite round trips, and label geometry/Code 128 barcodes. The test harness simulates browser/file-handle interfaces; it is not a real Windows/browser hardware test.

## V2.6 work already implemented

- Sheet labels and roll / thermal label printing via normal browser printing and existing Windows drivers.
- One physical page per label/copy for roll mode; configurable dimensions, margin, sheet gap, border, compact details/photos.
- Common presets plus arbitrary dimensions; selectable 203/300/600 dpi; integral-dot Code 128 bars, minimum two-dot checks.
- Local browser preferences for sheet and roll modes independently.
- No change to SQLite schema for these preferences.
- Prior simulated PDF label-size and barcode decode tests are recorded in the printer guide. Real Windows Chrome/Edge print dialogue, physical barcode printer and actual label media have not been validated.

## Next task: backup banner reconnect button

An existing amber alert reads: "Reconnect the backup folder in Settings to resume automatic backups."

Add a **Reconnect backup folder** action directly to the right-hand side of that alert, avoiding the need to navigate to Settings. Reuse the existing `reconnectBackupFolder()` and `reconnectBackup` action dispatch. The current `manualBackup('reconnect')` path reconnects a remembered folder and attempts to save and verify a backup. Do not create competing backup logic or change database contents.

- Keep the current capability/role restrictions; workshop-only users must not receive management actions beyond stock out.
- Only show the action where the appropriate remembered-folder reconnect is available and relevant. Do not treat an unrelated failure as a successful reconnect.
- Render the banner with text and button using the existing design/utility styles. Provide sensible wrapping on narrow screens.
- Successful verified backup clears the warning; cancellation, permission denial or failed write retains a useful warning, and no false success is reported.
- Preserve the Settings controls and existing keyboard/mobile behavior.
- Add focused regression coverage for the banner, action visibility and correct permission/role handling, error and successful states; run the existing suite again.

## Hardware testing and next release

The owner's available printers: Zebra LP 2844 and LP 2824 Plus, both 203 dpi. Estimated media sizes 100 x 50 and 40 x 25 mm; confirm with a flat label before relying on them. LP 2844 is EPL2; LP 2824 Plus supports EPL/ZPL. Native raw printer command support is NOT required or planned at present. V2.6 uses ordinary browser printing; therefore it requires an existing compatible OS printer driver. Work computer driver installation requires administrator privileges and physical testing cannot currently be done there. Do not circumvent that. Test PDF/page dimensions, label clipping, exact page counts, actual-size output and barcode decoding in available test environments; list physical hardware tests as outstanding. Consider adding the 40 x 25 mm preset after confirming size, but custom dimensions already work.

Do not mark printer support fully verified or publish V2.6 automatically. Update public changelog/documentation and release notes only after changes and relevant tests; clearly label hardware support experimental if it remains untested. Preserve and use the V2.5 stable package as the release baseline. Test with only synthetic/demo data or a backed-up copy, never a live database.

## Development workflow

1. Inspect the Git repository and compare the V2.5 release to the supplied V2.6 files; do not start a rewrite.
2. Use a development branch (e.g. `development` or `develop/v2.6`) from the current stable branch; keep main/release tags intact.
3. Run the regression suite and inspect the specific UI/handler code before changes.
4. Implement the backup reconnect button as the next incremental change and test. Report exact changes, tests, untested limitations and any assumptions.
5. Keep version identifiers and test file references consistent, and maintain cumulative changelog/release documentation.
6. Do not push changes to main, publish a GitHub release, or change repository visibility without the owner's explicit request.

The production workflow remains a straightforward double-click of the HTML file, not a build/install/deployment requirement for workshop users. Developer tooling may be used for tests and maintainability but must not become a runtime dependency.
