# Dashboard and BMS updates

Use the device selector to choose the gateway before starting work. The overview shows whether the source is hardware or simulator and when the last sample arrived. The gateway and BMS have separate firmware and separate update pages.

| Dashboard page | What you can do |
| --- | --- |
| Overview | Check connectivity, service health, six ADC channels and current device state. Select a channel to inspect its measurements. |
| Analytics | Compare live readings with stored samples, choose a time range and export the displayed series. See [data handling and CSV](deployment/DEPLOYMENT_AND_USER_GUIDE.md). |
| Controls | Request GPIO A or B, then check the device acknowledgement and reported state. Control A uses GPIO2 and Control B uses GPIO4. |
| CAN | Inspect captured classic CAN traffic, DBC decoding and error counters. Review [periodic transmission limitations](firmware/CAN_TX_GUIDE.md) before using periodic TX. |
| BMS | Run configured diagnostic reads, review supported workflows and inspect their results. See [BMS workflows](development/BE_CLIENT_IMPLEMENTATION.md). |
| OTA-TMU | Update the ESP32 itself using the [ESP32 OTA guide](firmware/OTA_GUIDE.md). Check the chip-reported version, image and boot confirmation. |
| OTA-BMS | Update the BMS application or calibration through the selected gateway. The section below covers instance selection, live transfer and recovery. |
| Activity | Look up sign-ins, dashboard navigation, operator actions and device jobs by user and time. Administrators can inspect other users. Other signed-in users see their own activity. |
| Account | Check your identity, change your password and manage the current sign-in. |
| Project guide | Search the chapter contents, follow references and revisit dated hardware test results. API schemas for this running server are available in [Swagger](/docs). |

OTA-TMU, OTA-BMS and CAN show the selected gateway's Wi-Fi signal in dBm, channel, IP address, installed firmware version and uptime. A signal closer to zero is stronger. **Last known readings** marks a stale report. A dash means the ESP32 has yet to report that value.

## Update the BMS on instance 1

1. Power the ESP32 and BMS and keep the bench supply stable. Connect CAN H, CAN L and the common reference on the 500 kbit/s network. Check [wiring and termination](firmware/CAN_GUIDE.md). Stop periodic CAN transmission and close any other programmer or diagnostic session.
2. Sign in as an administrator and open **OTA-BMS**. Select the gateway connected to this bus. **Gateway ready** describes its connection to the dashboard. Select the instance defined by the BMS release. For the installed ABS HV release, **instance 1** uses request ID `0x7E4` and response ID `0x7EC`.
3. Select **Check BMS connection**. A successful check reads the target's operating mode. Gateways with diagnostic protocol v4 can send the supported network wake first. With a v3 gateway, wake the target using the normal bench procedure before the check. A connection check does not erase flash.
4. Choose **Application** or **Calibration**, then **Choose a HEX file from this device**. Select the file on the computer or phone running the browser. The browser uploads its contents to PC102 for validation. Compare the displayed file SHA-256 with your original file. If the server needs the matching BMS release package, keep the page open and use **Review selected file again** after the package is configured.
5. Review the image version, HEX CRC, decoded size, file SHA-256 and CAN IDs. When the gateway is ready, drag the handle under the reviewed file to the far right and release it to start programming. Releasing early cancels the gesture. With a keyboard, focus the slider, press End, then Enter. Keep the BMS and gateway powered through reset and verification. Refreshing the dashboard reconnects to the job.
6. Follow the transfer progress and **CAN transfer log**. The byte counter advances after a matching BMS block acknowledgement. Intel HEX contains text and address records, so the file size on disk can be larger than the displayed total. A full progress bar finishes the data-transfer phase. Wait for **Completed**, application-mode readback and the matching BMS CRC before considering the update successful.
7. Select an entry in **Flash history** to revisit its progress, verification and exchanges. Use **Activity** to identify who initiated the job. The gateway normally returns to listen-only after releasing the diagnostic session.

## When a check or update fails

| What you see | How to investigate |
| --- | --- |
| Gateway offline, stale or busy | Check device selection, power, Wi-Fi, MQTT and the gateway clock. Let the active job finish and turn periodic TX off. |
| No CAN acknowledgement at wake, check or initial reset | Check BMS supply, wake/ignition input, transceiver standby, wiring, bitrate and termination. Another connected CAN node can acknowledge a frame, so require a positive response from the selected BMS. |
| No mode response from instance 1 | Keep the release's configured instance and IDs. Confirm the target is awake using the bench procedure and rerun the connection check. If PCAN works, compare on the same powered network and close the PCAN flashing session before retrying. |
| Image rejected during review | Match the component to the release-generated Intel HEX. Check its metadata, address range and checksum against the release package. |
| Failure after erase, during transfer or at CRC readback | Keep power stable. Record the stage, acknowledged bytes, target and last log entries. Follow the BMS release's bootloader recovery procedure before attempting another update. |

On 2 December 2026, three instance-1 attempts in the supplied history stopped on the first reset transmission. The BMS acknowledged zero image bytes and erase had not started. Earlier application and calibration jobs on the same addresses succeeded. Those CAN errors establish where the attempts stopped. They cannot distinguish a sleeping BMS from a power, bus or transceiver fault.

The same bench later returned application mode after the ESP32 sent the protocol-v4 wake. Calibration completed through the dashboard with 65,536 bytes acknowledged and CRC32 `F8EDD468`. See the [hardware verification](development/BE_CLIENT_IMPLEMENTATION.md) for both gateway versions.

## Activity history

Use the activity filters to narrow down an operator or type of event and open older pages for earlier actions. The server supplies the actor for authenticated actions. Device job history includes recorded outcomes. Browser interactions describe actions taken in that session. Automatic refreshes, password values, session tokens, firmware contents and diagnostic security material are excluded. Browser navigation history begins when recording is deployed. Older records come from retained server audits and device jobs.

## Engineering and offline references

The guide menu contains the deployment manual, firmware specification, CAN and BMS references, API contract, database and component READMEs, acceptance plans, release records and original design documents. The [documentation index](README.md) links the circuit drawing, offline editions and supporting files. Historical chapters retain the version and hardware configuration that applied on their test date.
