# Physical Android device test checklist

Playwright checks are browser/device-profile emulation only. A release is not considered physically Android-tested until this checklist has been executed on real hardware and the results recorded.

## Device matrix

Record model, Android version, manufacturer UI, Chrome version, display scale and test date for each device. Include at least:

- A Samsung Galaxy A-series device using current Samsung Internet/Chrome.
- A Xiaomi Redmi device using current Chrome.
- A smaller 360 px-class Android phone.
- A larger 400–430 px-class Android phone.

Do not infer physical-device compatibility from the Pixel 7 Playwright project.

## Scenarios

1. Install/use current Chrome and open the deployed HTTPS URL directly; refresh and open a copied deep link.
2. Register/sign in using a dedicated test account; test email confirmation and password reset redirects.
3. On a shared device, sign out of account A and sign into account B; verify no account A data is shown or uploaded to B.
4. Start a timed test, answer questions, flag one, navigate backwards/forwards, background the browser, lock/unlock the phone and reload. Confirm question, answer and remaining-time state is restored and the timer remains paused until the user resumes.
5. Complete the test and confirm only one result record is created.
6. Disable network during local edits, restore the network and verify the pending account snapshot synchronizes without deleting local-only data.
7. Export a JSON backup, clear only the test profile's site data, sign back in, restore the backup and confirm progress, notes, mock results, error-book entries and custom questions.
8. Attempt to import a truncated JSON file and a future/unsupported schema version. Confirm the current student data remains unchanged.
9. Check the virtual keyboard, portrait/landscape rotation, browser back/forward, touch targets, modal clipping, full-screen reading mode and sticky controls.
10. Use Android file picker for JSON restore; confirm the download can be found in the device's Downloads folder.

## Record results

For each device, add:

| Field | Result |
|---|---|
| Device / OS / browser | |
| Date and tester | |
| Login + password recovery | Pass / Fail / N/A |
| Exam reload and restore | Pass / Fail |
| Offline → online sync | Pass / Fail |
| Backup export / import | Pass / Fail |
| Layout / keyboard / orientation | Pass / Fail |
| Console/network errors | |
| Screenshots / reproduction steps | |

Do not publish student credentials or personal progress data in issue reports. Use synthetic test data and dedicated test accounts.
