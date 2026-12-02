# NavSphere project and AI work report

Release notes updated 2 December 2026 for **v1.1.25 / 790080df836e**. Control A
uses GPIO2 and Control B uses GPIO4. The figures below cover the original
19 November interaction audit. See the [release record](../RELEASE_STATUS.md)
for hardware verification and the [circuit drawing](../firmware/navsphere-circuit.svg)
for current wiring.

## Time, interaction and effort

| Measure | Recorded result |
|---|---|
| Completed work-session duration | 6 hours 21 minutes 22 seconds (22,882,384 ms) |
| Completed timed turns | 44 across the two project chats |
| Initial development/build fixes | 1 hour 8 minutes 6 seconds; 4 completed turns |
| Recovery, integration, CAN/BMS, reports and Git work | 5 hours 13 minutes 16 seconds; 40 completed turns |
| Calendar span between first start and last completion | 8 days 4 hours 59 minutes 27 seconds; includes gaps |
| 19 November documentation turn | Excluded from completed time because it was still in progress at the audit |
| Human hands-on labor / AI compute time | Not separately measured |
| Time saved against manual development | No baseline; no percentage claimed |

Source: `output/reports/interaction-time.json`, refreshed from complete paginated
turn records for **Build NavSphere telemetry platform** and **Recover missing
project files**. The sum includes tool execution and waits within completed turns,
but excludes gaps, interrupted turns and the documentation turn in progress at
that audit. It is measured interaction-session time, not an invoice or engineering
labor estimate. The earlier 1h 46m 40s covered only nine completed turns through
November 12 and is superseded for the expanded audited scope.

## Prompt count, size and credits

| Measure | Audit result |
|---|---|
| User message records | 74 across two chats: 9 initial development, 65 recovery/follow-up |
| 19 November documentation requests | Included in the message count and excluded from completed time |
| Exported message text | 1,313 whitespace-separated words; 7,791 Unicode characters |
| Original master prompt attachment | Historical audit: 4,338 words, 32,235 characters, 32,289 file bytes |
| Exact billed/model tokens | Unavailable |
| Total project credits used | Unavailable, not zero |

One user-message record counts as one input, including clarification answers or
image-bearing inputs; multi-answer replies remain one record. Text sizes use the
app-exported text and clarification answer text, with space entities normalized.
Any file-label text in the export is included; image pixels are not converted to
words. Attachment contents are excluded from message totals; the original master
attachment is reported separately from the historical audit. The edited current
repository prompt is not counted again as a user input. Counts of user messages,
completed turns and model-internal prompts are different measures.

No project billing ledger or reliable billed-token total is available. The old
account-wide 4% weekly-allowance snapshot is historical and cannot establish
project cost. This report does not extrapolate credits, rates or monetary savings.
Stored metric records contain counts and durations, not passwords or transcript text.

## Implemented capability inventory

| Area | Delivered behavior |
|---|---|
| Firmware | Native ESP-IDF 6.0.2/C/FreeRTOS, root and standalone build support, shared version macros |
| Analog | Six ADC1 inputs on GPIO32/33/34/35/36/39, nominal 10 Hz, calibrated mV/raw values and validity mask |
| Connectivity | Private NVS provisioning, Wi-Fi/SNTP, authenticated MQTT, reconnect handling, bounded queues and visible loss counters |
| Controls | A=GPIO2 and B=GPIO4. Commands have acknowledgements, expiry and replay protection. Outputs go LOW at startup, disconnect and watchdog timeout. |
| Backend/database | FastAPI, authenticated REST/WebSocket, MariaDB, Alembic, deduplication, received versus persisted state and audit history |
| Dashboard | Live overview, six analytics pages, historical ranges, CSV export, health, roles, account and themes |
| CAN receive | 500 kbit/s, GPIO25 TX/GPIO26 RX, standard/extended/RTR, raw history/latest values and serial output |
| CAN analysis | Multiple local DBC files, decoded signals, conflicts, live search, current-run/all-saved views and statistics |
| BMS page | BE reference: 55 CDD services, 44 BAT workflows, five Quick reads, previews, state-change guards and saved responses |
| Periodic CAN TX | One ON/OFF control for fixed 0x014 at 100 ms and 0x548 at 10 ms; device-confirmed state and counters |
| Operations | Native Windows launch/stop, LAN access, application-only USB flash, authenticated Wi-Fi OTA, source and binary packages, reports and test records |

The v1.1.25 USB flash was verified by the running image fingerprint and fresh
telemetry from all six analog channels. On 20 November a read-only BMS hardware
number query received a positive response. A periodic CAN test on v1.1.18 caused
a driver assertion and reset. See the [release record](../RELEASE_STATUS.md) for
the limitations of those checks.

## AI work and user contributions

| Work area | AI contribution | User contribution |
|---|---|---|
| Scope and recovery | Inspected files/reference projects, restored required work and mapped implementation | Defined six-channel scope and priorities; supplied original location |
| Software | Firmware, database, backend, GUI, DBC, search/statistics and periodic TX implementation | Confirmed GPIOs, IDs/payloads, transport and BE reference |
| BMS reference | Analysed BAT/executable behavior; reproduced workflows and documented discrepancies | Selected reference repository and connected BMS/PCAN |
| Deployment | Built/flashed earlier firmware, launched services, checked DB/MQTT/LAN and versions | Connected/reconnected adapters, supplied local network access and login |
| Hardware diagnosis | Compared PCAN/ESP32 captures, isolated ACK/power/arbitration symptoms | Checked wiring and corrected transceiver supplies |
| Verification | Host/component tests, independent bus captures, fault checks and evidence | Confirmed physical bus activity and remote-PC access |
| Handoff | Git commits/pushes, offline artifacts, screenshots, instructions and usage audit | Reviewed outcomes and requested additional functionality/documentation |

AI work did not physically measure voltages or change wiring. The user performed
those actions. Historical flashing is not evidence that the latest image is
running. No claims of production certification, lossless logging or measured
human-hour savings are made.

## Tests recorded in the 19 November audit

| Check | Recorded result |
|---|---|
| Backend software | 89-test suite passed; 11 targeted tests passed after clock-readiness handling |
| GUI software | 38-test suite passed; 14 targeted CAN/control tests passed afterward |
| Firmware host checks/builds | Passed, including arbitration retry policy; GUI production build also passed |
| Earlier v1.1.4 deployment | Flash, CAN/ADC storage and browser/LAN evidence saved on November 19 |
| v1.1.7 periodic TX after supply fix | Correct bytes on PCAN; 100 frames of 0x014 and 813 of 0x548 in 10 seconds; no observed PCAN errors |
| Timing result | FAILED: 0x014 mean 99.982 ms; 0x548 mean 12.301 ms |
| v1.1.8 correction | Bounded arbitration-only retries built; not flashed or wire-tested yet |
| BMS live ESP32 response | Unverified and deferred; periodic frames do not prove diagnostic completion |

The suite and targeted counts overlap. The later v1.1.25 check verified the
GPIO4 mapping in host tests and the exact firmware on the ESP32. Measure the
physical Control B output with the [hardware test plan](../testing/HARDWARE_TEST_PLAN.md).
CAN timing, calibration and long-duration reliability have separate acceptance
checks in the [release record](../RELEASE_STATUS.md).

## Screenshots and evidence

The following offline report pages use genuine stored captures. The CAN page
capture on November 19 shows GUI v1.1.8 with the last-seen v1.1.7 device offline;
it proves the displayed controls, not successful current transmission. The
November 19 earlier CAN capture and November 12 overview/analytics/controls
screenshots illustrate features at their recorded dates. None is a synthetic
image or a claim that the device is presently online.

Evidence paths: output/testing/can-tx-awaiting-flash.jpg,
output/testing/bms/redeploy-20261119-gui.jpg, output/reports/telematics-overview.png,
output/reports/telematics-analytics.png, output/reports/telematics-controls.png,
output/testing/can-tx-voltage-corrected-before-arbitration-fix.json and
output/work_snapshot/can_tx_20261119/runtime/. Raw records retain failed outcomes.
