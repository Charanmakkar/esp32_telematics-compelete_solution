# Documentation index

Open **Project guide** in the dashboard for the searchable manual. Start with [dashboard operation and BMS updates](DASHBOARD_GUIDE.md) for instance selection, live transfer progress, activity history and troubleshooting. See [release status](RELEASE_STATUS.md) for dated hardware evidence.

## Current instructions

| Area | Documents |
|---|---|
| Project overview and commands | [Root README](../README.md) |
| Setup, LAN, login, flash, storage and recovery | [Deployment/user guide](deployment/DEPLOYMENT_AND_USER_GUIDE.md) |
| CAN wiring, capture, DBC and search/statistics | [CAN guide](firmware/CAN_GUIDE.md), [DBC folder](../can_dbc/README.md) |
| Wi-Fi OTA upload, chip confirmation and USB migration | [OTA guide](firmware/OTA_GUIDE.md) |
| Fixed periodic messages, GUI operation, API behavior and testing | [CAN TX guide](firmware/CAN_TX_GUIDE.md) |
| Firmware architecture, pins and provisioning | [Specification](firmware/FIRMWARE_TECHNICAL_SPECIFICATION.md), [firmware README](../firmware/README.md) |
| Current ESP32 wiring | [Circuit SVG](firmware/navsphere-circuit.svg), [PNG](firmware/navsphere-circuit.png) |
| REST, MQTT, authentication and BMS routes | [API reference](api/API_REFERENCE.md), [backend contract](../backend/API_CONTRACT.md), [OpenAPI](api/openapi.json) |
| Backend and frontend development | [Backend README](../backend/README.md), [frontend README](../frontend/README.md) |
| Database schema, migration head 0004 and storage | [Database README](../database/README.md), [schema reference](../database/schema.sql) |
| BMS reference and limitations | [BE implementation](development/BE_CLIENT_IMPLEMENTATION.md), [image folder](../bms_images/README.txt) |
| Hardware acceptance | [Project checklist](testing/HARDWARE_TEST_PLAN.md), [firmware checklist](../firmware/test/HARDWARE_TEST_PLAN.md) |
| Packaged firmware and initial OTA installation | [Firmware package README](../output/firmware/README.md), [manifest](../output/firmware/manifest.json) |
| Work completed and current limitations | [Implementation report](../IMPLEMENTATION_REPORT.md), [release status](RELEASE_STATUS.md) |
| AI contribution, prompt counts, measured time and unavailable credits | [Current AI/work report](reports/PROJECT_AND_AI_USAGE.md), [metrics](../output/reports/interaction-time.json) |
| Exporting current offline documents | [Documentation tools](tools/README.md) |

## Offline editions

The [engineering PDFs](../output/pdf/) and [reports](../output/reports/) include the
v1.1.25 wiring and verification summary. The [client demo folder](../CLIENT-demo-ppt/)
contains copies of the distributed files. Screenshots and measured reports show
their recorded dates and build numbers. The [source and docs ZIP](../output/NavSphere_Source_and_Docs.zip)
contains the firmware and engineering documents for this release.

## Historical records kept intact

The [original codebase assessment](architecture/CODEBASE_ASSESSMENT.md),
[master requirements](../MASTER%20DEVELOPMENT%20PROMPT.md), dated implementation
sections, [superseded HVP record](development/CAN_BMS_IMPLEMENTATION.md),
`docs/testing/*.json`, `output/testing/`, `output/releases/` and older
`output/work_snapshot/` files record what was true at their test date.
Current notices clarify superseded assumptions without rewriting raw results.
The November 12 screenshots and older binaries remain historical evidence.

The [documentation review](testing/documentation-review.json) records the
current GPIO4 refresh and retains the earlier v1.1.8 audit.
