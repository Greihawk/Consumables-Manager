# Consumables Manager

**V2.6 — Unpublished development build** | Standalone stockroom inventory | Local SQLite

A lightweight, no-installation inventory manager for consumables held in one main store. Designed for workshop, teaching, maintenance and other stockrooms that need stock control without purchasing software.

## Features

- Item descriptions, manufacturer barcodes, photos, locations and balances.
- Stock issues, receipts, stocktake and transaction history.
- USB/Bluetooth keyboard-style barcode scanning.
- Code 128 stockroom labels and identification-only workshop labels.
- Replenishment suggestions with minimum order quantity and pack multiples; supplier directory and editable RFQ email drafts.
- Usage, stocktake, valuation and reorder reports, CSV exports.
- Local administrator, stores officer and workshop user PIN access, automatic sign-out.
- Local SQLite storage, manual and configured automatic backups.

## What changed in V2.5

- Stock movements require an explicit confirmation button; repeated scans and Enter in the quantity box cannot implicitly post a movement. Known codes are matched at any length.
- New, demo and restored databases use a folder picker and check for unused filenames, including existing zero-byte entries. Existing databases are not selected through a destructive Save File picker.
- History is indexed and shown in pages of 100; filtered CSV export includes all matches.
- Unknown CSV headings are rejected. Enter works in the Add/Edit user, supplier, and routine item/RFQ preparation inputs; barcode fields retain scan-oriented behaviour.
- PIN retry delay survives reload where browser local storage is available.

**Upgrade from V2.4 before relying on real stock.** Create a verified backup, close the earlier app, then open a copy of the database in V2.5. Check past history for improbable movements, and correct mistakes through documented counts or eligible administrator reversals. Keep the backup unchanged.

## Testing V2.6

Open [Consumables Manager V2.6](Consumables_Manager_V2.6_Test.html) from disk in desktop Chrome or Edge. Use demo data or a backed-up database copy. See the [development handover](CODEX_HANDOVER.md) and [label printer test guide](V2.6_Label_Printer_Test_Guide.txt). Physical printer testing is outstanding.

## Getting started with stable V2.5

The PDF guides cover V2.5. Its application, regression suite and release notes remain on [main](https://github.com/Greihawk/Consumables-Manager/tree/main).

1. Download the pilot ZIP from Releases, or obtain it from your pilot coordinator.
2. Extract the ZIP to a folder; open Consumables_Manager_V2.5.html from disk in desktop Chrome or Edge. Do not run it inside a ZIP or a GitHub web preview.
3. Choose **Create database**, enter a filename and choose a local, non-synchronised folder. If that filename exists, the app chooses an unused numbered filename instead.
4. Create an administrator account and six-digit PIN.
5. Configure your workplace in **Settings**, select a separate backup folder and add staff in **Users**.
6. Add items manually or import Inventory_Import_Template.csv as administrator. Verify physical stock and reorder levels.
7. Test a printed barcode with your scanner. Use Stock out / Stock in for movements and Stocktake to enter actual counts. Scan with Enter suffix, verify the item, enter the quantity, then activate the appropriate confirmation button. Enter in the quantity box never saves stock.

Choose **Create demo** instead to try the built-in engineering sample items in a separate database.

## Documentation

| Document | Purpose |
|---|---|
| [Quick Start Guide](Quick_Start_Guide.pdf) | First setup and test transaction |
| [User Manual](User_Manual.pdf) | Items, scanning, labels, suppliers, RFQs and reports |
| [Administrator Guide](Administrator_Guide.pdf) | Accounts, settings, import, backups and recovery |
| [CSV import template](Inventory_Import_Template.csv) | Blank CSV with supported headings |
| [Optional AI setup prompt](AI_Inventory_Setup_Prompt.txt) | Draft a catalogue from verified photo identification |
| [Changelog](CHANGELOG.txt) | Release history |
| [Regression tests](Consumables_Manager_V2.6_Regression_Tests.cjs) | Optional developer checks; not used at runtime |
| [Test and release checklist](TESTING.md) | Local pilot acceptance and verification |
| [Licence](LICENSE.txt) | MIT licence for original project |
| [Third-party notices](THIRD_PARTY_NOTICES.txt) | Embedded software notice |

## Roles

| Capability | Administrator | Stores officer | Workshop user |
|---|:---:|:---:|:---:|
| Issue stock | Yes | Yes | Yes |
| Receive stock and stocktake | Yes | Yes | No |
| Add/edit items, suppliers and RFQs | Yes | Yes | No |
| Labels, reports, history and backup | Yes | Yes | No |
| CSV import, item archive, supplier deletion, reversal | Yes | No | No |
| Settings, user management, reset, restore/database switching while signed in | Yes | No | No |

## Requirements and limits

- Desktop Chrome or Edge with local file access permitted by the browser and organisation. Test on the intended computer first. No installer, server, online account or subscription is required.
- One working computer, one live database and one application tab. Not a concurrent, shared or networked inventory service. Keep the working .sqlite file outside OneDrive/Dropbox/SharePoint-synchronised folders or network drives.
- Stock balances refer to the main store only. Areas and bins locate items in that store; issue/return destinations do not maintain separate balances.
- PINs restrict normal app actions; the SQLite file is not encrypted by the app. Direct file access can bypass the application. Restrict access to the computer and files. Backups contain inventory, photos, accounts, PIN hashes and settings; handle them appropriately.
- No purchasing, accounting, ERP or Microsoft integration. RFQs are drafts; nothing sends automatically. Valuations use current estimated costs, not accounting records.
- CSV adds new items only, does not import photos and is not a full backup. Optional AI-assisted catalogue setup is external; verify every identification and count.
- V2.5 retains the SQLite format used by V2.3 and V2.4. Back up the previous file and test a copy first. Older formats require the V2.3 upgrade first. V1 JSON/browser migration has been removed.

## Testing

The included optional regression script runs with Node.js (no npm dependencies) in the same folder as the HTML:

    node Consumables_Manager_V2.6_Regression_Tests.cjs

It exercises the embedded SQLite engine and simulated UI/file-handle paths; it does not use your working database or authenticate to any service. Native Windows browser file pickers and physical scanners require a local acceptance trial. Normal users do not need Node.js.

## Pilot feedback

Report the release version, browser, operating system, steps, expected and actual result. Reproduce issues using a demo database where possible. Do not attach a real database, PIN, supplier account details or personal photos to public issues.

Keep the HTML with the documentation and notices. Do not distribute real databases, backups, workplace branding or credentials with the ZIP.

Original application licence: see LICENSE.txt. Third-party software licences are retained in the HTML and THIRD_PARTY_NOTICES.txt.
