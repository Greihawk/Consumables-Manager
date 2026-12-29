# V2.6 development acceptance and regression checks

## Run the optional automated suite (developers only)

With Node.js available, open a terminal in the extracted folder:

    node Consumables_Manager_V2.6_Regression_Tests.cjs

No npm install, server, credentials or real database is required. The suite executes the embedded SQLite engine, uses a simulated DOM, substitutes temporary in-memory file handles for native pickers, and tests the application event handlers. It checks filename collision handling, scan-to-quantity protection, explicit movements, history filtering and paging, unknown CSV headings, Enter submission in supplier and user dialogs, PIN retry persistence, role access and SQLite encode/decode. This is not a physical browser/USB scanner test.

## V2.6 checks

Use demo data. Check the [label printer test guide](V2.6_Label_Printer_Test_Guide.txt). With a remembered folder requiring permission, trigger an automatic backup and check the administrator can reconnect from the warning. Cancel or deny access and confirm the warning remains. Grant access and verify the new backup before checking that the warning clears. Confirm stores and workshop users cannot reconnect from the banner.

## Local acceptance tests (do before real inventory)

Use a separate demo or a copy of an existing database, never the only live file. Keep the earlier application and verified backup. Close other tabs of the app.

- [ ] Start a demo. Create two demo databases in the same folder with the same requested filename. Verify that the second has a numbered name; the first is unchanged.
- [ ] Repeat Create database in that test folder with a filename that already exists, including an empty file. Check that no existing file is overwritten.
- [ ] Restore a verified backup into that folder using a name that already exists. Original and working files must remain unchanged; sign in to the restored copy and verify balances.
- [ ] Stock in: scan an item; scan again before confirming. Check that a second scan does not save stock. Verify both a known short code and a longer numeric barcode.
- [ ] Stocktake: repeat the scan test. Enter zero deliberately and activate Confirm stock count. Verify the saved zero and audit entry.
- [ ] Stock out: scan, enter a valid quantity, then activate Issue stock. Pressing Enter in the quantity field alone must not save. Check the movement and balance.
- [ ] Use a suitable demo item for a fractional receipt; verify the precision. Cancel an unusually large-quantity warning; check that nothing is saved.
- [ ] Select the correct user, confirm movements are attributed to that user, and verify the three roles. Test Add/Edit user, PIN reset and inactivity sign-out.
- [ ] Import a small, valid CSV. Try a misspelt heading (e.g. minimun) and verify that import is blocked.
- [ ] Check history filters and pagination, and verify exported CSV includes all matching rows across pages.
- [ ] Print and scan a real stockroom label and a paper stocktake checklist; verify workshop labels have no barcode.
- [ ] Configure and create separate backups. Reconnect, sign in and verify the latest transaction after closing the app. Restore a backup to a separate file and verify it.

## Upgrading from V2.4

Use V2.5 instead of V2.4 for real stock. Check prior history for unrealistically large movements. Make a verified backup before remediation. Correct by a documented stocktake or eligible administrator reversal; do not silently manipulate the SQLite file. Keep separate backups off the working computer where your organisation permits.

## Release checklist

- [ ] Local tests above pass on the intended browser and scanner.
- [ ] Only generic app, documentation, template, notices and tests appear in the repository.
- [ ] No user databases, backups, PINs, personal contact details or photos are included.
- [ ] Confirm the stable V2.5 baseline remains available on main.
- [ ] Obtain owner approval before tagging or publishing a new release.
