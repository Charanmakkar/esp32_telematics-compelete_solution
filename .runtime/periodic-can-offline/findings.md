# MQTT and periodic CAN on PC102

3 December 2026. Times are India Standard Time. The device is ESP32_001.

## Observed connection problems

The broker recorded 121 connections under the ESP32 client ID, all from the same LAN IP. It logged 82 client-side closures and 38 cases where a new session took over the previous one. There were no recorded authentication rejections or MQTT keepalive expirations for this client in the examined records. A takeover can happen when the same device reconnects before the broker detects the old socket has gone away.

During a 38-second observation, 15 gateway reports measured Wi-Fi RSSI from **−89 to −70 dBm**, median **−80 dBm**. The last reading was **−84 dBm**. Seven seconds later the host observed a replacement gateway TCP connection, at **19:09:15**. Two persisted telemetry samples spanning that time arrived **6.039 seconds apart**, with the same ESP32 boot ID. The PC used wired Ethernet. These observations make the ESP32 wireless path the first place to test. They do not establish whether the access point dropped the station, a TCP write timed out, or the MQTT client closed the connection for another reason.

The ESP32 boot ID subsequently changed between the 19:14 and 19:19 checks. The application cannot infer the cause of that reset from the old firmware reports. [Broker correlations](broker-connection-correlations.json) · [Wi-Fi capture](gateway-wireless-observation.json) · [TCP reconnect](latest-tcp-reconnect.json)

A second, simultaneous 110-second capture from **19:22:50 to 19:24:40** saw one gateway TCP connection in all 56 host samples and one gateway boot. Its 54 RSSI reports ranged from **−81 to −71 dBm** (median **−75 dBm**). No disconnect was observed in that interval. This shows that a weak signal alone does not predict each disconnect. [Simultaneous TCP and Wi-Fi observation](simultaneous-rssi-tcp-observation.json)

## Periodic transmission

The firmware schedules the two fixed frames locally once the GUI command is accepted. The MQTT disconnect callback invalidates commands from the old connection. The local scheduler also stops a running transmitter on a disconnect. This explains the orange stop reason shown on the CAN Data page.

The powertrain DBC defines one frame as a vehicle control unit request for the BMS operating mode. The configured bytes select **Sleep**. None of the four project DBCs defines the other frame, 0x548. When the gateway is unreachable, the GUI cannot deliver an OFF command. Continuous unsupervised output of this pair was not enabled. For broker-independent GUI control on this bench, an independently supervised control link could keep remote OFF available through a broker outage. It would need its own verified delivery and failure behavior.

## Changes and tests

The CAN page labels expired reports **Transmission state unknown**, even if a status request hangs. It preserves the last confirmed state and event. On older firmware it shows the available RSSI. The new gateway build adds boot-scoped Wi-Fi and MQTT disconnect counters and the most recent Wi-Fi reason, MQTT error type, socket errno, or broker refusal, when reported by the device. The MQTT error and disconnect have separate device timestamps because either can occur without the other. Reconnect notifications and failed connection attempts can both affect counts.

The firmware records those details in a chip heartbeat. The CAN API exposes them only when the chip and the CAN status refer to the same device boot. The frontend passed 66 tests. The backend passed 128 tests and skipped seven that require optional vendor reference files. The firmware's offline C probe covered missing fields, independent timestamps, counter saturation, allocation failure and socket-versus-broker errors. [Web release](deployed-web.json) · [Backend tests](backend-tests.txt) · [Frontend tests](frontend-tests.txt)

A practical follow-up is to compare the same bench traffic with the ESP32 closer to the access point, and correlate new connections with RSSI and gateway link counters. Recording the access point's disassociation event at the same time can distinguish an RF or association failure from a client-side TCP error.

## Gateway build

ESP32 firmware **1.1.36 / a3fbf6710b20** passed the image validator and fits the existing inactive OTA slot. The shipped binary is 1,039,984 bytes and its file SHA-256 is `335667722186a6bb6d68a0a2320d34dc3e298e0f0c196ff462821d3a1d9a2738`. [Firmware binary](../firmware/navsphere-esp32-v1.1.36-a3fbf6710b20.bin) · [Build and verification record](../firmware/navsphere-esp32-v1.1.36-a3fbf6710b20.verification.json)
