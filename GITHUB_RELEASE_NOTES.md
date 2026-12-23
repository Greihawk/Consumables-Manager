# Consumables Manager V2.5 — Reliability update

V2.5 supersedes V2.4 for pilot use. The standalone local SQLite design is unchanged.

### What's improved

- Stock in, Stock out and Stocktake require explicit confirmation. Enter in the quantity box cannot post a movement; known scanned codes select the corresponding item.
- New, demo and restored databases use a folder picker and choose an unused filename, preserving existing files in the normal single-computer workflow.
- Transaction history uses indexed lookups and pagination (100 per page). Filtered CSV export still includes all matching records.
- Unknown CSV headings are rejected rather than silently defaulting values.
- Enter-key submission works in routine item, supplier, RFQ preparation, and Add/Edit user dialogs.
- The brief PIN retry delay is retained across page reloads where browser storage permits.
- Updated quick-start/user/admin guides and optional regression tests included.

### Download and start

Download the release ZIP, extract it, and open **Consumables_Manager_V2.5.html** in desktop Chrome or Edge. Create an empty or separate demo database; enter its filename and choose a local folder. Set a backup folder separately. No installation, server, account, subscription or internet connection is needed for normal stock control.

### For V2.3/V2.4 users

The SQLite format is unchanged. Save a verified backup, close the earlier application, and test V2.5 on a copy before using the live file. Check previous transaction history for implausible quantities; do not silently delete or alter movement records. Use a documented count or eligible administrator reversal.

### Pilot status

Automated regression checks exercise SQLite and simulated event/file-handle paths. Physical scanners, native browser folder selection and local permissions must be verified on the intended computer before using real stock. Retain separate backups. PINs track staff actions; the SQLite file is not encrypted.

Report reproducible issues with test data, version, browser and steps. Never publish live databases, credentials, personal photos or sensitive supplier records.
