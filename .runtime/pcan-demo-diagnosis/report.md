# PCAN and ESP32 comparison on PC102

3 December 2026. All times in this report are India Standard Time. The measurements cover the user-supplied PCAN captures, ESP32 gateway ESP32_001, BMS instance 1, and the PC102 broker, database and dashboard.

## Why the ESP32 jobs timed out

The server recorded eight programming jobs that ended because it received no matching ESP32 reply by its deadline. In **seven of eight**, the Mosquitto log shows the ESP32 MQTT session disconnecting during the first failed exchange, within its measured time bounds. This is a fault in the gateway connection common to seven failures. The broker recorded both client-closed connections and new connections taking over the previous session under the same client ID. A takeover from the same IP is consistent with the gateway reconnecting before the broker noticed the old socket had gone away. It does not establish a duplicate physical gateway or identify the underlying radio or TCP error.

At **18:19:32** the calibration run had already acknowledged 60 of 64 blocks. A new connection from the ESP32 IP replaced the previous connection during the 13.001-second wait for block 61. ADC telemetry also had a 4.950-second gap at this point, then resumed on the same device boot. The missing reply prevents reconstructing where this block stopped. Earlier successful block exchanges took 800 ms at the median. The gateway acknowledged returning to CAN listen-only mode.

The exception was a later application job at **18:24:09**. It timed out on block 51 after acknowledging 50 KiB of 896 KiB, with no ESP32 disconnect recorded in that interval. Two other application jobs received an explicit BMS session error. Another calibration reached 64 KiB and matched the checksum but the unit remained in its bootloader. These outcomes need separate explanations. [Broker and job correlation](broker-correlation.json) · [Recorded calibration job](../bms-flash-diagnosis/20261203-181901/observed-job.json) · [Last-block telemetry](../bms-flash-diagnosis/20261203-181901/timeout-window.json)

## What PCAN captured

Every data frame was marked Rx by PCAN-View. The traffic on the two recorded instance-1 addresses was measured separately from other bus traffic. Traffic on one of those addresses cannot by itself establish that a firmware block was accepted. A capture can include normal traffic before and after programming.

| Metric | Calibration capture | Application capture |
| --- | ---: | ---: |
| First to last data frame | 22.704 s | 111.110 s |
| All CAN data frames | 12,899 | 100,000 |
| Frames on the two BMS addresses | 9,732 | 96,746 |
| First to last frame on those addresses | 17.144 s | 105.561 s |
| 95th percentile gap between frames on those addresses | 4.7 ms | 0.8 ms |
| Recorder warnings / explicit error rows | 2 / 0 | 0 / 0 |
| Simultaneous ESP32 frames stored by PC102 | 504 | 5,646 |

The application recording ends at exactly 100,000 frames while traffic continues. Even if every frame contained eight firmware bytes, that would carry only 800,000 bytes. The earlier application image contained 917,504 bytes. The trace therefore cannot establish a complete transfer of that uncompressed image. The calibration trace shows an active transfer window, two warning markers of unspecified cause, and a return to steady traffic. A separate vendor result or post-update version would establish success. [Capture summary](pcan-metadata.json) · [BMS-address timing](pcan-target-timing.json)

## Why the web CAN log looks different

Both recordings contain the same two BMS addresses seen by the ESP32. Twenty-six other streams matched in the application window and 29 in calibration. An independent periodic CAN message measured approximately 10 ms on both devices across adjacent ESP32 sequence numbers. In an earlier low-load check, a one-second message arrived at the gateway every 999–1,001 ms and at the server 199–1,585 ms apart.

During the busy PCAN recordings, **94.3%** of assigned ESP32 capture sequence numbers in the application window and **95.9%** in the calibration window had no corresponding stored row, even when searching outside the time windows for delayed rows. Sequence numbers are assigned after the CAN driver delivers a frame. Log queues, MQTT publishing and ingestion can all affect which rows reach storage. The firmware forwards diagnostic frames before queueing a copy for ordinary CAN logging. The missing rows demonstrate limited web-log coverage and do not establish that the physical BMS lost the same percentage of traffic. [Matched simultaneous recordings](pcan-simultaneous.json)

In an earlier network test the gateway reported −75 dBm and missed 7 of 24 ICMP replies at a 750 ms deadline. A later concurrent test got all 30 replies, with 3–389 ms to the ESP32 and 0–2 ms to the LAN router. Variable Wi-Fi or gateway scheduling is consistent with these observations. The firmware MQTT client also has a socket read poll that can defer sending newly queued telemetry while idle. These observations cannot identify why a particular TCP socket was closed. [Network measurements](../bms-flash-diagnosis/20261203-181901/paired-network-rtt.json) · [Low-load CAN timing](../bms-flash-diagnosis/20261203-181901/quiet-delivery.json)

## What was deployed

Dashboard **1.1.35**, build **a13bfdc0cea6**, and its backend now retain and show **Total** and **ESP32** times for new exchanges with a gateway reply. Total includes the server round trip. ESP32 covers the time the gateway spends processing the request, including waiting for the BMS. A timeout or older row only shows timing that was actually recorded. The update applies to future runs and does not change transfer timing, program an image, or reflash the ESP32. The gateway is still running firmware **1.1.33**.

The isolated backend suite passed 128 tests and skipped seven requiring optional vendor reference files. All 62 frontend tests passed. The release passed TypeScript compilation and production bundling. The served page, JavaScript bundle, release identity and LAN readiness were verified over HTTP. An authenticated request confirmed the new timing field on five historical records. A separate 45-second receive-only MQTT observation received 420 telemetry messages on one gateway boot. It contained no CAN data frames and does not exercise flashing. [Deployment results](deployment-verification.json) · [Served files](deployed-web.json) · [Backend tests](backend-isolated-tests.txt) · [Passive observation](passive-link-check.json)

## Verified calibration after deployment

At **18:57:31 IST**, PC102 recorded an operator-initiated calibration flash on instance 1. It completed at **18:59:33 IST**, 121.456 seconds later. All 65,536 bytes were acknowledged. After restart, the BMS reported application mode and the programmed checksum matched **A576B309**. The gateway acknowledged restoring CAN listen-only mode. The portal recorded this as a programming job with its own target check. There was no corresponding standalone connection-check request at that time. I observed the operator's job and sent no programming command.

All 64 acknowledged blocks reported both timers. Total time ranged from **480 to 4,873 ms**, with a median of **1,022 ms**. ESP32 handling time ranged from **437 to 460 ms**, with a median of **443.5 ms**. Subtracting the gateway interval once per block gives a median of **578 ms** outside gateway handling and a maximum of **4,429 ms**. For the slowest block specifically, the gateway reported **444 ms** and the server recorded **4,873 ms**. The difference covers request delivery, scheduling outside the measured gateway operation, and reply delivery. This measurement establishes where the large variability accumulated. It cannot divide that difference among Wi-Fi, MQTT and task scheduling. The assembled timing is end-to-end from the server. PCAN gaps in the comparison table are between individual CAN frames. [Verified job and 64 timing pairs](live-calibration.json) · [Progress snapshots](live-calibration-status.jsonl)

## Demo decision

Calibration has one end-to-end success on the deployed dashboard with checksum and application-mode readback. An ESP32 application flash has not been verified, and the earlier disconnects preclude claiming repeatability for either image. For a transfer that must succeed during the demo, use the vendor-supported PCAN setup that has been validated for the intended unit and image. For the gateway follow-up, repeat the read-only timing check on a stronger Wi-Fi link and observe broker session changes at the same time. Increasing a server timeout would not restore an MQTT session that disappeared. The new timer isolates gateway processing from the rest of a completed round trip without changing the physical CAN configuration.
