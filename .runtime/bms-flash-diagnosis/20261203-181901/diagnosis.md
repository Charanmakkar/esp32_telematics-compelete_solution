# CAN latency and BMS flash on PC102

3 December 2026, India Standard Time. Gateway ESP32_001 reported firmware 1.1.33. The server used Ethernet. The gateway used Wi-Fi. Measurements were taken on the running deployment.

## Where the variability appears

In a 30.3-second observation starting at 18:23:31, the ESP32 captured 31 messages with the same CAN identifier. Their 30 intervals ranged from **999 to 1,001 ms** in the ESP32 receive task. The server MQTT consumer received those same messages **199 to 1,585 ms** apart. The median absolute change in spacing between the two measurements was **369 ms**, and the 95th percentile was **715 ms**. This comparison uses differences within each clock, so a constant offset between the ESP32 clock and server clock cancels. The ESP32 timestamps each message in software after the CAN driver receives it.

The hardware counters covered 31.0 seconds of device uptime. The receiver counted 32 frames across all identifiers, and the server persistence counter increased by 32. No additional bus errors, receiver overruns, capture queue drops, MQTT publish drops or database drops were counted. The estimated load from captured valid traffic was about **0.03%** at 500 kbit/s. There was one 3.4-second read-only BMS target check and no programming job in the window. Excluding interval pairs that overlapped that check gave nearly identical results. These counts describe this low-traffic interval only. [Matched frame intervals](quiet-delivery.json) · [Gateway and server counters](live-can-window.json)

The latest-values CAN page polls again one second after the previous HTTP request finishes. Changes can therefore take another polling cycle to appear after delivery. The CAN Statistics page refreshes every two seconds. The frame interval in CAN Statistics uses device time for messages delivered to the backend. Dropped messages can widen that interval. [Latest-values page](../../../frontend/src/pages/CanPage.tsx) · [CAN Statistics page](../../../frontend/src/components/CanStatistics.tsx) · [Interval calculation](../../../backend/app/services/can_statistics.py)

## Wi-Fi and server timing

The gateway reported **−75 dBm**. In the first probe, 17 of 24 ICMP requests received a reply within 750 ms. Successful replies ranged from 4 to 110 ms. In a second probe from the same Ethernet-connected PC, all 30 requests to the ESP32 and all 30 concurrent requests to the LAN router received replies within one second. The ESP32 responses ranged from 3 to 389 ms (median 65.5 ms). The router responses ranged from 0 to 2 ms (median below 1 ms at Windows timer resolution). Local reads of the CAN statistics API had a median duration of 9.7 ms. These measurements identify variability on the ESP32 network path. They cannot distinguish radio conditions from gateway scheduling or MQTT buffering. ICMP timeouts are specific to those probes. [First network probe](live-can-window.json) · [Paired network probe](paired-network-rtt.json)

The following figures cover complete, equal-length windows of 84.855 seconds. They measure ESP32 capture timestamp to backend MQTT receipt timestamp for stored frames. Device and host clocks lacked an independent offset measurement, so these are apparent ages. The different frame rates and batch contents also limit comparisons between windows.

| Window | Stored CAN frames | Median apparent age | 95th percentile |
| --- | ---: | ---: | ---: |
| Before calibration | 1,536 | 1,212 ms | 5,219 ms |
| During calibration | 493 | 643 ms | 2,331 ms |
| After calibration | 3,936 | 1,062 ms | 2,376 ms |

Seconds of delivery variation were present outside programming as well. During programming, ADC telemetry had a median apparent age of 609 ms. Its median server-only time from MQTT receipt to preparing a database row was 1 ms. The CAN table does not retain commit times. [Timing distributions and methodology](can-delivery.json)

## Recorded flash attempt

An operator-initiated calibration flash for instance 1 was already running. Its server job began at **18:18:14 IST** and ended at **18:19:39 IST**. I recorded the existing job through completion. I did not start an additional flash. Earlier attempts had stopped partway through programming, and stable target power and hardware identity could not be independently confirmed.

The gateway acknowledged 60 of 64 blocks of the 65,536-byte calibration image. Successful 1 KiB exchanges took 512 ms to 3,365 ms (median 800 ms, 95th percentile 1,688 ms). For block 61, the backend recorded **13,001 ms** and no matching reply before its deadline. The recorded 13 seconds include the configured host-side waiting allowance. The attempt ended without image verification and the gateway acknowledged restoration of CAN listen-only mode.

During the final wait the server still received 58 ADC samples and 99 captured CAN frames. ADC arrivals paused for 4.95 seconds at one point. Telemetry later resumed from the same gateway boot. This shows an interruption in delivery during the timeout. It cannot establish what happened to the specific diagnostic reply. The firmware calculates a local exchange duration, but the backend stores its own end-to-end duration. The present trace cannot apportion block time among MQTT delivery, gateway scheduling, CAN exchanges, and BMS processing. [Recorded job](observed-job.json) · [Live status during the attempt](observation.jsonl) · [Timeout window](timeout-window.json)

The earlier application attempt with the recorded name abs_app.hex reached 22 of 896 KiB before the BMS returned “Service unavailable in session.” That is a different failure from a missing reply. Also, five earlier uploads named abs_app.hex carry a different file SHA-256 from the copy currently in the specified D-drive release folder. Matching filenames alone cannot establish which image was used, and the evidence does not link the file difference to CAN timing. [Earlier jobs](recent-flash-jobs.json) · [File comparison](application-file-check.json)

## Next diagnostic measurement

Persist the gateway’s existing per-exchange elapsed time alongside the server’s elapsed time. A simultaneous listen-only capture from an independently timestamped CAN adapter would then help separate actual on-bus response timing from network and gateway delays. This diagnostic session changed no firmware, application code, or CAN settings.
