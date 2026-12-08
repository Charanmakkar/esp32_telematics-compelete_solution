import{d as m,j as n,W as g,a as f,S as b,e as v}from"./index-BZRAHuFQ.js";import{l as w,f as y,u as T,r,L as A}from"./react-Bn-bBa6L.js";import"./charts-Ct8a5ceU.js";const k=[{slug:"operations",group:"Operate",title:"Dashboard and BMS updates",html:`<h1 id="dashboard-and-bms-updates">Dashboard and BMS updates</h1>
<p>Use the device selector to choose the gateway before starting work. The overview shows whether the source is hardware or simulator and when the last sample arrived. The gateway and BMS have separate firmware and separate update pages.</p>
<table>
<thead>
<tr>
<th>Dashboard page</th>
<th>What you can do</th>
</tr>
</thead>
<tbody>
<tr>
<td>Overview</td>
<td>Check connectivity, service health, six ADC channels and current device state. Select a channel to inspect its measurements.</td>
</tr>
<tr>
<td>Analytics</td>
<td>Compare live readings with stored samples, choose a time range and export the displayed series. See <a href="/guide?chapter=deployment">data handling and CSV</a>.</td>
</tr>
<tr>
<td>Controls</td>
<td>Request GPIO A or B, then check the device acknowledgement and reported state. Control A uses GPIO2 and Control B uses GPIO4.</td>
</tr>
<tr>
<td>CAN</td>
<td>Inspect captured classic CAN traffic, DBC decoding and error counters. Review <a href="/guide?chapter=periodic">periodic transmission limitations</a> before using periodic TX.</td>
</tr>
<tr>
<td>BMS</td>
<td>Run configured diagnostic reads, review supported workflows and inspect their results. See <a href="/guide?chapter=bms">BMS workflows</a>.</td>
</tr>
<tr>
<td>OTA-TMU</td>
<td>Update the ESP32 itself using the <a href="/guide?chapter=ota">ESP32 OTA guide</a>. Check the chip-reported version, image and boot confirmation.</td>
</tr>
<tr>
<td>OTA-BMS</td>
<td>Update the BMS application or calibration through the selected gateway. The section below covers instance selection, live transfer and recovery.</td>
</tr>
<tr>
<td>Activity</td>
<td>Look up sign-ins, dashboard navigation, operator actions and device jobs by user and time. Administrators can inspect other users. Other signed-in users see their own activity.</td>
</tr>
<tr>
<td>Account</td>
<td>Check your identity, change your password and manage the current sign-in.</td>
</tr>
<tr>
<td>Project guide</td>
<td>Search the chapter contents, follow references and revisit dated hardware test results. API schemas for this running server are available in <a href="/docs">Swagger</a>.</td>
</tr>
</tbody>
</table>
<p>OTA-TMU, OTA-BMS and CAN show the selected gateway's Wi-Fi signal in dBm, channel, IP address, installed firmware version and uptime. A signal closer to zero is stronger. <strong>Last known readings</strong> marks a stale report. A dash means the ESP32 has yet to report that value.</p>
<h2 id="update-the-bms-on-instance-1">Update the BMS on instance 1</h2>
<ol>
<li>Power the ESP32 and BMS and keep the bench supply stable. Connect CAN H, CAN L and the common reference on the 500 kbit/s network. Check <a href="/guide?chapter=can">wiring and termination</a>. Stop periodic CAN transmission and close any other programmer or diagnostic session.</li>
<li>Sign in as an administrator and open <strong>OTA-BMS</strong>. Select the gateway connected to this bus. <strong>Gateway ready</strong> describes its connection to the dashboard. Select the instance defined by the BMS release. For the installed ABS HV release, <strong>instance 1</strong> uses request ID <code>0x7E4</code> and response ID <code>0x7EC</code>.</li>
<li>Select <strong>Check BMS connection</strong>. A successful check reads the target's operating mode. Gateways with diagnostic protocol v4 can send the supported network wake first. With a v3 gateway, wake the target using the normal bench procedure before the check. A connection check does not erase flash.</li>
<li>Choose <strong>Application</strong> or <strong>Calibration</strong>, then <strong>Choose a HEX file from this device</strong>. Select the file on the computer or phone running the browser. The browser uploads its contents to PC102 for validation. Compare the displayed file SHA-256 with your original file. If the server needs the matching BMS release package, keep the page open and use <strong>Review selected file again</strong> after the package is configured.</li>
<li>Review the image version, HEX CRC, decoded size, file SHA-256 and CAN IDs. When the gateway is ready, drag the handle under the reviewed file to the far right and release it to start programming. Releasing early cancels the gesture. With a keyboard, focus the slider, press End, then Enter. Keep the BMS and gateway powered through reset and verification. Refreshing the dashboard reconnects to the job.</li>
<li>Follow the transfer progress and <strong>CAN transfer log</strong>. The byte counter advances after a matching BMS block acknowledgement. Intel HEX contains text and address records, so the file size on disk can be larger than the displayed total. A full progress bar finishes the data-transfer phase. Wait for <strong>Completed</strong>, application-mode readback and the matching BMS CRC before considering the update successful.</li>
<li>Select an entry in <strong>Flash history</strong> to revisit its progress, verification and exchanges. Use <strong>Activity</strong> to identify who initiated the job. The gateway normally returns to listen-only after releasing the diagnostic session.</li>
</ol>
<h2 id="when-a-check-or-update-fails">When a check or update fails</h2>
<table>
<thead>
<tr>
<th>What you see</th>
<th>How to investigate</th>
</tr>
</thead>
<tbody>
<tr>
<td>Gateway offline, stale or busy</td>
<td>Check device selection, power, Wi-Fi, MQTT and the gateway clock. Let the active job finish and turn periodic TX off.</td>
</tr>
<tr>
<td>No CAN acknowledgement at wake, check or initial reset</td>
<td>Check BMS supply, wake/ignition input, transceiver standby, wiring, bitrate and termination. Another connected CAN node can acknowledge a frame, so require a positive response from the selected BMS.</td>
</tr>
<tr>
<td>No mode response from instance 1</td>
<td>Keep the release's configured instance and IDs. Confirm the target is awake using the bench procedure and rerun the connection check. If PCAN works, compare on the same powered network and close the PCAN flashing session before retrying.</td>
</tr>
<tr>
<td>Image rejected during review</td>
<td>Match the component to the release-generated Intel HEX. Check its metadata, address range and checksum against the release package.</td>
</tr>
<tr>
<td>Failure after erase, during transfer or at CRC readback</td>
<td>Keep power stable. Record the stage, acknowledged bytes, target and last log entries. Follow the BMS release's bootloader recovery procedure before attempting another update.</td>
</tr>
</tbody>
</table>
<p>On 2 December 2026, three instance-1 attempts in the supplied history stopped on the first reset transmission. The BMS acknowledged zero image bytes and erase had not started. Earlier application and calibration jobs on the same addresses succeeded. Those CAN errors establish where the attempts stopped. They cannot distinguish a sleeping BMS from a power, bus or transceiver fault.</p>
<p>The same bench later returned application mode after the ESP32 sent the protocol-v4 wake. Calibration completed through the dashboard with 65,536 bytes acknowledged and CRC32 <code>F8EDD468</code>. See the <a href="/guide?chapter=bms">hardware verification</a> for both gateway versions.</p>
<h2 id="activity-history">Activity history</h2>
<p>Use the activity filters to narrow down an operator or type of event and open older pages for earlier actions. The server supplies the actor for authenticated actions. Device job history includes recorded outcomes. Browser interactions describe actions taken in that session. Automatic refreshes, password values, session tokens, firmware contents and diagnostic security material are excluded. Browser navigation history begins when recording is deployed. Older records come from retained server audits and device jobs.</p>
<h2 id="engineering-and-offline-references">Engineering and offline references</h2>
<p>The guide menu contains the deployment manual, firmware specification, CAN and BMS references, API contract, database and component READMEs, acceptance plans, release records and original design documents. The <a href="/guide?chapter=index">documentation index</a> links the circuit drawing, offline editions and supporting files. Historical chapters retain the version and hardware configuration that applied on their test date.</p>
`},{slug:"deployment",group:"Operate",title:"Setup and recovery",html:`<h1 id="navsphere-deployment-and-user-guide">NavSphere deployment and user guide</h1>
<p>Open <strong>Project guide</strong> to read this manual in the dashboard. The <a href="/guide?chapter=operations">dashboard guide</a> covers activity history and updating the BMS through the ESP32. Use <a href="/guide?chapter=ota">Wi-Fi OTA</a> when updating the ESP32 itself. Control A uses GPIO2 and Control B uses GPIO4.</p>
<h2 id="prerequisites-and-local-environment">Prerequisites and local environment</h2>
<p>Use Windows, Python 3.13+, Node 22.12+ or24 LTS, ESP-IDF 6.0.2 for firmware,
and an existing MySQL 8 or compatible MariaDB server. This laptop has XAMPP
MariaDB 10.4.32 on127.0.0.1:3306 and Apache on80; both are reused. Portable
Mosquitto 2.1.2 and Node 24.22.2 are stored in ignored <code>.tools/</code>.
No global PATH, Windows service, firewall or database-server setting is changed
by the native setup. The current Wi-Fi address observed during setup was
192.168.31.50 at initial setup; the last verified office Wi-Fi address on 19 November was 192.168.9.59.
Check the current adapter address before configuring an ESP32 on the LAN.</p>
<h2 id="native-windows-setup">Native Windows setup</h2>
<p>Open PowerShell in the project root:</p>
<pre><code class="language-powershell">powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup_windows.ps1
</code></pre>
<p>This installs portable tools in <code>.tools/</code>, creates <code>backend/.venv</code>, installs
dependencies, creates the <code>navsphere</code> database in the existing server, creates
the restricted <code>navsphere_app@localhost</code> account with a random password,
generates broker credentials, applies Alembic migrations and installs frontend
dependencies using the lock file. Existing <code>backend/.env</code> is preserved and no
existing application user's password is rotated. If database administration
requires a password, supply <code>MYSQL_ADMIN_PASSWORD</code> in the current process
environment before setup. Do not put it in a script or command history.</p>
<p>Generated secrets are in <code>backend/.env</code>, <code>.runtime/device.env</code>, and
<code>.runtime/mqtt/passwords</code>; all are gitignored. The broker file contains PBKDF2
password hashes. Restrict access to the workspace account and avoid sharing
these files. Deployment copies should supply their own secrets.</p>
<p>The local account can read/write only the NavSphere database and has schema
migration privileges. For production, use a separate migration account and
remove CREATE/ALTER/INDEX/REFERENCES from the runtime account after migrations.
The native helper intentionally does not create a remote MySQL user.</p>
<h2 id="starting-and-stopping">Starting and stopping</h2>
<pre><code class="language-powershell">powershell -NoProfile -ExecutionPolicy Bypass -File scripts/start_local.ps1
</code></pre>
<p>This starts hidden, project-owned MQTT/backend/frontend processes and records
their identities in <code>.runtime/processes.json</code>. Logs are in <code>.runtime/</code>. The
backend applies pending migrations before starting one Uvicorn worker.</p>
<p>For a clearly labelled synthetic device:</p>
<pre><code class="language-powershell">powershell -NoProfile -ExecutionPolicy Bypass -File scripts/start_simulator.ps1
# Or start the stack and simulator together:
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/start_local.ps1 -Simulator
</code></pre>
<p>Stop the simulator before connecting physical firmware under the same device
ID. Do not run two producers with <code>ESP32_001</code>: different boot IDs would make
their interleaved data distinct samples but their control identities conflict.</p>
<pre><code class="language-powershell">powershell -NoProfile -ExecutionPolicy Bypass -File scripts/stop_local.ps1
</code></pre>
<p>The separate start_backend/start_frontend/start_mqtt scripts can be used in
interactive terminals instead. Close those terminals or press Ctrl+C to stop
their foreground processes. The stop helper manages only its recorded stack.</p>
<h2 id="browser-access-and-login">Browser access and login</h2>
<p>Open http://localhost:5173. A new development database seeds admin/admin; the existing installation has a changed password.
The backend stores a salted password hash, not plaintext. The login response
sets an HttpOnly session cookie. Account lets you change the initial password;
commands remain blocked until that change is completed. Logout revokes the
database session. Browser checks and genuine dated screenshots are preserved under output/testing and output/reports; consult their actual firmware versions.</p>
<p>The overview shows broker/backend/database health, live frequency, current-run
counters, receipt and persistence times, and six signal cards. Simulator
readings have an explicit banner. A stale or invalid reading is not a fresh
measurement. Persisted values confirm successful database storage.</p>
<p>Choose a channel card to open <code>/analytics/analog-1</code> through <code>analog-6</code>. Switch
between Live and Historical. Presets cover1,5,15 minutes,1hour and 24 hours;
custom ranges allow up to 31 days. Drag chart brush handles to zoom and slide
the brush to pan. Historical min/max/average use valid database rows. The CSV
button exports plotted points, which can be SQL bucket averages for large
queries. UTC and local timestamp columns are both included.</p>
<p>Controls lets an administrator set A/B to1 or0. Pending and accepted do not
mean applied. Wait for the matching device acknowledgement. A stale/offline
device is blocked. GPIO2 and GPIO4 are active high. Firmware resets them LOW after
network loss or a configurable 60second inactivity watchdog. Send another
valid command to refresh the corresponding output's watchdog. An applied ack
confirms software latch state; verify electrical behavior on the actual board.</p>
<h2 id="broker-and-lan-configuration">Broker and LAN configuration</h2>
<p>The native frontend defaults to 0.0.0.0:5173; backend remains loopback:8000. MQTT1883 must be reachable from the physical ESP32. All
ports and hosts are configurable. For a physical ESP32, edit the generated
broker config's listener address to the actual LAN IP, or a reviewed0.0.0.0
binding, and restart the broker. Keep anonymous access disabled. Grant device
topics by matching MQTT username to device ID, and reserve the backend username
for the service. Review <code>mqtt/acl.example</code>. No firewall rule was opened
automatically. Allow only the required TCP port from your trusted local subnet
through Windows Firewall when enabling LAN access. Keep MySQL loopback-only
when the backend runs on this laptop.</p>
<p>For a different topic namespace, set MQTT_TOPIC_PREFIX in the backend and
simulator, CONFIG_NAV_MQTT_TOPIC_PREFIX in firmware menuconfig, and update the
broker ACL topic roots to the same prefix. The default is navsphere. Keep the
backend command timeout (1-30 seconds, default 10) at or below the firmware's
configured maximum command delivery TTL.</p>
<p>The default 1883 development listener is plaintext. Protected deployments must
use a TLS listener (normally8883) with <code>cafile</code>, <code>certfile</code>, and <code>keyfile</code>,
backend <code>MQTT_TLS=true</code>, <code>MQTT_CA_FILE</code> for a private CA, and a matching
<code>mqtts://</code> firmware URI. Configure HTTPS for the browser, exact allowed
origins, secure cookies, nondefault admin credentials and <code>ENVIRONMENT=production</code>.
Production startup validates these settings. TLS certificates must match the
hostname, rather than relying on certificate-error bypasses.</p>
<h2 id="esp32-wiring-provisioning-and-flashing">ESP32 wiring, provisioning and flashing</h2>
<p>Connect signals and common ground. The logical order is:</p>
<table>
<thead>
<tr>
<th>Channel</th>
<th>Input</th>
</tr>
</thead>
<tbody>
<tr>
<td>analog_1</td>
<td>GPIO32 / ADC1</td>
</tr>
<tr>
<td>analog_2</td>
<td>GPIO33 / ADC1</td>
</tr>
<tr>
<td>analog_3</td>
<td>GPIO34 / ADC1</td>
</tr>
<tr>
<td>analog_4</td>
<td>GPIO35 / ADC1</td>
</tr>
<tr>
<td>analog_5</td>
<td>GPIO36 / VP / ADC1</td>
</tr>
<tr>
<td>analog_6</td>
<td>GPIO39 / VN / ADC1</td>
</tr>
</tbody>
</table>
<p>No ADC2 channels or extra acquisition hardware are used. ADC attenuation does
not make pins5V tolerant. Verify the usable calibrated voltage range in the
ESP32 documentation and protect/scale signals as needed. GPIO34/35/36/39
have no internal pulls. Floating inputs cannot be treated as valid sensor data.
GPIO2 -&gt; suitable series resistor -&gt; LED -&gt; GND is the selected A output.
GPIO4 is the B output. High-current loads require a suitable driver circuit.</p>
<p>Build with the existing IDF installation:</p>
<pre><code class="language-powershell">powershell -NoProfile -ExecutionPolicy Bypass -File firmware/tools/build.ps1 -ProjectDirectory .
powershell -NoProfile -ExecutionPolicy Bypass -File firmware/tools/test_host.ps1
</code></pre>
<p>On another machine activate an ESP-IDF terminal, set target esp32, review
menuconfig and run <code>idf.py build</code>. The firmware is classic ESP32, not S3.
In a private IDF terminal supply NAV_WIFI_SSID, NAV_WIFI_PASSWORD,
NAV_MQTT_URI, NAV_MQTT_USERNAME, NAV_MQTT_PASSWORD and NAV_DEVICE_ID as
environment variables. The device MQTT username must equal ESP32_001 under
the supplied ACL. Obtain its generated password privately from device.env.
Then run <code>python firmware/tools/provision_nvs.py</code>. The ignored NVS image
contains credentials; do not distribute it with source.</p>
<p>For a NEW board only, check wiring, actual serial port and NVS backup, build the standalone configuration, then run from firmware in the IDF terminal:</p>
<pre><code class="language-powershell">idf.py -p COMx flash
python -m esptool --chip esp32 --port COMx write-flash 0x9000 .local/nvs.bin
idf.py -p COMx monitor
</code></pre>
<p>Replace COMx with the detected port. Earlier firmware was verified on COM3. Use the OTA migration procedure below for an existing provisioned board.
Run the hardware acceptance plan before relying on measurements or outputs.</p>
<h2 id="api-documentation">API documentation</h2>
<p>Open http://localhost:8000/docs, /redoc or /openapi.json. In Swagger, execute
login first; the browser stores the session cookie. Copy the returned csrf_token
into the X-CSRF-Token header field for password/logout/commands. Change the
default password before executing commands. Include the API documentation browser
origin (such as http://localhost:8000) in FRONTEND_ORIGINS, alongside the
dashboard origin; the generated local configuration includes both loopback
forms for ports5173/8000. For production use exact HTTPS origins.
Read the separate API reference
for MQTT and WebSocket examples and validation rules.</p>
<h2 id="retention-backup-and-optional-containers">Retention, backup and optional containers</h2>
<p>At 10 Hz one device produces 864,000 rows/day regardless of channel count. The
default history query is bounded and downsampled, not a whole-table download.
Choose retention after measuring disk use and required history. Inspect a
30day purge with <code>python -m app.maintenance --days 30</code> from backend; the
<code>--execute</code> flag explicitly deletes eligible rows in10,000row batches. No
automatic purge or scheduler was installed. Back up the database before purge;
use <code>scripts/backup_database.py</code> and keep an off-machine protected copy.</p>
<p>Docker Compose is provided but was not run because Docker was unavailable.
It starts broker/backend/frontend only and reuses host MySQL through
host.docker.internal. Configure a separate restricted MySQL account allowed
from Docker's subnet before running <code>docker compose up --build</code>. Do not run
the native broker and container broker on1883 simultaneously. The supplied
Compose ports bind to loopback. Native Windows is the verified deployment path.</p>
<p>Build the dashboard from the repository root with <code>docker compose build frontend</code>.
Its Dockerfile includes the guide chapters, circuit diagrams and dashboard
assets from the allowlisted build context. The nginx proxy accepts up to
8 MiB at the BMS Intel HEX preview endpoint and 6 MiB at the ESP32 image endpoint.</p>
<p>For BMS diagnostics and OTA-BMS in containers, mount the local approved
reference repository read-only into the backend. Set <code>BMS_REFERENCE_ROOT</code>
to the path <strong>inside</strong> the container. For example, save the following
override outside the repository and substitute the absolute host path to
your copy of <code>be_repo</code>. Start it from the project root with
<code>docker compose -f docker-compose.yml -f &lt;path-to-override.yml&gt; up --build</code>.</p>
<pre><code class="language-yaml">services:
  backend:
    environment:
      BMS_REFERENCE_ROOT: /references/be_repo
    volumes:
      - type: bind
        source: &quot;C:/path/to/HVBEOSK/be_repo&quot;
        target: /references/be_repo
        read_only: true
        bind:
          create_host_path: false
</code></pre>
<p>After startup, open <strong>BMS</strong> and confirm that the catalogue is available.
Then use <strong>OTA-BMS → Check BMS connection</strong> on the selected gateway. The
reference stays on the host and is mounted at runtime.</p>
<h2 id="troubleshooting">Troubleshooting</h2>
<h3 id="office-network-access">Office network access</h3>
<p>The native frontend launcher listens on all local interfaces on port 5173.
Other PCs on the same office network can open <code>http://&lt;laptop-Wi-Fi-IP&gt;:5173</code>.
Add that exact URL to <code>FRONTEND_ORIGINS</code> in the private <code>backend/.env</code> file,
then restart the backend. The frontend proxies API and WebSocket traffic to
the backend on loopback; port 8000 does not need to be exposed.</p>
<p>Run <code>scripts/enable_office_access.ps1</code> in an Administrator PowerShell to allow
TCP 5173 from the local subnet through the Wi-Fi interface. The rule applies
even when Windows identifies office Wi-Fi as a Public network. Office client
isolation or VLAN policies may still prevent another PC from connecting.
For laptop-only access, launch <code>scripts/start_frontend.ps1 -BindAddress 127.0.0.1</code>.
This local development server is not an internet deployment.</p>
<p>Connection refused: check existing services, <code>.runtime</code> logs and listening
ports. MQTT authentication failed: match backend credentials/password hashes
and device username/ID; recheck ACLs. Avoid sharing the backend account with
firmware. Database denied: check the actual server endpoint and application
account host grant; phpMyAdmin is an administration UI, not a database port.</p>
<p>Blank charts: check the simulator banner or actual device, validity mask,
sample age, Wi-Fi/MQTT/SNTP logs and selected time range. A clock without SNTP
uses server receive time for history and rejects actuation commands. Stale
samples preserve their acquisition identity and cannot create new measurements.</p>
<p>Commands rejected: check admin role, password-change gate, CSRF, device
freshness, broker state, matching boot ID and delivery deadline. An expired
or retained command must not execute. A/B returning LOW after 60 seconds is
the configured safety watchdog. Physical LED behavior is a separate board test.</p>
<p>PowerShell scripts disabled: use the documented process-scoped Bypass command;
the helper does not change system execution policy. Native stop starts no
system-wide kills and does not stop Apache or MariaDB.</p>
<h3 id="control-output-wiring">Control output wiring</h3>
<p>Control A uses GPIO2 and Control B uses GPIO4. Both are active high and start
LOW after firmware initialization. Power off the board before moving the
Control B signal wire from an older GPIO0 or GPIO23 connection to GPIO4. GPIO0
remains a boot pin. Keep it HIGH at reset for normal boot. GPIO2 must be LOW or
floating when entering the serial bootloader. An attached load must tolerate
reset-time levels or use a separately enabled driver.</p>
<p>Use the <a href="/guide-assets/navsphere-circuit.svg">circuit drawing</a> and the
<a href="/guide?chapter=acceptance">hardware acceptance plan</a> to check wiring.</p>
<h2 id="current-application-update-and-can-operation">Current application update and CAN operation</h2>
<p>The GUI and packaged application are v1.1.25 / 790080df836e. The connected ESP32 confirmed this firmware after USB flashing.
Use <code>/ota</code> for routine application updates on a board with the OTA layout.
For another board that still has the factory-only layout, close serial monitors,
detect its port and run the one-time migration from the project root:</p>
<pre><code class="language-powershell">[System.IO.Ports.SerialPort]::GetPortNames()
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/migrate_ota.ps1 -Port COMx
</code></pre>
<p>The migration preserves NVS and replaces the bootloader, partition table and application. Verify the hash and startup
version/build. Do not erase flash. Updating the GUI does not flash the device.</p>
<p>On /can select Current ESP32 run or All saved IDs, search CAN messages, inspect
raw history and expand CAN statistics &amp; protocol details. Put multiple DBC files
directly in can_dbc/; changes reload automatically and conflicts are explicit.
Periodic CAN transmission controls standard 0x014 / 00 60 00 / 100 ms and
0x548 / 00 00 00 00 00 00 00 08 / 10 ms together. Use changed-password admin,
fresh synchronized status and idle diagnostics. Wait for actual ON/OFF confirmation.
Closing the browser does not stop enabled TX. See
<a href="/guide?chapter=periodic">full instructions and acceptance</a>.</p>
<p>/bms provides the BE reference's 55 CDD services and 44 workflows. Keep the local
HVBEOSK/be_repo reference and private keys/images available. ESP32 diagnostic
response success remains unverified; turn periodic TX OFF before BMS work.
Programming/erase/reset commands are not connectivity tests.</p>
<p>The database is navsphere on existing XAMPP MariaDB at 127.0.0.1:3306, data
under C:/xampp/mysql/data/navsphere. Received CAN goes to can_frames/can_latest;
ADC goes to telemetry_readings; BMS jobs/exchanges and audits are separate.
TX counters do not imply a durable per-frame TX log. Check advancing persisted
counters and row timestamps, not only an online badge. See database/README.md.</p>
<p>Remote PCs must use the laptop's CURRENT IPv4 address with HTTP and port 5173.
192.168.9.59 was last verified; 192.168.9.253 is historical. Check frontend binding,
LocalSubnet firewall rules and FRONTEND_ORIGINS. The proxy keeps port 8000 private.
Office VLAN/client isolation may require an office network rule.</p>
<p>RX without TX: check TJA1042/3 VCC=5 V, VIO=3.3 V, STB LOW, GPIO25-&gt;TXD,
GPIO26&lt;-RXD, ground, termination and another normal-mode node supplying ACK.
PCAN active receive can supply ACK without application messages; listen-only cannot.
The preserved receiver helper is in output/work_snapshot/can_tx_20261119/runtime;
restore it to .runtime before use. Only one test/helper should own PCAN.
Do not stop unrelated processes. Power correction restored payload delivery on
v1.1.7. A later periodic CAN transmission test triggered a driver assertion and
reset. See the <a href="/guide?chapter=periodic">CAN TX guide</a> for the latest timing
and transmission evidence.</p>
<h2 id="documentation-and-release-refresh">Documentation and release refresh</h2>
<p>Use <a href="/guide?chapter=index">documentation index</a> for current/historical scope and
<a href="/guide?chapter=tools">document export tools</a> for reproducible offline editions.
After application changes, rebuild firmware and GUI, check their shared identity,
then run <code>backend/.venv/Scripts/python.exe scripts/package_release.py --build-directory build</code>.
Use --hardware-flashed only after verifying this exact image on hardware; it
does not itself certify CAN timing or BMS behavior. Preserve historical evidence.</p>
<h2 id="wi-fi-ota-update">Wi-Fi OTA update</h2>
<p>Open <strong>Manage → OTA-TMU</strong> (<code>/ota</code>) to upload an application BIN/Intel HEX,
review its target version and update the ESP32 through the existing MQTT connection.
The page reports the actual running chip version and image SHA-256; success requires
a new confirmed boot with the uploaded fingerprint. See the <a href="/guide?chapter=ota">OTA guide</a>
for accepted files, permissions, recovery and the required initial USB migration.</p>
<p>The packaged firmware now uses two OTA slots. Earlier factory-only flashing
commands in this guide are historical: use <code>scripts/migrate_ota.ps1</code> for the first
installation. Future application updates use the OTA page. Never erase NVS.</p>
`},{slug:"can",group:"Operate",title:"CAN capture and wiring",html:`<h1 id="can-capture-and-dashboard">CAN capture and dashboard</h1>
<p>Updated 2 December 2026 for <strong>v1.1.25 / 790080df836e</strong>. The USB flash and six
analog channels were verified on the ESP32. See the <a href="/guide?chapter=release">release record</a>
and <a href="/guide?chapter=periodic">CAN TX guide</a> for the scope of CAN and BMS verification.</p>
<p>CAN capture runs alongside analog acquisition and MQTT telemetry. Control A
uses GPIO2 and Control B uses GPIO4.</p>
<h2 id="wiring-and-firmware">Wiring and firmware</h2>
<p>Classic CAN at 500 kbit/s, ESP32 GPIO25 to transceiver TXD, GPIO26 from RXD.
Use a common ground, CANH/CANL on the bus, and correct end-of-bus termination.
The TJA1042 must be in normal transceiver mode (STB LOW). Its logic interface
must be 3.3 V compatible: use a VIO variant supplied at 3.3 V or appropriate
level translation; a plain 5 V RXD must not drive an ESP32 pin.
See <a href="https://www.nxp.com/docs/en/data-sheet/TJA1042.pdf">NXP TJA1042 data sheet</a>.</p>
<p>The ESP32 TWAI controller starts in LISTEN_ONLY with an accept-all filter for
11-bit standard and 29-bit extended IDs, including remote requests. It sends
no CAN data or acknowledgements in that mode. Diagnostics or periodic TX temporarily enables normal mode. Other active nodes must acknowledge traffic while ESP32 listens only.
CAN FD is not supported by the classic ESP32 controller. The installed IDF 6.0.2
HAL includes the ESP32 listen-only dominant-error-bit erratum workaround.
The compatible legacy TWAI API is used with its deprecation warning suppressed.
See <a href="https://docs.espressif.com/projects/esp-idf/en/v5.4/esp32/api-reference/peripherals/twai.html">Espressif TWAI documentation</a>.</p>
<p>Serial console remains at 115200 baud. Each captured frame is queued for a line
containing sequence, hexadecimal ID, STD/EXT, DATA/RTR, DLC and hexadecimal bytes.
RX capture never blocks on serial output. On a busy bus the UART cannot print
every frame at 115200; serial_drops explicitly counts omitted serial lines.</p>
<p>Capture uses a 256-frame TWAI queue, a 256-frame MQTT queue and a separate
64-frame serial queue. Up to 24 frames are batched over QoS1 MQTT, draining queued
bursts immediately and waiting 20 ms when idle.
Offline and overloaded queues/outbox can lose frames; this is not a lossless
or durable offline logger. Monitor RX missed/overruns, queue/publish drops,
serial drops and bus errors on the CAN page. MQTT expiry losses are also
included in the existing aggregate firmware publish-drop diagnostic.
Sustained throughput depends on bus load, UART, Wi-Fi and database speed.</p>
<h2 id="mqtt-and-storage">MQTT and storage</h2>
<p>Topic: <code>navsphere/&lt;device_id&gt;/can</code>, never retained. Existing device credentials
and device-scoped ACLs apply. Payload version 1 contains device_id, boot_id,
frames and stats. A frame has sequence, uptime_ms, timestamp_ms (0 before SNTP),
can_id (numeric), extended, rtr, dlc and data (hex string; empty for RTR).
The CAN queue/worker is separate from analog ingestion. Batches are limited to
8192 bytes and 24 classic frames, with strict field/range validation.</p>
<p>Alembic revision 0003 adds only <code>can_frames</code>, <code>can_latest</code> and <code>can_dbc</code>.
History deduplicates by device, boot and sequence. Latest rows are separated by
device, numeric ID, standard/extended format and DATA/RTR. Replayed frames do
not overwrite newer sequences from the same boot. Receive timestamps remain
available when the device clock is not synchronized.
CAN history has no automatic purge. Monitor disk use and define a retention
policy before sustained logging; existing analog retention does not delete CAN.</p>
<h2 id="dashboard-and-dbc">Dashboard and DBC</h2>
<p>Open <code>/can</code>. The selected device's latest values refresh every second, with
pagination, age/stale indication, message names, raw bytes, signal values,
units, choice labels and the last 50 stored frames for each ID/format.
Authenticated GET endpoints:</p>
<ul>
<li><code>/api/v1/can/latest?device_id=ESP32_001&amp;offset=0&amp;limit=100</code></li>
<li><code>/api/v1/can/history?device_id=ESP32_001&amp;can_id=291&amp;extended=false&amp;limit=100</code>
(use <code>before_id</code> from <code>next_before_id</code> for older history)</li>
</ul>
<p>Place multiple <code>.dbc</code> files directly in the project's <strong>can_dbc</strong> folder. On
this laptop that is <code>C:\\Users\\charanpreet\\Documents\\ChatGPT\\esp32_telematics-compelete_solution\\can_dbc</code>.
The page displays the folder path, each file's status and any decoding conflicts.
It reloads additions, edits and removals within a few seconds; no restart or ESP32
reflash is needed. This library is shared by all devices. Subfolders and links
are not loaded. Limits: 128 files, 2 MiB per file, 32 MiB total, classic CAN only,
unique message ID/format pairs within each file. UTF-8 and Windows-1252 are supported.
An administrator can also select multiple files with <strong>Add DBC files</strong> to save
them into this same folder. Uploading the same filename replaces that file.
The files stay local and are ignored by Git.</p>
<p>DBC handling uses
<a href="https://cantools.readthedocs.io/en/latest/">cantools</a>, including signed signals,
Intel/Motorola byte order, scaling/offset, units, enums and multiplexing.
If multiple files define the same ID and format, that ID shows <strong>DBC conflict</strong>
with the filenames. Move unused definitions outside the folder to resolve it.
Other IDs continue decoding; an invalid file is reported without preventing valid
files from loading. Decode uses the current library, including stored latest frames;
raw history is never rewritten. Unknown IDs, RTR and invalid-length payloads
are displayed explicitly rather than inventing signal values.</p>
<p>POST <code>/api/v1/can/dbc/files</code> accepts JSON with filename and content, requires an
admin session and X-CSRF-Token, and bounds the streamed request body. Invalid
upload replacements leave the existing file intact. Existing clients can still
use <code>/api/v1/can/dbc?device_id=ESP32_001</code> for the legacy 512 KiB database-backed
per-device DBC. That is used only when the project folder contains no DBC files.</p>
<h2 id="office-network-access">Office network access</h2>
<p>The frontend must listen on <code>0.0.0.0:5173</code> (the start script's default).
The last verified office Wi-Fi URL was <code>http://192.168.9.59:5173/can</code>. The older Ethernet address 192.168.9.253 was disconnected; select the current active adapter address. Use the explicit HTTP scheme
and port; <code>localhost</code> on another PC refers to that PC. These DHCP addresses may change.
The backend stays on loopback and is reached through the frontend proxy.</p>
<p><code>scripts/enable_office_access.ps1</code>, run as administrator, enables inbound TCP
5173 and 1883 from LocalSubnet on Ethernet and Wi-Fi. Keep each frontend URL in
<code>FRONTEND_ORIGINS</code> in <code>backend/.env</code> for login, protected actions and WebSockets,
then restart the backend. Clients on isolated office Wi-Fi or a different VLAN
may require an office-network rule; opening the laptop firewall cannot override
network isolation. Check the remote PC's IP/subnet if both addresses fail.</p>
<h2 id="install-and-verify">Install and verify</h2>
<p>Install backend requirements, run <code>alembic upgrade head</code> from backend, and
restart the broker/backend/frontend to load the updated ACL and subscription.
Build from root with <code>firmware/tools/build.ps1 -ProjectDirectory .</code> and flash the firmware, retaining NVS.
Use <code>scripts/test_system.ps1 -Firmware</code> for regressions and CAN software tests.
An actual powered CAN bus with at least two active communicating nodes is
required to verify the physical receive path. Software-generated fixtures are
not evidence of hardware reception.</p>
<h2 id="search-statistics-and-transmission">Search, statistics and transmission</h2>
<p>Search CAN messages by hexadecimal ID, message/signal name, DBC filename or
spaced/compact raw bytes. Search precedes pagination; live refresh continues.
Current ESP32 run is the GUI default; All saved IDs retains prior-boot values.
Statistics cover all traffic, not just search matches. Expand CAN statistics &amp;
protocol details for hardware/server rates, throughput, utilization bounds,
standard/extended/RTR counts, DLC distribution, per-ID timing, errors and drops.
Per-ID intervals use the last 64 delivered intervals. Estimated load excludes
error-frame wire time; no voltage/termination/ACK waveform measurement is provided.</p>
<p>The new Periodic CAN transmission section controls 0x014 at 100 ms and 0x548
at 10 ms together. Read <a href="/guide?chapter=periodic">CAN TX guide</a> for exact payloads,
TJA1042/3 VCC/VIO wiring, GUI operation, command limits and remaining tests.
Successful periodic frames do not establish successful BMS diagnostic responses.</p>
`},{slug:"periodic",group:"Operate",title:"Periodic CAN transmission",html:`<h1 id="periodic-can-transmission">Periodic CAN transmission</h1>
<p>Current bench result, 20 November 2026 (v1.1.18): periodic transmission triggered <code>twai_handle_tx_buffer_frame</code> / <code>tx_msg_count &gt;= 0</code> assertion and an ESP32 reset. The OFF cleanup request timed out during the reset; subsequent live status confirmed periodic TX OFF, listen-only mode and both controls OFF. The periodic-transmit implementation was not changed by OTA. Its root cause remains unresolved; keep periodic TX OFF pending investigation. See <code>output/testing/ota-live-can-tx.json</code> and <code>docs/RELEASE_STATUS.md</code>. Earlier results below remain historical.</p>
<p>Historical 19 November 2026 source/package record: <strong>v1.1.8 / 8148c3afe9b8</strong>.
That build had not been flashed or accepted at the time of the record; use the current result above.</p>
<h2 id="fixed-messages">Fixed messages</h2>
<table>
<thead>
<tr>
<th>Standard 11-bit CAN ID</th>
<th>DLC</th>
<th>Hexadecimal bytes</th>
<th>Requested period</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>0x014</code></td>
<td>3</td>
<td><code>00 60 00</code></td>
<td>100 ms</td>
</tr>
<tr>
<td><code>0x548</code></td>
<td>8</td>
<td><code>00 00 00 00 00 00 00 08</code></td>
<td>10 ms</td>
</tr>
</tbody>
</table>
<p>Both use classic CAN at 500 kbit/s on the ESP32's single physical CAN bus.
The user's explicit <code>0x548</code> supersedes <code>0x584</code> in the screenshot. Its CAN 2
label does not create a second ESP32 interface. Repeat these exact bytes;
there is no rolling counter, checksum calculation or arbitrary-frame editor.</p>
<h2 id="wiring-and-prerequisites">Wiring and prerequisites</h2>
<p>GPIO25 connects to TXD and GPIO26 receives RXD. The identified TJA1042/3 uses
VCC pin 3 at 5 V, VIO pin 5 at 3.3 V, GND pin 2 shared with ESP32/bus, and
STB pin 8 LOW. TXD is pin 1 and RXD pin 4. Verify the actual module schematic:
pin 5 on a non-VIO variant has a different function. See the
<a href="https://www.nxp.com/docs/en/data-sheet/TJA1042.pdf">NXP datasheet</a>.
Connect CANH/CANL with appropriate end-of-bus termination.</p>
<p>Keep another normal-mode CAN node present to acknowledge the ESP32 frames.
PCAN in active/normal receive mode supplies ACK without application messages;
a listen-only analyzer cannot. Reception alone does not prove TX power,
TXD continuity or acknowledgements are correct.</p>
<p>Start MariaDB, MQTT, backend and frontend using the
<a href="/guide?chapter=deployment">deployment guide</a>. Load the matching
firmware/GUI build and updated <code>mqtt/acl.example</code>. Retain private NVS credentials.
Use a changed-password admin account and wait for Wi-Fi, MQTT and SNTP.</p>
<h2 id="gui-operation">GUI operation</h2>
<ol>
<li>Open <code>/can</code>, select the physical ESP32 and find <strong>Periodic CAN transmission</strong>.</li>
<li>Confirm fresh status, synchronized clock and idle diagnostics.</li>
<li>Click <strong>Turn transmission ON</strong>. Wait for <strong>Transmission ON</strong> and increasing
successful-send counters for both IDs. The ESP32 schedules frames locally;
the browser sends one enable command, not individual timed frames.</li>
<li>Click <strong>Turn transmission OFF</strong>, wait for confirmation and check an independent
analyzer after allowing queued traffic to drain. Leave OFF after testing.</li>
</ol>
<p>Closing the browser does not send OFF. Transmission continues while enabled
and connected to MQTT. Backend failure alone need not disconnect device MQTT.
Unknown/stale means the current state is unconfirmed, including OFF. OFF with
known stale state is best effort and still needs device acknowledgement.
If a response is lost, the command may have applied: refresh before retrying.</p>
<p>The CAN page shows the last reported Wi-Fi signal strength. Gateway builds
with link diagnostics also report Wi-Fi and MQTT disconnect counts since boot,
the last Wi-Fi disconnect reason, and the last MQTT error reported by the
client. The socket error and broker return code describe that error event.
The MQTT client can disconnect without reporting a new error. A stale report
cannot confirm whether the gateway is still transmitting.</p>
<p>When investigating a drop, compare the device boot ID, the change in the
two disconnect counts, and the broker log for the same interval. A Wi-Fi
disconnect increments the Wi-Fi counter. MQTT can disconnect while the
station remains associated. A broker entry saying “session taken over”
means a new connection used the existing client ID. A reconnect from the
same ESP32 can produce that entry.</p>
<h2 id="firmware-and-command-behavior">Firmware and command behavior</h2>
<p><code>can_tx_rules.c</code> defines the two profiles and strict control parser. <code>can_tx.c</code>
has an eight-command queue and priority-5 task with 4096-byte stack. It starts
OFF, skips overdue slots instead of sending catch-up bursts, and resets counters
on reboot. Successful driver completions increment <code>sent_014</code>/<code>sent_548</code>;
<code>failures</code> counts failed sends and <code>skipped</code> counts missed schedule slots.
Three consecutive failures stop transmission with <code>transmit_failed</code>; a successful
send resets that consecutive count. MQTT disconnect cancels older queued controls
and stops active TX. Reconnect requires a fresh ON command.</p>
<p>Diagnostics and periodic TX cannot own normal mode simultaneously. Turn periodic
TX OFF before BMS work. OFF restores listen-only when diagnostics do not own it.
Existing analog, GPIO, RX/DBC and diagnostic request interfaces are retained.</p>
<p>v1.1.8 keeps hardware single-shot attempts and retries ordinary arbitration loss
only when neither bus errors nor the TX error counter increased. The budget is
5 ms and at most 16 attempts per scheduled send. Bus/ACK errors are not retried
by this loop. Requested periods are scheduling targets, not guaranteed wire
timing under arbitrary load. This correction still requires physical verification.</p>
<p>MQTT topic: <code>navsphere/&lt;device_id&gt;/can/tx/request</code>, QoS 1, never retained.
Its exact five fields are <code>command_id</code> (lowercase UUID), <code>boot_id</code>, <code>enabled</code>
(boolean), <code>issued_at_ms</code> and <code>expires_at_ms</code>. Backend lifetime is four seconds;
firmware rejects lifetimes over five seconds, expiry, issue times over one second
in the future, wrong boot, retained/fragmented messages, duplicate/out-of-order
timestamps, embedded NUL, extra fields and payloads of 384 bytes or more.
Confirmations arrive in <code>stats.periodic_tx</code> on the existing CAN batch topic,
including empty batches. See the <a href="/guide?chapter=api">API reference</a>.</p>
<h2 id="database-meaning">Database meaning</h2>
<p>Received frames still use <code>can_frames</code> and <code>can_latest</code>; toggle submissions use
<code>audit_events</code> with action <code>can_tx_toggle</code>. There is no new migration or separate
durable per-transmitted-frame log. The receive table need not contain the ESP32's
own outgoing frames: normal transmission does not guarantee self-echo.
Use independent PCAN capture for bus delivery. TX counters and estimated bus
statistics are not lossless recording or electrical measurements.</p>
<h2 id="evidence-and-remaining-acceptance">Evidence and remaining acceptance</h2>
<p>After the user corrected the supplies, v1.1.7 delivered both exact payloads to
PCAN with zero observed PCAN error frames. Ten seconds contained 100 frames of
0x014 (mean 99.982 ms) and 813 of 0x548 (mean 12.301 ms). Timing acceptance
failed. Single-shot arbitration losses motivated v1.1.8. Host tests and both
builds passed; USB devices disconnected before flashing the correction.
Last acknowledged state was OFF on v1.1.7; current offline state is unknown.</p>
<ol>
<li>Reconnect ESP32 USB and PCAN. Detect the actual serial port (previously COM3).</li>
<li>Close monitors, flash only the application at <code>0x10000</code>, baud 115200, preserve
NVS, then verify flash hash and startup version/build.</li>
<li>Keep PCAN active at 500000 bit/s. Disable other transmitters of these two IDs.
Only one helper/test should own PCAN at a time.</li>
<li>Capture three seconds OFF, then ten seconds ON after settling. Check exact
ID/format/DLC/bytes, mean intervals within 5% of 100/10 ms, maximum interval
below twice the period and no new send failures. Record bus-error frames.</li>
<li>After OFF and 300 ms grace, capture three seconds without either target ID.
Exercise the actual GUI buttons as well as the API.</li>
<li>Confirm ordinary CAN RX and analog persistence still advance, final mode is
listen-only, TX is OFF and the serial port is released.</li>
<li>Separately verify reboot defaults OFF and MQTT disconnect stops TX; reconnect
must not re-enable it. Keep an independent ACK node throughout these tests.</li>
</ol>
<p>Scripts/logs are preserved in <code>output/work_snapshot/can_tx_20261119/</code> and
results in <code>output/testing/can-tx-*.json</code>. Restore helper copies to <code>.runtime/</code>
before running from the repository root; some resolve paths relative to that
directory. The live test needs python-can, PCAN drivers and pyserial. Provide
<code>NAV_TEST_PASSWORD</code> privately in a temporary environment variable; do not commit
credentials. The script enables only the two approved profiles. Do not use
BMS erase/program/reset or diagnostic jobs as part of this test.</p>
<h2 id="troubleshooting">Troubleshooting</h2>
<table>
<thead>
<tr>
<th>Symptom</th>
<th>Check</th>
</tr>
</thead>
<tbody>
<tr>
<td>ON disabled</td>
<td>Admin, changed password, fresh CAN state, SNTP and idle diagnostics</td>
</tr>
<tr>
<td>HTTP 504 or unknown</td>
<td>Device acknowledgement timed out; inspect state before retry</td>
</tr>
<tr>
<td>TX_FAILED / rising TEC</td>
<td>VCC/VIO, TXD, STB, ground, termination and another ACK node</td>
</tr>
<tr>
<td>Timing gaps, arbitration loss only</td>
<td>Check actual flashed build, then measure bus timing</td>
</tr>
<tr>
<td>Repeated RX frames while OFF</td>
<td>Another normal-mode node must supply ACK</td>
</tr>
<tr>
<td>Serial CAN works; GUI stale</td>
<td>MQTT drops, backend persistence, device/run selection</td>
</tr>
<tr>
<td>COM unavailable</td>
<td>Close monitors/test handles, reconnect and enumerate; preserve NVS</td>
</tr>
</tbody>
</table>
`},{slug:"ota",group:"Operate",title:"ESP32 firmware updates",html:`<h1 id="wi-fi-firmware-updates">Wi-Fi firmware updates</h1>
<p>The OTA page is <code>/ota</code> (Manage → OTA-TMU). The browser uploads a file to
the existing backend; the backend transfers it through the existing MQTT broker
over the ESP32's Wi-Fi connection. No additional listener or device IP is needed.
ADC, CAN receive, GPIO and diagnostic implementations retain their existing
behavior outside an update. Flash writes can delay acquisition; reboot creates
a telemetry gap. Schedule updates while measurement interruptions are acceptable.</p>
<h2 id="initial-installation-on-an-existing-board">Initial installation on an existing board</h2>
<p>The old factory-only partition layout cannot receive OTA. A USB migration is
required once. Connect the actual ESP32, close serial monitors, turn A/B and
periodic CAN transmission OFF, and close BMS diagnostic sessions. Control B uses
GPIO4. GPIO0 and GPIO2 still affect boot selection. From the repository root:</p>
<pre><code class="language-powershell">powershell -NoProfile -ExecutionPolicy Bypass -File scripts/migrate_ota.ps1 -Port COMx
</code></pre>
<p>Replace COMx with the connected port. This checks packaged file hashes, backs up
all flash to private <code>.runtime/ota-backups/</code>, then writes the bootloader,
partition table, application and initial OTA metadata. The backup includes
credentials; keep it private. NVS at 0x9000 (0x6000 bytes) and PHY at 0xF000
are preserved. Do not erase the whole flash or reprovision Wi-Fi credentials.
The former 0x10000 app-only command is insufficient for this initial migration.</p>
<p>The new 4 MiB layout:</p>
<table>
<thead>
<tr>
<th>Region</th>
<th>Offset</th>
<th>Size</th>
</tr>
</thead>
<tbody>
<tr>
<td>NVS</td>
<td>0x9000</td>
<td>0x6000</td>
</tr>
<tr>
<td>PHY</td>
<td>0xF000</td>
<td>0x1000</td>
</tr>
<tr>
<td>OTA slot 0</td>
<td>0x10000</td>
<td>0x1F0000 (1984 KiB)</td>
</tr>
<tr>
<td>OTA slot 1</td>
<td>0x200000</td>
<td>0x1F0000 (1984 KiB)</td>
</tr>
<tr>
<td>OTA metadata</td>
<td>0x3F0000</td>
<td>0x2000</td>
</tr>
</tbody>
</table>
<p>Both root and standalone builds use the same partition CSV and enable
<code>CONFIG_BOOTLOADER_APP_ROLLBACK_ENABLE=y</code>. For an existing independently edited
SDK configuration, check that option in menuconfig before building. Routine OTA
updates write only the inactive app slot. Partition, bootloader, NVS, and eFuse
updates are not exposed through the web page.</p>
<p>Restart the backend and reload/restart the broker to pick up the new OTA ACL
entries. Rebuild/reload the GUI. Restarting the broker briefly interrupts other
MQTT operations, so do this while the device is idle. The native generated broker
configuration points to <code>mqtt/acl.example</code>; copy the additional rules to any
separately managed broker, using your configured topic prefix.</p>
<h2 id="install-from-the-gui">Install from the GUI</h2>
<ol>
<li>Select the intended device and open <strong>OTA-TMU</strong>. Wait for a live report.</li>
<li>Sign in as an administrator with a changed initial password.</li>
<li>Select or drag one NavSphere application <code>.bin</code>, or an Intel HEX file containing that
application alone. Review the extracted target version, size and fingerprint.</li>
<li>Turn GPIO controls and periodic CAN transmission OFF and close diagnostics.
The chip independently checks these conditions. It rejects an update if busy;
it does not forcibly stop an active operation to start flashing.</li>
<li>Acknowledge the reboot notice and select <strong>Install firmware over Wi-Fi</strong>.</li>
<li>Wait for <strong>Update confirmed by chip</strong>. A 100% transfer alone is not success.</li>
</ol>
<p>Allow several minutes on a weak or busy Wi-Fi link. The 20 November bench BIN
test with negotiated 2 KiB chunks took about 5 minutes 6 seconds for the roughly
1 MiB application, including startup confirmation (the earlier 768-byte run took
about 10 minutes 49 seconds). These are observed network results, not guaranteed speeds.
Keep the server and board powered for the full transfer and reboot check.</p>
<p>The running version comes from <code>esp_app_get_description()</code> on the chip. Its
image fingerprint comes from <code>esp_partition_get_sha256()</code> for the running
partition. Confirmation requires a new boot ID, matching version and image
fingerprint, plus successful startup validation. The uploaded file's version and
the GUI build are displayed separately. Stale reports are labelled last seen.
The existing GUI/firmware version strip remains available on every page.
Because that existing strip also uses CAN reports, it can become stale while
CAN uploads are paused for OTA. Use the OTA page's independent live chip report
and update result during the transfer; CAN reports resume afterward.</p>
<p>The four summary cards display the installed version, station IP address, Wi-Fi
signal in dBm and uptime reported by the chip. Older OTA builds omit network
fields and show <strong>Not reported</strong>; stale values are explicitly labelled. The
page shows the 1984 KiB application limit and 6 MiB upload limit before selection,
plus an upload guide. HEX conversion remains on the server, where both file
formats receive the same validation.</p>
<h2 id="if-a-bin-file-does-not-load">If a BIN file does not load</h2>
<p>Use <code>output/firmware/navsphere.bin</code> from the current release. The standalone
build writes <code>firmware/build/firmware.bin</code>; the root build writes
<code>build/firmware.bin</code>. These are separate build directories: rebuilding one does
not refresh the other. Confirm the target version displayed after selection.</p>
<p>The 20 November file-loading issue was caused by an old pre-OTA application in
<code>firmware/build/firmware.bin</code>. It was selected successfully but rejected because
installing it would remove OTA support. That directory has now been rebuilt.
The page keeps the selected filename visible and displays validation errors
beside the picker. A rejected selection hides the previous target metadata and
blocks installing an older staged file. Reopening the picker allows the same
filename to be selected again after rebuilding it.</p>
<p>Refresh the page, select the newly rebuilt application file and wait for
<strong>File accepted</strong> and the target version. Then acknowledge the maintenance
notice and install. If the chip already runs that exact image, the server
rejects a redundant installation. Do not select <code>bootloader.bin</code>, a partition
table, or a full-flash bundle.</p>
<h2 id="accepted-files">Accepted files</h2>
<p>Use <code>output/firmware/navsphere.bin</code> from an OTA-enabled release. Both formats are
validated for classic ESP32, application descriptor/project, segment bounds,
checksum, appended SHA-256, slot size and the OTA protocol marker. The file must
contain OTA support so installing old firmware cannot silently remove the feature.
Same-image updates are rejected; different compatible images may be installed
even when they have the same human-readable version.</p>
<p>Intel HEX records require correct checksums, EOF and contiguous, non-overlapping
app data. Origins 0, 0x10000 and 0x200000 are accepted; the source address is
discarded and the chip chooses its inactive slot. Merged flash dumps, bootloader
files, partition tables, encrypted/signed bundles, other ESP families, and legacy
images without OTA are rejected. The upload limit is 6 MiB, decoded app limit
1984 KiB. Uploads expire after ten minutes and are held only in backend memory.</p>
<h2 id="failure-handling-and-security">Failure handling and security</h2>
<p>The transfer uses non-retained, boot-bound MQTT requests, negotiated chunks and
per-chunk acknowledgements with bounded retries. Duplicate chunks are checked
against flash rather than written twice. A 30-second inactivity timeout or MQTT
loss aborts an incomplete transfer and releases the maintenance locks. Whole-file
SHA-256 and ESP-IDF image validation must pass before changing the boot target.
New firmware reports <code>max_chunk_bytes: 2048</code>; the server uses that capacity to
reduce acknowledgement round trips. Earlier OTA firmware continues to receive
768-byte chunks. This is compatible in both directions and does not change the
existing telemetry, GPIO or diagnostic payloads.
Allow at least 6 KiB per MQTT packet when using the larger chunks; the supplied
broker configuration already permits 12 KiB message payloads. The bounded OTA
worker uses a 16 KiB stack and two 4400-byte receive queue entries.
The server requests a 15-second start deadline, leaving clock-skew margin below
the chip's 30-second maximum. Both clocks must still be synchronized.</p>
<p>During an accepted update, GPIO commands are rejected with
<code>firmware_update_in_progress</code>; CAN normal-mode acquisition is blocked. Existing
ADC telemetry and passive CAN capture remain enabled, subject to flash-write
delays. Large CAN MQTT batches pause only while OTA owns the maintenance lock,
reserving network capacity for update acknowledgements; the existing CAN publish
drop counter records skipped batches. CAN uploads resume on abort or after reboot.
Wi-Fi modem sleep is temporarily disabled during an accepted transfer to reduce
per-chunk acknowledgement latency; abort restores the previous power policy and
reboot starts with the normal policy. This increases radio activity during OTA only.
The new boot must initialize the application successfully and stay MQTT-connected
for ten seconds before being marked valid. After 120 seconds without validation,
it requests rollback. Reset/crash before validation also enables bootloader
rollback. USB recovery remains necessary for partition/bootloader corruption or
hardware/network faults that also affect the previous application.</p>
<p>The backend waits up to 180 seconds for a new confirmed boot. Missing confirmation
is shown as <strong>unconfirmed</strong>, never success; a later matching live report can
resolve it. A different image after reboot is reported as failure/possible rollback.
Backend restart loses staged files and in-memory job progress; do not restart
during an update. Start/result metadata is recorded in the existing audit log.</p>
<p>Upload/start require the existing session, admin role, password-change gate and
CSRF token. Broker ACLs restrict request publication to the backend and scope
device responses to its username. This uses the existing MQTT transport security:
trusted LAN development may use the current plaintext broker; production requires
MQTT TLS and HTTPS for the browser. Hash checks detect corruption, not publisher
identity. This change does not provision signing keys, secure boot or eFuses.</p>
<p>The connection-security panel reports browser HTTPS/HTTP, configured server MQTT
TLS and chip-reported MQTT TLS independently. No second OTA password is introduced:
the existing changed-password administrator session authorizes uploads and starts.</p>
<h2 id="api-and-mqtt-additions">API and MQTT additions</h2>
<ul>
<li><code>GET /api/v1/ota?device_id=...</code>: live chip state, staged image, current job,
<code>limits.max_application_bytes</code>, <code>limits.max_upload_bytes</code> and
<code>transport.server_mqtt_tls</code>. Optional chip fields are <code>ip_address</code>,
<code>wifi_rssi_dbm</code>, <code>uptime_ms</code>, <code>mqtt_tls</code> and <code>max_chunk_bytes</code> (absent on earlier OTA firmware).</li>
<li><code>POST /api/v1/ota/image?device_id=...&amp;filename=...</code>: raw octet-stream upload;
validates only, returns <code>upload_id</code> and extracted metadata.</li>
<li><code>POST /api/v1/ota/start</code>: JSON <code>{ &quot;device_id&quot;: &quot;ESP32_001&quot;, &quot;upload_id&quot;: &quot;...&quot; }</code>.</li>
<li>MQTT <code>{prefix}/{device}/ota/request</code>: start/chunk/finish, QoS 1, never retained.</li>
<li>MQTT <code>{prefix}/{device}/ota/response</code>: correlated ACK/rejection.</li>
<li>MQTT <code>{prefix}/{device}/ota/status</code>: live heartbeat every two seconds.</li>
</ul>
<p>The API does not change existing telemetry, control, CAN or diagnostic schemas.
No database schema migration is required.</p>
<h2 id="hardware-acceptance-before-field-use">Hardware acceptance before field use</h2>
<p>Verify the USB migration, preserved NVS credentials, chip identity, BIN and HEX
updates in both slot directions, wrong-file rejection, active-control rejection,
Wi-Fi loss, power loss during transfer, and rollback after a failed startup.
Check that CAN/ADC reporting resumes and existing controls/diagnostics still work.
Measure capture delays and heap/stack margin on the actual board during transfer.
Software tests and compilation alone do not establish these hardware properties.</p>
<p>Reference: <a href="https://docs.espressif.com/projects/esp-idf/en/v6.0.2/esp32/api-reference/system/ota.html">Espressif OTA and rollback documentation</a>.</p>
`},{slug:"bms",group:"Operate",title:"BMS workflows and bench results",html:`<h1 id="be-reference-implementation-and-verification">BE reference implementation and verification</h1>
<h2 id="ota-bms-dashboard">OTA-BMS dashboard</h2>
<ol>
<li>Open <strong>Manage → OTA-BMS</strong> (<code>/ota-bms</code>) as an administrator. Power the ESP32 and BMS, connect the 500 kbit/s CAN bus and turn periodic CAN TX off. Stop other diagnostic transmitters. Keep power and connectivity stable through the final CRC readback.</li>
<li>Select the target from the installed ABS HV release. The current release defines <strong>instance 1</strong>, request <strong>0x7E4</strong>, response <strong>0x7EC</strong>. <strong>Gateway ready</strong> means the dashboard has a recent status from an idle ESP32. Select <strong>Check BMS connection</strong> to read the BMS run mode. A reply identifies the responding instance and its application or bootloader mode.</li>
<li>Gateways reporting diagnostic protocol v4 or later send a fixed network wake before this check and again before programming. With protocol v3, wake a sleeping BMS using the approved bench wake source. Confirm a successful connection check and proceed while the target is awake. The fixed periodic CAN TX profile includes a sleep request and must stay off.</li>
<li>Choose <strong>Application</strong> or <strong>Calibration</strong> and upload its Intel HEX file. The service validates the image records, address region, release descriptor and embedded CRC. Review the filename, size, version, SHA-256 and CAN IDs, type <code>CONFIRM</code>, and start the update within five minutes. The ESP32 exchanges CAN frames with the selected BMS. The backend owns the job once it is accepted.</li>
<li><strong>Flash status</strong> shows the operator, target, programming stage and the exact number of image bytes acknowledged by the BMS over CAN. <strong>CAN transfer log</strong> shows timestamp, action, duration and result for each exchange, including transfer blocks, erase, verification, reset and return to listen-only mode. It refreshes every second during a job. Choose <strong>Older</strong> to inspect earlier exchanges or <strong>Latest</strong> to return to the live end. Refreshing the dashboard reconnects to an active job. Click a <strong>Flash history</strong> entry to inspect its results after completion.</li>
<li>Keep watching after the transfer bar reaches 100%. Success requires the application to restart and the BMS readback CRC32 to match the image. A failed job that reached 100% can still have failed verification. Check the job message and CAN log before deciding how to recover.</li>
</ol>
<h3 id="2-december-2026-bench-verification">2 December 2026 bench verification</h3>
<p>Both release files were uploaded from the OTA-BMS page and programmed through
ESP32 <code>ESP32_001</code> (v1.1.25) on the 500 kbit/s CAN bus. Instance 1 used request
<code>0x7E4</code> and response <code>0x7EC</code>. The BMS acknowledged every block, restarted in
application mode, and returned each expected CRC. The ESP32 restored listen-only
mode after both jobs.</p>
<table>
<thead>
<tr>
<th>Component</th>
<th>Intel HEX file</th>
<th style="text-align:right">Acknowledged bytes</th>
<th style="text-align:right">Acknowledged blocks</th>
<th>BMS readback CRC32</th>
<th style="text-align:right">Duration</th>
</tr>
</thead>
<tbody>
<tr>
<td>Application</td>
<td><code>abs_app.hex</code></td>
<td style="text-align:right">917,504</td>
<td style="text-align:right">896</td>
<td><code>08041902</code></td>
<td style="text-align:right">17m 26s</td>
</tr>
<tr>
<td>Calibration</td>
<td><code>hva_cal.hex</code></td>
<td style="text-align:right">65,536</td>
<td style="text-align:right">64</td>
<td><code>F8EDD468</code></td>
<td style="text-align:right">1m 34s</td>
</tr>
</tbody>
</table>
<p>The application went to sleep before the first calibration attempt, which stopped
before erase. A short bench CAN network-management signal from PCAN woke the BMS.
The signal ended before the dashboard programmed calibration.</p>
<p>The later calibration attempt at <strong>23:07:51 IST</strong> and application attempts at
<strong>23:08:23</strong> and <strong>23:09:10 IST</strong> on 2 December used the same instance and CAN IDs.
All three logs recorded a transmit failure on the first ECU reset request
(<code>11 01</code>), followed by a successful return to listen-only mode. Each stopped
before erase with <strong>zero image bytes transferred</strong>. These traces establish
where transmission failed. Sleep, power, transceiver standby, wiring,
termination and another node's ability to acknowledge CAN all affect this
step. Use <strong>Check BMS connection</strong> after bringing the bus and BMS up. Inspect
the first failed event if the mode check still fails. The updated workflow
checks F010 before issuing a reset or starting erase.</p>
<h3 id="gateway-wake-and-live-dashboard-verification">Gateway wake and live dashboard verification</h3>
<p>On the same bench, the target check with gateway v1.1.25 (diagnostic protocol v3) reproduced a CAN transmit failure and returned to listen-only. After ESP32 Wi-Fi OTA to v1.1.31 (protocol v4), the gateway sent the fixed wake and received application mode from instance 1. The browser then programmed <code>hva_cal.hex</code> with no PCAN wake or flashing session. The BMS acknowledged all 64 blocks (65,536 bytes) and returned CRC32 <code>F8EDD468</code>. Programming, verification and cleanup took 96.7 seconds. The gateway returned to listen-only.</p>
<p>The live browser showed acknowledged bytes and timestamped CAN exchanges, reattached to the same transfer after reload, and displayed the completed job under the correct operator. The protocol-v4 regression used calibration. The separate application programming record above used v1.1.25. See the <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/ota-bms-instance1-20261202.json">bench evidence</a>.</p>
<h2 id="existing-diagnostics-and-historical-verification">Existing diagnostics and historical verification</h2>
<p>20 November 2026 OTA regression check (v1.1.20): the existing read-only hardware-number quick read returned a positive response (<code>62 F1 91 ...</code>) and restored listen-only mode. Evidence: <code>output/testing/ota-live-bms-read.json</code>. This verifies that one read path only; earlier limitations for other diagnostic/programming workflows are not superseded. No destructive BMS operation was tested.</p>
<p>This guide describes the existing BMS workflows and dated bench results. In
v1.1.25, Control A uses GPIO2 and Control B uses GPIO4. Turn periodic TX OFF
before BMS jobs. See the <a href="/guide?chapter=release">release record</a> for the latest
firmware and read-only BMS evidence, and the <a href="/guide-assets/navsphere-circuit.svg">circuit drawing</a>
for current wiring.</p>
<p>Updated 18 November 2026 (India Standard Time). This record supersedes the HVP
reference assumptions in <code>CAN_BMS_IMPLEMENTATION.md</code> for the active BMS page.</p>
<h2 id="reference-and-scope">Reference and scope</h2>
<p>The user selected <code>C:\\Users\\charanpreet\\Documents\\ChatGPT\\HVBEOSK\\be_repo</code>.
The reference is read only. Active files are under
<code>45_Release\\abs_hv_bms_release</code>: <code>client\\client_scripts</code>, <code>client\\config.json</code>,
<code>client\\amp_uds_client.exe</code>, <code>documents\\BMS.cdd</code>, programming images, and the
bootloader migration instructions. Corresponding ECU definitions are under
<code>15_Construction\\projects\\bms\\hv_bms\\abs\\amp_config\\uds</code>.</p>
<p>The catalogue contains <strong>55 CDD services and 44 BAT workflows</strong>. All 44 can be
prepared without transmitting, including all six supplied programming images.
See <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/be-command-coverage.json">machine-readable coverage</a>.</p>
<p>The executable is a 24,263,811-byte PyInstaller/Python 3.10 application,
AMP UDS Client <strong>15.0.4</strong>, SHA-256
<code>84b51a8589b89a337cff76587fa7155786001ab0962ea6e9f868d930b2fa0232</code>.
Its CLI and bundled <code>amp</code> bytecode were inspected as data. Command routines were
compared to the earlier client; their matching code does not imply matching
addresses, codecs, scripts or ECU source. The executable is not launched by the
web application. The backend implements the audited workflows; ESP32 implements
CAN and ISO-TP. Runtime security material is read locally, excluded from API
metadata and saved request/response traces. A changed executable fingerprint is
rejected until reviewed. No reference executable or key is bundled in the release.</p>
<h2 id="addresses-and-one-button-reads">Addresses and one-button reads</h2>
<table>
<thead>
<tr>
<th>Profile</th>
<th>CAN request</th>
<th>CAN response</th>
<th>Use</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>abs_hv</code></td>
<td><code>0x7E4</code></td>
<td><code>0x7EC</code></td>
<td>Current BMS and most scripts</td>
</tr>
<tr>
<td><code>abs_hv_old</code></td>
<td><code>0x640</code></td>
<td><code>0x650</code></td>
<td>Specific legacy bootloader migration scripts</td>
</tr>
</tbody>
</table>
<p>Both use standard 11-bit classic CAN at 500 kbit/s. The GUI selects profiles
from the new configuration instead of deriving addresses from HVP string IDs.
Script profiles are selected automatically. Firmware protocol version 3 is
required before sending the new workflows.</p>
<p>Open <code>/bms</code>, keep <strong>BMS · 0x7E4 → 0x7EC</strong> selected, and click a Quick read:
QR (<code>C000</code>), serial (<code>F18C</code>), hardware part number (<code>F191</code>), manufacturing serial
(<code>FD20</code>), or mode (<code>F010</code>). The page opens the response section automatically.
Application-mode reads run preparation and display decoded values, raw bytes,
elapsed exchange times and saved history without a separate preview/submit step.
Application-mode read scripts also have <strong>Read now</strong>. State-changing workflows
retain review and typed confirmation, then run their entire sequence automatically.</p>
<h2 id="executable-behavior-reproduced">Executable behavior reproduced</h2>
<table>
<thead>
<tr>
<th>Workflow</th>
<th>Automatically executed sequence</th>
</tr>
</thead>
<tbody>
<tr>
<td>Application read</td>
<td>20 suppressed <code>3E80</code> messages, 100 ms cadence; 600 ms pause; <code>22 DID</code></td>
</tr>
<tr>
<td>Non-application BAT</td>
<td><code>1101</code> reset, bounded bootloader trap, TesterPresent burst, <code>22F010</code> mode check; at most two trap attempts</td>
</tr>
<tr>
<td>Application write</td>
<td>Application preparation; script session (default 02); security <code>2703/2704</code>; <code>2E DID payload</code></td>
</tr>
<tr>
<td>Non-application write</td>
<td>Bootloader preparation; script/default session; security <code>2701/2702</code>; DID write</td>
</tr>
<tr>
<td>Clear faults</td>
<td>Application preparation; session 03; security level 03; <code>14FFFFFF</code></td>
</tr>
<tr>
<td>Erase app</td>
<td>Bootloader preparation; session 02; security level 01; app erase start and status polling</td>
</tr>
<tr>
<td>Download</td>
<td>Preparation; session 02; security level 01; separate bootloader authentication; erase, download, transfer, exit, integrity, compatibility, prescribed reset</td>
</tr>
</tbody>
</table>
<p>Security access computes AES-CMAC over the 16-byte ECU seed using the selected
local configuration key. An all-zero seed means already unlocked. Download
authentication is separate: a fresh 16-byte challenge is sent in <code>2706</code>, <code>2705</code>
retrieves the bootloader MAC, and a constant-time comparison must pass before
erasure. Security bytes are redacted from persistent traces.</p>
<p>Executable routine IDs are app <code>FF00 / 0210 / 0211</code> and calibration
<code>0201 / 0212 / 0213</code> for erase/integrity/compatibility. Some ECU source routines
use different IDs; the script workflows match the executable and stop on a
rejection. CDD services retain their exact CDD definitions. No destructive
fallback to a different routine is attempted.</p>
<p>HEX loading spans minimum through maximum address, fills gaps with <code>FF</code>, pads
to eight bytes, and optionally inserts a big-endian CRC32 in the first four
bytes. Download uses <code>34 00 44</code>, negotiated transfer size, modulo-256 block
counters, <code>37</code>, integrity and compatibility checks. Bad files, wrong component
regions, authentication failures and rejected checks stop the workflow.
Application/updater images use the application region. The two bootloader BATs
send relocated images at <code>0x01100000–0x01118000</code>; the supplied migration guide
requires the matching updater first. They are not direct writes to installed
bootloader memory at <code>0x00F98000</code>. Calibrations use their configured region.</p>
<p>CAN/ISO-TP frames use <code>55</code> padding, bounded flow control and response deadlines.
The ESP32 supports the new address pair while preserving the previous range.
Transmission is enabled only for a diagnostic job; completion, failure,
disconnect or expiry restores listen-only mode. Existing ADC, GPIO2/GPIO0,
raw CAN logging and DBC views were not replaced.</p>
<h2 id="verified-live-behavior-and-intentional-corrections">Verified live behavior and intentional corrections</h2>
<p>PCAN received valid BMS serial, QR and manufacturing-serial responses at
<code>0x7EC</code>. The board's serial payload is 32 bytes and hardware-part payload is
eight bytes. The original executable rejected valid replies due to its codec
definitions: F18C consumed 23 bytes then interpreted remaining bytes as another
DID; F191 expected more data; FD20 raised <code>bad char in struct format</code>.
The web decoder handles observed payloads and retains raw bytes. FD20's supplied
ECU implementation returns example data and does not persist writes; the GUI
discloses that limitation. Invalid BAT transport syntax is identified in its
preview rather than executed as a shell command.</p>
<p>The exact <code>abs_hv_read_sn.bat</code> lacks <code>--app</code> and therefore resets/traps the BMS.
Live serial testing used the executable's application-mode equivalent to avoid
a reset. Exact application-mode hardware-part and manufacturing-serial BATs
were executed. No BMS reset, security unlock, erase, write, balancing, NVM clear,
fault clear or programming was performed in the live tests.</p>
<p>The initial BE ESP32 firmware was flashed and hash-verified on <strong>COM3</strong>, then
reported protocol version 3 through MQTT. Its application image is 1,008,656
bytes, SHA-256 <code>06e13721e553d93acc9deef34e155f3606c1c9226414a53e98f703a30da64e76</code>.
The prior COM6 device was replaced during testing; the last verified flash is
the COM3 board. Wi-Fi/MQTT and database readiness passed.</p>
<p><strong>Outstanding physical check:</strong> with PCAN and ESP32 both connected, PCAN
captured 2,831 frames with status OK while ESP32 captured zero. PCAN observed
zero ESP32 diagnostic frames; the ESP32 returned a TX failure, saved it and
restored listen-only. See <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/be-dual-interface-read.json">dual-interface evidence</a>.
This does not establish successful end-to-end ESP32 BMS reads.</p>
<p>After the user reported power corrected, another comparison at 18:51:10 IST
captured 3,212 PCAN frames but still zero ESP32 frames and zero observed ESP32
diagnostic requests. The latest evidence is also preserved in
<code>output/testing/be-dual-interface-after-power-correction.json</code>.</p>
<p>The user reported a 3.3 V transceiver supply. If this is connected to TJA1042
VCC, it is below the specified 4.5–5.5 V operating range and is a plausible
cause. VIO-capable variants can use 3.3 V logic separately; variants without
VIO use 5 V logic. Verify the exact module and voltage compatibility before
changing supplies. STB must be LOW for normal transmission/reception.
The reported chip marking is <code>A1042/3 B9 02</code>, indicating the VIO variant.
The chip pin assignment supplied for checking is VCC pin 3 = 5 V, VIO pin 5 =
3.3 V, STB pin 8 = LOW, GND pin 2 common, TXD pin 1 from GPIO25, RXD pin 4 to
GPIO26. This is chip pin numbering, not an unverified module header order.
Source: <a href="https://www.nxp.com/docs/en/data-sheet/TJA1042.pdf">NXP TJA1042 datasheet</a>,
sections 7 and 10. A successful ESP32 read and physical programming remain
unverified; software and PCAN validation must not be presented as those tests.</p>
<h2 id="work-timing-and-reproducibility">Work, timing and reproducibility</h2>
<p>AI work: new-reference inventory, executable inspection, address/profile and
44-workflow mapping, CDD parsing, codecs, automatic preparation/security,
programming validation, firmware transport changes, one-click GUI, tests,
flashing, live PCAN/API tests, screenshots and this work record. User work:
reference selection, USB/bus connection and hardware supply confirmation.</p>
<p>Observed milestones on 18 November 2026:</p>
<ul>
<li>18:31:55 IST: new-reference manufacturing-serial BAT completed its test.</li>
<li>18:36:56 IST: hardware-part BAT test completed.</li>
<li>18:37:05 IST: application-mode serial EXE test completed.</li>
<li>18:41:19 IST: ESP32 API read recorded TX failure and successful close.</li>
<li>18:46:47 IST: simultaneous PCAN/ESP32 comparison recorded.</li>
</ul>
<p>These are recorded test milestones, not continuous effort or interaction-time
measurements. EXE process durations included startup/teardown (~9–10 seconds);
the direct PCAN serial request received its first response about 3 ms after
transmission and completed its multi-frame reply in about 53 ms, following
~2.6 seconds of client preparation. No ESP32 success timing is claimed.
Exact token use, prompt count across hidden history, account credits and total
interaction time are not supplied by the runtime and have not been invented.</p>
<p>Reproduce from the project root:</p>
<pre><code class="language-powershell">backend/.venv/Scripts/python.exe scripts/verify_bms_reference.py
Push-Location backend
./.venv/Scripts/python.exe -m pytest -q
./.venv/Scripts/python.exe -m ruff check app tests migrations
Pop-Location
Push-Location frontend
. ../scripts/common.ps1
npm test -- --run
npm run build
Pop-Location
./firmware/tools/test_host.ps1
./firmware/tools/build.ps1 -ProjectDirectory .
</code></pre>
<p>Live programming is not part of these tests. Inspect the current physical setup
and choose the correct migration workflow before a deliberate programming job.</p>
<p>Final software validation: <strong>75 backend tests and 27 frontend tests passed</strong>;
Ruff, TypeScript/Vite production build, firmware host tests and ESP-IDF build
passed. The one-click UI test covers automatic submission and decoded display;
it uses a simulated transport and is not a physical BMS success claim.</p>
<h2 id="firmware-and-missing-serial-message-investigation">Firmware and missing serial-message investigation</h2>
<p>On 18 November the user reported that the terminal only showed <code>resources</code>
lines and asked whether CAN prints had been removed or the wrong firmware
flashed. The original <code>CAN seq=... ID=... DLC=... DATA=...</code> statement and its
per-frame formatting were retained. Neither the 500,000 bit/s rate nor GPIO25
TX / GPIO26 RX nor the accept-all filter had changed. The <code>resources</code>
<code>publish_drops</code> value is an analog/MQTT delivery counter; it is separate from
CAN receive counts and CAN publishing/serial drops. A stable value of 126
does not mean 126 additional frames were lost on each line.</p>
<p>COM3 was identified as ESP32 MAC <code>ec:62:60:9c:40:84</code>. Before making any new
firmware changes, esptool verified all three installed components against the
current build: bootloader at 0x1000, partition table at 0x8000, and application
at 0x10000. All digests matched. The application SHA-256 was the <code>06e137...</code>
image recorded above. The offline <code>output/firmware/navsphere.bin</code> was still an
earlier diagnostics build (<code>5c8e29...</code>); this packaging discrepancy did not
describe the firmware on COM3.</p>
<p>Controlled comparison on the same board, wiring and 500 kbit/s bus:</p>
<table>
<thead>
<tr>
<th>Image / observation</th>
<th style="text-align:right">Window</th>
<th style="text-align:right">PCAN frames</th>
<th style="text-align:right">ESP32 serial CAN frames</th>
</tr>
</thead>
<tbody>
<tr>
<td>Current BE firmware, before reset</td>
<td style="text-align:right">12 seconds</td>
<td style="text-align:right">4,900</td>
<td style="text-align:right">0</td>
</tr>
<tr>
<td>Current BE firmware, after reset</td>
<td style="text-align:right">12 seconds</td>
<td style="text-align:right">6,094</td>
<td style="text-align:right">0</td>
</tr>
<tr>
<td>Saved pre-BMS CAN-only image from commit d7eb9c2</td>
<td style="text-align:right">20 seconds</td>
<td style="text-align:right">8,467</td>
<td style="text-align:right">0</td>
</tr>
</tbody>
</table>
<p>The original Git image was extracted without changing the working source,
checked against its committed manifest (SHA-256
<code>4e2df9c13970fde83d1fdc57b93ac7ec8e1de25880e48dde6e8c4fb5fdc6c85d</code>), then
temporarily flashed to the application partition only. Its startup explicitly
confirmed listen-only, 500 kbit/s, TX25/RX26 and accept-all IDs. PCAN reported
OK with no error frames in each comparison. These were passive captures;
no BMS requests, resets, unlocks or programming commands were transmitted.
The ESP32 itself was restarted/flashed; BMS firmware was not modified.</p>
<p>Evidence: <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/be-current-firmware-passive.json">current image</a>,
<a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/be-current-after-reset.json">after reset</a>,
<a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/be-original-can-baseline.json">pre-BMS image</a>.
This comparison does not reproduce a BMS-code regression and does not establish
the precise electrical fault. It establishes that reverting the BMS changes
alone did not restore reception on the currently connected COM3 board.</p>
<p>The added terminal visibility consists of a <code>CAN_BUILD</code> startup line with the
build date and ELF fingerprint, plus <code>CAN_STATUS</code> every five seconds showing
mode, controller state, RX/TX counts, bus errors, receive/transmit error counters,
serial drops and the instantaneous GPIO26 input level. <code>RXD26_now</code> is only a
point sample, not an oscilloscope measurement. Logging occurs outside the driver
lock; per-frame CAN output is retained. Analog acquisition, ControlA GPIO2,
ControlB GPIO0, Wi-Fi credentials and NVS are unchanged.</p>
<p>Firmware changes since the pre-BMS release are: CAN statistics; temporary
normal-mode transmission for diagnostic requests and automatic listen-only
restoration; ISO-TP framing/flow control; restricted request/reply CAN IDs;
diagnostic MQTT request/response handling; and the terminal visibility above.
CAN captures are still forwarded to both the serial and database paths.</p>
<p>GUI evidence includes the <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/bms/be-quick-reads.jpg">quick-read page</a>
and <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/bms/be-read-response.jpg">actual failed read with saved trace</a>.
The latter is a failure record, not a successful BMS response.</p>
<p>Final restored image: <strong>1,009,264 bytes</strong>, SHA-256
<code>bd1af2dbacbd46179170cad830d8e9716c3b6c79bdf058282b1eda865f2d6a7c</code>.
All three flash components were hash-verified. The running firmware printed
ELF fingerprint <code>fe42bcd4b</code>, matching the local ELF SHA-256. The IDF application
description's compile date can remain from an earlier incremental build;
the ELF fingerprint and verified binary digest identify the current image.
The final 20-second comparison recorded <strong>9,263 PCAN frames and zero ESP32
frames</strong>. The new serial task printed <code>CAN_STATUS</code> with controller running,
listen-only, RX=0, TX=0, bus errors=0, serial drops=0 and instantaneous RXD26=1.
That pin sample alone cannot establish whether RXD is switching.
See the <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/be-firmware-audit.json">complete firmware audit</a>.</p>
<p>After restoration, MQTT and database readiness passed, fresh hardware analog
samples were persisted with the new boot ID, and both dashboard pages returned
HTTP 200 through the laptop's LAN address. The firmware build and host tests
passed again after the logging additions. COM3 was released after capture so
the user's ESP-IDF monitor can reopen it at 115200 baud. The offline firmware
and source/document package were refreshed from this verified build.</p>
<h2 id="shared-software-version-release-18-november-2026">Shared software version release — 18 November 2026</h2>
<p>The next release is <strong>SW_VERSION 1.1.0</strong>, source build ID <code>2e6876f40c71</code>.
Its firmware image is <strong>1,009,440 bytes</strong>, SHA-256
<code>20763b850373c610628167ecce0a05732f48e6ac1ed9141c648bae695b2b0a8a</code>.
The user reported CAN reception had resumed before this versioning update.</p>
<p><code>version.json</code> owns the shared release identity. Generated firmware macros in
<code>firmware/main/sw_version.h</code> and GUI constants in <code>frontend/src/sw_version.ts</code>
use <code>SW_VERSION</code>, <code>SW_BUILD_ID</code> and <code>SW_BUILD_UTC</code>. The last field records release
preparation in UTC, not a possibly cached compiler timestamp. The firmware
reports the version at startup and through CAN/MQTT status; the GUI displays
the actual device report alongside its own version on every signed-in page.
Legacy firmware shows &quot;Not reported&quot;; stale observations show &quot;Last seen&quot;;
matching and differing version/build pairs are explicit.</p>
<p>Both ESP-IDF entry points run the shared generator, including direct VS Code
builds, and watch source changes. The GUI runs it before development startup
and production builds. A changed source tree increments the patch version;
unchanged rebuilds/reflashes retain it so separately built GUI and firmware
remain aligned. <code>python scripts/sync_version.py --bump</code> starts a deliberate new
release without source changes. Generated outputs must not be edited separately.
Generation is locked across simultaneous builds and writes files atomically.
Packaging now rejects stale source, an old compiled firmware identity, or an
old GUI build; the manifest includes version and source build ID.</p>
<p>Validation for this change: <strong>3 versioning tests</strong>, <strong>48 CAN/BMS backend tests</strong>,
<strong>30 frontend tests</strong>, Ruff, TypeScript/Vite production build, ESP-IDF build
and firmware host tests passed. The backend test verifies version metadata
survives real ingestion alongside persisted CAN data and resets to unknown for
a legacy boot. Version tests cover automatic increments, stable rebuilds,
missing generated files, stale-source rejection and explicit release bumps.</p>
<p>Live verification completed at approximately <strong>22:23 IST, 18 November 2026</strong>:
COM3 MAC <code>ec:62:60:9c:40:84</code>, all three flash components hash-verified, startup
<code>SW_VERSION=1.1.0 BUILD=2e6876f40c71</code>, and both GUI/ESP32 versions displayed as
matching. The serial capture contained <strong>2,415 CAN ID/data lines in 20 seconds</strong>.
A separate six-second API comparison recorded <strong>3,425 additional captured CAN
frames and 674 additional database records</strong>; analog hardware samples were
also persisted from the same new boot. This establishes live reception and
database delivery, not lossless delivery: the existing bounded MQTT and serial
queues reported drops at this bus rate. No throughput-policy change was made
as part of versioning.</p>
<p>The earlier zero-reception result is superseded for this setup. A single
follow-up application serial-number read still failed during the initial
TesterPresent transmission, before the DID read was sent (TX successes 0,
TX failures 1). The firmware restored listen-only and CAN reception continued.
Thus the version/flash/CAN receive checks passed; successful BMS diagnostic
transmission remains unverified. No live write, unlock, erase or BMS reset ran.</p>
<p>Evidence: <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/sw-version-serial.json">serial version and CAN capture</a>,
<a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/sw-version-live-verification.json">live version/database checks</a>,
<a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/sw-version-bms-read.json">diagnostic read result</a>,
and <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/bms/sw-version-can-live.jpg">matching GUI versions with live CAN</a>.</p>
<h2 id="can-latest-value-display-correction-software-113">CAN latest-value display correction — software 1.1.3</h2>
<p>The user reported that the GUI was not updating. Before changing the code,
two live API snapshots four seconds apart showed fresh database records and
changing payloads for 0x06E and 0x06F. However, the table was sorted by ID and
began with inactive IDs 0x001/0x002/0x014 last received on 17 November. It was
also below a long list of <strong>79 DBC conflicts</strong>. No ingestion stall was reproduced
in that check; the UI mixed historical and current-run values and put the live
table below configuration output. Evidence: <code>output/testing/can-gui-before-fix.json</code>.</p>
<p>The page now defaults to IDs received in the current ESP32 boot, with
<strong>All saved IDs</strong> preserving the previous view. The filter is applied on the
server before pagination; legacy API callers retain the original default.
The latest-value table appears first, followed by expandable DBC information
and statistics. Two decoded signals are visible per row, with all remaining
signals available by expanding the row. No DBC files or historical rows were
removed. Refresh time, per-ID age/count, and changed-byte highlighting make
activity visible. Ages use server time to avoid a remote PC's clock skew.</p>
<p>The polling loop now has an eight-second timeout, retries after errors and
keeps displayed ages advancing even while a request is stalled. This behavior
was tested; an actual stalled browser request was not established as the
original cause. Browser requests explicitly bypass cache.</p>
<p>Validation: <strong>16 CAN backend tests</strong>, <strong>32 frontend tests</strong>, Ruff and the
production GUI build passed. New tests cover current-boot filtering before
pagination, preserved old IDs/history, visible repeated value changes, timeout
recovery and continuously advancing ages. Final software version is <strong>1.1.3</strong>,
source build ID <code>8097dcac11e0</code>; firmware CAN capture, pins and bus settings were
not changed for this GUI correction. Firmware receives the matching release
identity through the existing generated macros.</p>
<p>Browser verification before flashing confirmed actual changes in row 0x06E:
<code>38 DE FF 03 00 81 16 00</code> / 2,205,798 frames at 17:15:41 UTC became
<code>BB DB FF 03 00 81 16 00</code> / 2,206,341 frames at 17:16:40 UTC. The All saved IDs
view retained 0x001 with its old timestamp and an explicit Previous run label.</p>
<p><strong>Deployment recovered on 18 November 2026:</strong> the first flash lost its USB
connection during the application write, and the second connection timed out.
After the user unplugged and reconnected USB, a complete retry at 115200 baud
succeeded on COM3 (ESP32 MAC <code>ec:62:60:9c:40:84</code>). The bootloader, partition
table and application all passed the flash tool's hash verification. NVS was
not written. The application SHA-256 is
<code>6dc913faf334c11229077318780b2d11552694bd8806c8b5bb04689e128336f0</code>.</p>
<p>The startup log reported <strong>SW_VERSION=1.1.3</strong>, build <code>8097dcac11e0</code>. A
20-second serial capture contained <strong>2,806 CAN frame lines</strong>, with the device
in listen-only mode. Both the direct backend and LAN dashboard address returned
31 current-run IDs; the all-saved view retained 69 IDs. Four-second comparisons
confirmed advancing sequence numbers and database receive timestamps for 21
IDs through the direct backend and 25 through the LAN address. The LAN request
was made from this laptop, not a separate remote PC.</p>
<p>The actual browser showed matching GUI/ESP32 versions and CAN logger online.
For ID 0x06E, the visible raw bytes changed from <code>BB DB FF 03 00 81 16 00</code>
at 17:29:06 UTC to <code>72 D5 FF 03 00 81 16 00</code> at 17:29:23 UTC; the saved-frame
count advanced from 2,208,252 to 2,208,442. Existing serial and MQTT delivery
drops remain visible in the statistics; this verification does not establish
lossless logging. BMS diagnostic transmission was not retested in this recovery
and its previously recorded failure remains unresolved.</p>
<p>COM3 was closed after capture and an exclusive open/close check passed without
changing the serial control lines. The offline firmware manifest is updated
to <code>hardware_flashed=true</code> for this verified build.</p>
<p>Evidence: <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/can-gui-flash-verification.json">flash receipt</a>,
<a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/can-gui-fix-serial.json">serial capture summary</a>,
<a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/can-gui-live-verification.json">backend and LAN comparisons</a>,
<a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/can-gui-browser-verification.json">actual browser value changes</a>,
and <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/bms/can-gui-current-run.jpg">live dashboard screenshot</a>.</p>
`},{slug:"overview",group:"Build",title:"Project overview",html:`<h1 id="navsphere">NavSphere</h1>
<p>Open <strong>Project guide</strong> in the dashboard for setup, operation and engineering references. The <a href="/guide?chapter=operations">dashboard guide</a> covers BMS updates, instance selection, live progress, activity history and recovery. See the <a href="/guide?chapter=release">release record</a> for hardware verification.</p>
<p><strong>360° Visibility and Comprehensive Tracking</strong></p>
<p>An ESP32S-WROOM telemetry and control platform: six onboard ADC1 inputs -&gt;
authenticated MQTT -&gt; FastAPI -&gt; existing MySQL/MariaDB -&gt; React dashboard.
The project prompt has been updated to the user's final <strong>six-channel, no extra
ADC hardware</strong> requirement.</p>
<table>
<thead>
<tr>
<th>Component</th>
<th>Location</th>
</tr>
</thead>
<tbody>
<tr>
<td>Native ESP-IDF C/FreeRTOS firmware</td>
<td><a href="/guide?chapter=esp32">firmware/</a></td>
</tr>
<tr>
<td>FastAPI, MQTT ingestion, authentication, REST and WebSocket</td>
<td><a href="/guide?chapter=backend">backend/</a></td>
</tr>
<tr>
<td>React/TypeScript dashboard and six analytics pages</td>
<td><a href="/guide?chapter=frontend">frontend/</a></td>
</tr>
<tr>
<td>SQL schema and Alembic migration guidance</td>
<td><a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/database/schema.sql">database/</a></td>
</tr>
<tr>
<td>Broker configuration and scoped ACLs</td>
<td><a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/mqtt/acl.example">mqtt/</a></td>
</tr>
<tr>
<td>Explicit synthetic device and A/B responder</td>
<td><a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/simulator/telemetry_simulator.py">simulator/</a></td>
</tr>
<tr>
<td>Windows setup, start, stop and tests</td>
<td><a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/scripts/setup_windows.ps1">scripts/</a></td>
</tr>
<tr>
<td>Reports, specifications and guides</td>
<td><a href="/guide?chapter=deployment">docs/</a></td>
</tr>
</tbody>
</table>
<p>This laptop uses the existing XAMPP MariaDB server; ensure it is running before startup. Setup reuses that
database server and creates only the NavSphere database and a restricted local
application account. Secrets are generated into ignored local configuration.
No second MySQL instance is started.</p>
<pre><code class="language-powershell"># From this repository. Process-scoped Bypass does not change machine policy.
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup_windows.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/start_local.ps1
# Optional synthetic device, in another terminal:
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/start_simulator.ps1
</code></pre>
<p>Dashboard: <a href="http://localhost:5173">http://localhost:5173</a> · API: <a href="http://localhost:8000/docs">http://localhost:8000/docs</a> ·
<a href="http://localhost:8000/redoc">ReDoc</a> · <a href="http://localhost:8000/openapi.json">OpenAPI</a>.
A new development database seeds <code>admin</code> / <code>admin</code>; the existing account has a changed password. Change the initial password in Account
before sending commands. Production configuration rejects these defaults.</p>
<p>With the repository root open in VS Code, use <strong>ESP-IDF: Build your Project</strong>
or <strong>Ctrl+Shift+B</strong>. The root <code>CMakeLists.txt</code> registers the existing
<code>firmware/main</code> component, so there is no need to switch folders or duplicate
firmware source. The board target is <strong>esp32</strong> (classic ESP32S-WROOM).</p>
<p>The root build uses <code>sdkconfig</code>, <code>build/</code>, the shared defaults from
<code>firmware/sdkconfig.defaults</code>, and a root defaults overlay that points to
<code>firmware/partitions.csv</code>. SDK Configuration Editor edits that root configuration.
The workspace uses <code>KCONFIG_REPORT_VERBOSITY=quiet</code> because extension 2.3 treats
ESP-IDF 6 informational notes as errors and brings the Output panel forward.
Actual configuration failures remain visible. After environment-setting changes,
run <strong>Developer: Reload Window</strong>, then reopen the gear icon / <strong>ESP-IDF: SDK
Configuration Editor</strong>. The project settings are under <strong>NavSphere</strong>.
The default build task selects the same project and configuration:</p>
<pre><code class="language-powershell">powershell -NoProfile -ExecutionPolicy Bypass -File firmware/tools/build.ps1 -ProjectDirectory .
</code></pre>
<p>The root <code>.vscode/c_cpp_properties.json</code> selects the Xtensa ESP32 compiler and
<code>build/compile_commands.json</code> for Microsoft C/C++ IntelliSense. Build once to
generate that database. For previously cached C/C++1696 header errors, run
<strong>C/C++: Reset IntelliSense Database</strong> from the Command Palette. SDK include paths
come from the real compiler commands; no manual SDK header copies are needed.</p>
<p>Opening <code>firmware/</code> directly remains supported as a standalone ESP-IDF project,
with its own <code>firmware/sdkconfig</code> and <code>firmware/build/</code>. Those generated settings
are independent of root menuconfig edits. To build that standalone configuration,
omit <code>-ProjectDirectory</code>. The optional <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/NavSphere.code-workspace">NavSphere.code-workspace</a>
also exposes both project folders; choose the matching current project in ESP-IDF.</p>
<table>
<thead>
<tr>
<th>Input / output</th>
<th>GPIO</th>
</tr>
</thead>
<tbody>
<tr>
<td>Analog 1–6</td>
<td>32, 33, 34, 35, 36, 39, respectively</td>
</tr>
<tr>
<td>Control A, active high</td>
<td>2; external LED with series resistor</td>
</tr>
<tr>
<td>Control B, active high</td>
<td>4</td>
</tr>
</tbody>
</table>
<p>Both outputs start LOW and return LOW after network loss or the configurable
60-second inactivity watchdog. An applied acknowledgement confirms the software
GPIO latch operation; no electrical feedback sensor is installed.</p>
<p>Initial simulator integration verification stored 300/300 simulated samples in MariaDB in
30.002 seconds (9.999Hz), and tested authenticated WebSocket delivery, six
histories and acknowledged A/B on/off commands. See the
<a href="/guide?chapter=implementation">implementation report</a> and
<a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/docs/testing/integration-results.json">machine-readable results</a> for scope and
measurement details. Firmware build and host tests are separate from physical
hardware validation. The later 18 November 2026 CAN/BMS delivery includes a
COM5 flash and browser verification; see the current work record below.</p>
<pre><code class="language-powershell">powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test_system.ps1
# With broker/backend running; starts its own bounded-duration synthetic device:
backend/.venv/Scripts/python.exe scripts/integration_test.py
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/stop_local.ps1
</code></pre>
<p>Detailed deliverables: <a href="/guide?chapter=api">API reference</a>,
<a href="/guide?chapter=firmware">firmware specification</a>,
<a href="/guide?chapter=deployment">deployment/user guide</a>, and
<a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/tree/feature/add_CAN/output/pdf/">PDF editions</a>. Docker Compose is optional, uses the existing host
database, and has not been executed on this laptop because Docker is unavailable.</p>
<h3 id="control-output-wiring">Control output wiring</h3>
<p>Control A uses GPIO2 and Control B uses GPIO4. Both are active high and start
LOW after firmware initialization. Power off the board before moving the
Control B signal wire from an older GPIO0 or GPIO23 connection to GPIO4. GPIO0
remains a boot pin. Keep it HIGH at reset for normal boot. GPIO2 must be LOW or
floating when entering the serial bootloader. An attached load must tolerate
reset-time levels or use a separately enabled driver.</p>
<p>See the <a href="/guide-assets/navsphere-circuit.svg">circuit drawing</a> and the
<a href="/guide?chapter=acceptance">hardware test plan</a> before connecting a load.</p>
<h1 id="can-bus-support">CAN bus support</h1>
<p>The <code>feature/add_CAN</code> branch adds classic CAN capture at 500 kbit/s using
GPIO25 (TX) and GPIO26 (RX), starting in listen-only mode. Diagnostics or periodic TX temporarily enable normal mode. Open <code>/can</code> for the latest
raw frame per CAN ID, history, capture diagnostics and administrator DBC upload.
Raw CAN history is stored independently of analog telemetry. See the
<a href="/guide?chapter=can">CAN setup and data guide</a> for wiring, database
migration, DBC support and throughput limits.</p>
<p>Put all bus definition files in the project's <a href="/guide?chapter=dbc">can_dbc folder</a>.
The CAN page loads multiple files automatically and lists parsing or ID conflicts.
For another office PC, the active Wi-Fi dashboard URL on 18 November 2026 was
<a href="http://192.168.9.59:5173/can">http://192.168.9.59:5173/can</a>. The former Ethernet address 192.168.9.253 was
disconnected; see the CAN guide for firewall/network setup. DHCP addresses may change.</p>
<h2 id="can-statistics-and-bms-diagnostics-18-november-2026">CAN statistics and BMS diagnostics — 18 November 2026</h2>
<p>Expand <strong>CAN statistics &amp; protocol details</strong> on <code>/can</code> for capture/delivery
rates, utilization estimates, controller errors, drops, DLC distribution and
per-ID timing. The existing latest-frame, history and DBC views remain available.</p>
<p>The CAN page opens with <strong>Current ESP32 run</strong> selected and shows the latest
values with a <strong>Search CAN messages</strong> bar. Search by hexadecimal CAN ID (for
example <code>0x06E</code>), message/signal name, DBC filename, or raw bytes (<code>38 DE</code> or
<code>38DE</code>). Search is case-insensitive and applies before pagination, across all
IDs in the selected view. Live updates continue while searching; <strong>Clear
search</strong> restores the full list. CAN statistics continue to cover the whole bus.</p>
<p>The live table shows the latest
values before configuration details. Use <strong>All saved IDs</strong> for values retained
from earlier runs. The refresh time and each ID's age/count show activity; byte
changes are highlighted. DBC details and additional decoded signals can be
expanded without hiding the live table. Stalled update requests time out and
retry automatically.</p>
<p>Open <strong>BMS diagnostics</strong> at <code>/bms</code> for 55 CDD services and 44 script workflows
from the local <code>HVBEOSK/be_repo</code> reference, using AMP Client 15.0.4 behavior.
Quick reads provide one-button QR, serial, hardware-part, manufacturing-serial
and mode requests. The current BMS uses <code>0x7E4 → 0x7EC</code>; migration scripts select
their required current or legacy address automatically. The page provides
confirmation for state changes, decoded/raw responses and saved job history.
Diagnostic transmission is enabled during its job and returns to listen-only afterward. Periodic TX is a separate, mutually exclusive control. Optional replacement images go in <code>bms_images</code>.</p>
<p>For a release application or calibration, open <strong>OTA-BMS</strong>. The <a href="/guide?chapter=operations">programming instructions</a> cover wake, target check, image validation and live acknowledged bytes. Both release images were programmed and verified on instance 1 on 2 December 2026. The <a href="/guide?chapter=bms">BMS report</a> records their sizes, durations and checksums.</p>
<p>Historical verification on 18 November: firmware was flashed on COM3; 75 backend and 27 frontend tests,
firmware host tests and builds passed. All 44 workflows and six programming
images pass offline preparation. PCAN successfully reads the physical BMS;
ESP32 CAN reception is now verified live with software version 1.1.0;
BMS diagnostic transmission remains under hardware verification.
Destructive BMS commands were not run on hardware. See the
<a href="/guide?chapter=bms">BE implementation report</a>
for exact validation, executable codec discrepancies and remaining checks.</p>
<h2 id="shared-software-version">Shared software version</h2>
<p><code>version.json</code> is the shared release record. ESP32 code uses the generated
<code>SW_VERSION</code>, <code>SW_BUILD_ID</code> and <code>SW_BUILD_UTC</code> macros in
<code>firmware/main/sw_version.h</code>; the GUI imports the corresponding constants from
<code>frontend/src/sw_version.ts</code>. Do not edit the generated files independently.
The GUI shows its own version and the version actually reported by the selected
ESP32, including missing, stale and differing versions.</p>
<p>ESP-IDF builds (both project entry points, including VS Code) and <code>npm run build</code>
automatically prepare the version. A source change advances the patch number
once; rebuilding or reflashing unchanged source keeps the same identity so
separately built firmware and GUI stay aligned. <code>SW_BUILD_UTC</code> is the release
preparation time in UTC. To deliberately create another release without source
changes, run <code>python scripts/sync_version.py --bump</code>, then rebuild both.</p>
<p>Build the GUI and firmware before packaging. <code>scripts/package_release.py</code>
rejects outdated source, firmware or GUI versions. The release manifest records
the shared version, source build ID and exact binary SHA-256. On serial at
115200 baud, look for <code>SW_VERSION=...</code> at startup and <code>CAN_BUILD</code> for the running
firmware identity. CAN data output and GPIO assignments remain unchanged.</p>
<h2 id="current-instructions-and-periodic-transmission">Current instructions and periodic transmission</h2>
<p>The <a href="/guide?chapter=index">documentation index</a> lists setup, API, firmware, database,
test plans, reports and offline editions. Read <a href="/guide?chapter=release">release status</a>
before interpreting a historical capture or deploying a packaged binary.</p>
<p>On <code>/can</code>, <strong>Periodic CAN transmission</strong> switches both standard CAN frames:</p>
<table>
<thead>
<tr>
<th>CAN ID</th>
<th>Bytes</th>
<th>Period</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>0x014</code></td>
<td><code>00 60 00</code></td>
<td>100 ms</td>
</tr>
<tr>
<td><code>0x548</code></td>
<td><code>00 00 00 00 00 00 00 08</code></td>
<td>10 ms</td>
</tr>
</tbody>
</table>
<p>Use a changed-password admin account, wait for fresh synchronized device status,
then click ON/OFF and wait for device confirmation. Both start OFF after reboot;
MQTT disconnect or three consecutive failures stop them. Closing the browser
does not stop an enabled device. Unknown status is not confirmation of OFF.
There are no counter/checksum changes or arbitrary-payload controls.
See <a href="/guide?chapter=periodic">wiring, operation and acceptance</a>.
The v1.1.7 wire test received both payloads but failed timing; v1.1.8's bounded
arbitration retry correction is included in the installed release. See the current release status for the latest wire test.</p>
<h2 id="wi-fi-ota-update">Wi-Fi OTA update</h2>
<p>Open <strong>Manage → OTA-TMU</strong> (<code>/ota</code>) to upload an application BIN/Intel HEX,
review its target version and update the ESP32 through the existing MQTT connection.
The page reports the actual running chip version and image SHA-256; success requires
a new confirmed boot with the uploaded fingerprint. See the <a href="/guide?chapter=ota">OTA guide</a>
for accepted files, permissions, recovery and the required initial USB migration.</p>
<p>The packaged firmware now uses two OTA slots. Earlier factory-only flashing
commands in this guide are historical: use <code>scripts/migrate_ota.ps1</code> for the first
installation. Future application updates use the OTA page. Never erase NVS.</p>
`},{slug:"firmware",group:"Build",title:"Firmware specification",html:`<h1 id="navsphere-firmware-technical-specification">NavSphere firmware technical specification</h1>
<p>Diagnostic protocol v4 adds the fixed ABS HV network wake inside an exclusive diagnostic lease. The gateway attempts four single-shot standard CAN frames on ID <code>0x584</code> with payload <code>84 00 00 00 00 00 00 00</code> at approximately one-second intervals. The backend then reads the selected target's run mode. The operation is restricted to the release's physical request/response pair (<code>0x7E4</code>, <code>0x7EC</code>). Close, disconnect and idle-timeout handling return the gateway to listen-only. See the <a href="/guide?chapter=bms">BMS workflow</a> and <a href="/guide?chapter=release">hardware verification</a>.</p>
<p>The supplied project was an ESP-IDF CMake skeleton with an empty <code>app_main()</code>.
It had no Wi-Fi code, target selection, pin map, SDK version or credentials.
The existing CMake project is extended in native C11 and FreeRTOS. ESP-IDF
6.0.2 is installed on this machine; managed MQTT and cJSON dependencies are
locked in <code>dependencies.lock</code>. No Arduino migration was performed.</p>
<h2 id="confirmed-board-and-analog-feasibility">Confirmed board and analog feasibility</h2>
<p>The user identified an ESP32S/WROOM and selected <strong>six on-board ADC inputs only,
without extra analog hardware</strong>. Classic ESP32 ADC2 cannot provide reliable
analog acquisition alongside Wi-Fi. Six ADC1 pins are commonly exposed on
WROOM development boards; ADC1 GPIO37/38 are not generally exposed.</p>
<table>
<thead>
<tr>
<th>Logical channel</th>
<th>Physical ADC mapping</th>
</tr>
</thead>
<tbody>
<tr>
<td>analog_1</td>
<td>ADC1 GPIO32</td>
</tr>
<tr>
<td>analog_2</td>
<td>ADC1 GPIO33</td>
</tr>
<tr>
<td>analog_3</td>
<td>ADC1 GPIO34</td>
</tr>
<tr>
<td>analog_4</td>
<td>ADC1 GPIO35</td>
</tr>
<tr>
<td>analog_5</td>
<td>ADC1 GPIO36 / VP</td>
</tr>
<tr>
<td>analog_6</td>
<td>ADC1 GPIO39 / VN</td>
</tr>
</tbody>
</table>
<p>The JSON always includes exactly six channels and six raw counts. Unavailable
channels have zero numeric fields and a cleared validity-mask bit: <strong>zero is not
a measurement</strong>. The complete valid mask is 63. A floating ADC pin is
electrically readable but has no useful sensor measurement: connect signals
and a common ground before interpreting readings. There are no simulated
measurements in firmware. Simulator data originates in the separate simulator.</p>
<p>Resolution is 12 bit, attenuation 12 dB, with four configurable averaged samples.
The ESP32's useful calibrated range at high attenuation is narrower than its
3.3V supply (consult the exact chip datasheet, commonly about 150-2450mV).
Attenuation does not make a pin 5V tolerant. Keep inputs within both the
documented ADC measuring range and absolute pad limits; use suitable dividers,
buffers and protection. GPIO34/35/36/39 are input only and lack internal pulls.
This driver requires eFuse calibration data and marks all channels unavailable
when it cannot create a calibration handle. It does not claim assumed-Vref
values are calibrated. Per-channel read/calibration failures clear that bit.</p>
<h2 id="ab-output-mapping">A/B output mapping</h2>
<p>Control A is GPIO2 and Control B is GPIO4. Both are active high digital outputs.
For an external LED use GPIO2 -&gt; series resistor (for
example 1kOhm) -&gt; LED anode, cathode -&gt; GND. GPIO4 can drive a second LED with
its own resistor or a logic-level input within ESP32 pad current/voltage limits.
No built-in LED mapping is assumed. Do not drive motors, relays or loads directly.
Power off the board before moving the Control B signal wire from an older GPIO0
or GPIO23 connection to GPIO4. GPIO0 still selects the boot mode and must remain
HIGH during reset for normal boot. GPIO2 must be LOW or floating to enter the
serial bootloader.
Firmware drives both outputs LOW after startup. Use an external driver with an
independent enable if the load must remain inactive during reset.</p>
<p>The <a href="/guide-assets/navsphere-circuit.svg">circuit drawing</a> shows the GPIO2 and GPIO4 outputs,
the six ADC1 inputs and the CAN transceiver connections.</p>
<p>Both latches initialize LOW. They reset LOW within one publish cycle (nominal
100ms) after observed Wi-Fi/MQTT disconnect or clock invalidity, and after a
configurable 60-second inactivity watchdog per output. The command's delivery
expiry is separate from this monotonic-clock output watchdog, so SNTP clock
corrections cannot extend the HIGH state. An applied ack confirms the GPIO
software latch write, not independently measured physical voltage or load action.
Status is retained and refreshed every second with verified software A/B states.</p>
<h2 id="tasks-memory-and-timing">Tasks, memory and timing</h2>
<table>
<thead>
<tr>
<th>Task</th>
<th style="text-align:right">Priority</th>
<th style="text-align:right">Stack bytes</th>
<th>Behavior</th>
</tr>
</thead>
<tbody>
<tr>
<td>vAnalogAcquisitionTask</td>
<td style="text-align:right">5</td>
<td style="text-align:right">4096</td>
<td>acquire six native channels every 100ms</td>
</tr>
<tr>
<td>vMqttPublishTask</td>
<td style="text-align:right">4</td>
<td style="text-align:right">6144</td>
<td>latest sample every 100ms; control watchdog</td>
</tr>
<tr>
<td>MQTT library task</td>
<td style="text-align:right">library default</td>
<td style="text-align:right">6144</td>
<td>transport/event callbacks</td>
</tr>
<tr>
<td>Wi-Fi reconnect worker</td>
<td style="text-align:right">3</td>
<td style="text-align:right">3072</td>
<td>reconnect with 1s..30s bounded backoff</td>
</tr>
<tr>
<td>MQTT reconnect worker</td>
<td style="text-align:right">3</td>
<td style="text-align:right">3072</td>
<td>reconnect with 1s..30s bounded backoff</td>
</tr>
</tbody>
</table>
<p>Acquisition and publication use <code>vTaskDelayUntil()</code>. The statically allocated
four-sample queue drops its oldest sample when full and counts losses. The
publisher drains to the newest sample and counts skipped samples. While offline
samples are discarded and counted, rather than buffered indefinitely. A repeated
sample keeps its original sequence and acquisition timestamps and sets <code>stale</code>.
The MQTT library owns copied payloads in its bounded 16KiB outbox; expired or
unacknowledged messages can be lost. No local flash telemetry log is provided.
Maximum outbox residence is configured to 5s. Resources log free heap and the
publisher stack high-water mark every second; these are diagnostic observations,
not a completed long-duration hardware stability test.</p>
<p>Static buffers hold a 2048-byte telemetry JSON payload, a 512-byte fragmented
command, an eight-command queue and a 64-command deduplication cache. The
command parser allocates through cJSON only on incoming commands; the periodic
ADC loop allocates nothing. ESP-MQTT may allocate bounded outbox objects during
enqueue. All SDK and third-party allocation is a documented coding-standard
deviation. This project follows defensive C principles; it has not undergone a
formal MISRA/CERT conformance analysis.</p>
<h2 id="network-and-command-protocol">Network and command protocol</h2>
<p>All topics are <code>navsphere/&lt;device_id&gt;/&lt;suffix&gt;</code>:</p>
<p>Set <code>CONFIG_NAV_MQTT_TOPIC_PREFIX</code> in menuconfig to change <code>navsphere</code> (1..64
letters, digits, underscores or hyphens). Match backend/simulator
<code>MQTT_TOPIC_PREFIX</code> and the broker ACL when changing it. The default suffixes
define the versioned protocol below. If lowering the firmware's maximum command
TTL, lower the backend command timeout to the same value or less.</p>
<table>
<thead>
<tr>
<th>Suffix</th>
<th>Device behavior</th>
<th>QoS / retained</th>
</tr>
</thead>
<tbody>
<tr>
<td>telemetry</td>
<td>publishes schema v1</td>
<td>1 / no</td>
</tr>
<tr>
<td>command</td>
<td>subscribes strict A/B requests</td>
<td>1 / rejected if retained</td>
</tr>
<tr>
<td>ack</td>
<td>accepted, then applied or rejected</td>
<td>1 / no</td>
</tr>
<tr>
<td>status</td>
<td>online, source, boot_id, A/B states; offline LWT</td>
<td>1 / yes</td>
</tr>
</tbody>
</table>
<p>Telemetry fields match the backend contract: schema_version, device_id, boot_id,
sequence, nullable timestamp_ms, time_valid, uptime_ms, six millivolt channels,
six raw counts, valid_mask, mqtt_connected, dropped_samples, source=hardware,
stale. SNTP synchronizes epoch time; before a plausible epoch is available the
timestamp is null and commands are rejected. <code>boot_id</code> changes on every boot,
so restarting sequence zero does not collide with earlier measurements.
Sequence is uint32; reboot before wrap (about 13.6 years at 10Hz).</p>
<p>A command must contain exactly these five keys, without duplicate fields:</p>
<pre><code class="language-json">{&quot;command_id&quot;:&quot;12345678-abcd-1234-abcd-123456789abc&quot;,&quot;key&quot;:&quot;A&quot;,&quot;value&quot;:1,&quot;issued_at_ms&quot;:1790000000000,&quot;expires_at_ms&quot;:1790000010000}
</code></pre>
<p>Command IDs must have UUID syntax. Keys A/B and integer values 0/1 only. Maximum
delivery TTL is 30s; future issue times tolerate at most 2s of clock skew.
Malformed/truncated/oversized/embedded-NUL JSON is rejected. Full validation
precedes GPIO updates. The eight-command queue bounds callback work. A repeated
command is rejected without execution, including after state reset. Cache
entries stay until at least 60s after expiry; a full cache refuses new commands
instead of evicting a live replay guard. Invalid messages without a valid ID
cannot be correlated and produce no ack. Broker authentication and device-scoped
ACLs authorize senders; there is no application-layer command signature.</p>
<pre><code class="language-json">{&quot;command_id&quot;:&quot;12345678-abcd-1234-abcd-123456789abc&quot;,&quot;key&quot;:&quot;A&quot;,&quot;value&quot;:1,&quot;status&quot;:&quot;applied&quot;,&quot;reason&quot;:&quot;gpio_latch_applied&quot;,&quot;boot_id&quot;:&quot;device-boot-uuid&quot;}
</code></pre>
<h2 id="build-provision-and-flash">Build, provision and flash</h2>
<p>From repository root on this machine:</p>
<pre><code class="language-powershell">powershell -NoProfile -ExecutionPolicy Bypass -File firmware/tools/build.ps1 -ProjectDirectory .
gcc -std=c11 -Wall -Wextra -Werror -Ifirmware/main firmware/main/command_rules.c firmware/test/test_command_rules.c -o firmware/test/command_rules_test.exe
firmware/test/command_rules_test.exe
powershell -NoProfile -ExecutionPolicy Bypass -File firmware/tools/test_host.ps1
</code></pre>
<p>The build helper sets environment variables only in its own process and uses
the existing IDF 6.0.2 tool installation. <code>-ExecutionPolicy Bypass</code> is scoped
to that process and does not change machine policy. On another installation,
activate the matching IDF terminal and run <code>idf.py set-target esp32</code>, <code>idf.py menuconfig</code>, <code>idf.py build</code> directly. The board is ESP32-WROOM, not S3.</p>
<p>Provision environment values in a private terminal (never commit them):
NAV_WIFI_SSID, NAV_WIFI_PASSWORD, NAV_MQTT_URI (mqtt://192.168.9.59:1883 or a
configured mqtts endpoint), NAV_MQTT_USERNAME, NAV_MQTT_PASSWORD, NAV_DEVICE_ID.
Run <code>python firmware/tools/provision_nvs.py</code> using ESP-IDF Python. It writes
ignored <code>.local/nvs.bin</code> using a temporary CSV, then removes the CSV. The
binary itself contains secrets and must remain private. NVS is not encrypted
in the development build. Use flash/NVS encryption and secure boot for deployed
devices; do not enable irreversible eFuse operations without a reviewed process.</p>
<p>The checked partition table reserves nvs at 0x9000, length 0x6000. Back up any
existing device NVS before replacing it. Once wiring and serial port are verified,
from an IDF terminal in firmware run <code>idf.py -p COMx flash</code>, then
<code>python -m esptool --chip esp32 --port COMx write-flash 0x9000 .local/nvs.bin</code>,
then <code>idf.py -p COMx monitor</code>. These are explicit device-writing operations;
earlier firmware has been flashed on COM3. Current OTA firmware is installed; see docs/RELEASE_STATUS.md for exact verification scope.</p>
<p>Set <code>CONFIG_NAV_REQUIRE_TLS=y</code> for protected deployments. TLS uses ESP-IDF's
trusted root bundle and hostname validation; the broker certificate must chain
to an included root (a private CA requires adding that CA to the bundle in
menuconfig). Plaintext MQTT is for trusted local development only. Empty or
missing MQTT usernames/passwords fail closed. Missing NVS leaves acquisition
running and physical controls LOW without network startup.</p>
<h2 id="verification-and-remaining-hardware-checks">Verification and remaining hardware checks</h2>
<p>Host unit tests cover command ID/value/key/time/TTL/retained restrictions,
strict JSON parsing (duplicate keys, booleans and fractional values), duplicate
execution protection, disconnect safety, watchdog expiry and queue saturation.
They compile the actual command-handler source with small host FreeRTOS queue
stubs; GPIO electrical behavior remains a board test.
Build checks validate native ADC1 mode when reported in the project testing
report. Real hardware checks remain: ADC linearity and calibration against a meter,
10Hz timing distribution, power/reset behavior, Wi-Fi outage recovery, actual
output voltage, heap/stack drift and a 24h soak. A compiled binary alone does
not establish these hardware properties.</p>
<h2 id="primary-references">Primary references</h2>
<ul>
<li><a href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/peripherals/adc/">ESP32 ADC overview</a></li>
<li><a href="https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/adc_oneshot.html">ESP32 ADC oneshot driver</a></li>
<li><a href="https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/adc_calibration.html">ESP32 ADC calibration</a></li>
<li><a href="https://docs.espressif.com/projects/esp-idf/en/v5.4/esp32/api-reference/protocols/mqtt.html">ESP-MQTT configuration and nonblocking enqueue</a></li>
</ul>
<p>All cited APIs were also checked against the installed IDF 6.0.2 headers.</p>
<h2 id="can-and-shared-software-version-extensions">CAN and shared software version extensions</h2>
<p>Classic CAN is 500 kbit/s on GPIO25 TX/GPIO26 RX. It starts listen-only; diagnostic
jobs or explicit periodic ON temporarily own normal mode, mutually exclusively.
Accept-all standard/extended DATA/RTR receive uses separate bounded MQTT/serial
queues. UART 115200 prints CAN frames when capacity allows; CAN_STATUS exposes
counters even with no frames. Mode switches and busy queues can lose frames.</p>
<p>The can_tx_rules/can_tx modules define 0x014 (00 60 00, 100 ms) and
0x548 (00 00 00 00 00 00 00 08, 10 ms), a priority-5 4096-byte task and
eight-command queue. Default OFF; stop on MQTT disconnect or three consecutive
failures; skip missed slots. v1.1.8 retries arbitration-only loss within
5 ms/16 attempts. Exact payloads have no changing counter/checksum. State is
confirmed in CAN stats; GPIO and BMS request protocols are retained. Read the
root docs/firmware/CAN_TX_GUIDE.md for full behavior, VCC/VIO wiring and tests.</p>
<p>version.json generates SW_VERSION, SW_BUILD_ID and SW_BUILD_UTC and matching
GUI constants. The UI compares its own build with actual device reports.
Root builds use build/ and sdkconfig; standalone builds use firmware/build/
and independent firmware/sdkconfig. Do not mix them. An already provisioned
board requires the one-time OTA migration below. Future updates use /ota:</p>
<pre><code class="language-powershell">powershell -NoProfile -ExecutionPolicy Bypass -File scripts/migrate_ota.ps1 -Port COMx
</code></pre>
<p>Detect the actual port, close monitors, verify written hash and startup identity,
then release the port. Preserve NVS; do not erase or reprovision for routine updates.
New-board provisioning is separate. The OTA workflow and one-time partition migration are documented in <a href="/guide?chapter=ota">OTA_GUIDE.md</a>.</p>
<h2 id="wi-fi-ota-update">Wi-Fi OTA update</h2>
<p>Open <strong>Manage → OTA-TMU</strong> (<code>/ota</code>) to upload an application BIN/Intel HEX,
review its target version and update the ESP32 through the existing MQTT connection.
The page reports the actual running chip version and image SHA-256; success requires
a new confirmed boot with the uploaded fingerprint. See the <a href="/guide?chapter=ota">OTA guide</a>
for accepted files, permissions, recovery and the required initial USB migration.</p>
<p>The packaged firmware now uses two OTA slots. Earlier factory-only flashing
commands in this guide are historical: use <code>scripts/migrate_ota.ps1</code> for the first
installation. Future application updates use the OTA page. Never erase NVS.</p>
`},{slug:"esp32",group:"Build",title:"ESP32 development",html:`<h1 id="navsphere-esp32-wroom-firmware">NavSphere ESP32-WROOM firmware</h1>
<p>The gateway supports diagnostic protocol v4. An authenticated ABS HV target check can send a bounded network wake over CAN before reading the BMS mode. See the <a href="/guide?chapter=operations">BMS operator guide</a> and <a href="/guide?chapter=release">release verification</a>. Control A uses GPIO2 and Control B uses GPIO4.</p>
<p>The supplied project was an ESP-IDF CMake skeleton with an empty <code>app_main()</code>.
It had no Wi-Fi code, target selection, pin map, SDK version or credentials.
The existing CMake project is extended in native C11 and FreeRTOS. ESP-IDF
6.0.2 is installed on this machine; managed MQTT and cJSON dependencies are
locked in <code>dependencies.lock</code>. No Arduino migration was performed.</p>
<h2 id="confirmed-board-and-analog-feasibility">Confirmed board and analog feasibility</h2>
<p>The user identified an ESP32S/WROOM and selected <strong>six on-board ADC inputs only,
without extra analog hardware</strong>. Classic ESP32 ADC2 cannot provide reliable
analog acquisition alongside Wi-Fi. Six ADC1 pins are commonly exposed on
WROOM development boards; ADC1 GPIO37/38 are not generally exposed.</p>
<table>
<thead>
<tr>
<th>Logical channel</th>
<th>Physical ADC mapping</th>
</tr>
</thead>
<tbody>
<tr>
<td>analog_1</td>
<td>ADC1 GPIO32</td>
</tr>
<tr>
<td>analog_2</td>
<td>ADC1 GPIO33</td>
</tr>
<tr>
<td>analog_3</td>
<td>ADC1 GPIO34</td>
</tr>
<tr>
<td>analog_4</td>
<td>ADC1 GPIO35</td>
</tr>
<tr>
<td>analog_5</td>
<td>ADC1 GPIO36 / VP</td>
</tr>
<tr>
<td>analog_6</td>
<td>ADC1 GPIO39 / VN</td>
</tr>
</tbody>
</table>
<p>The JSON always includes exactly six channels and six raw counts. Unavailable
channels have zero numeric fields and a cleared validity-mask bit: <strong>zero is not
a measurement</strong>. The complete valid mask is 63. A floating ADC pin is
electrically readable but has no useful sensor measurement: connect signals
and a common ground before interpreting readings. There are no simulated
measurements in firmware. Simulator data originates in the separate simulator.</p>
<p>Resolution is 12 bit, attenuation 12 dB, with four configurable averaged samples.
The ESP32's useful calibrated range at high attenuation is narrower than its
3.3V supply (consult the exact chip datasheet, commonly about 150-2450mV).
Attenuation does not make a pin 5V tolerant. Keep inputs within both the
documented ADC measuring range and absolute pad limits; use suitable dividers,
buffers and protection. GPIO34/35/36/39 are input only and lack internal pulls.
This driver requires eFuse calibration data and marks all channels unavailable
when it cannot create a calibration handle. It does not claim assumed-Vref
values are calibrated. Per-channel read/calibration failures clear that bit.</p>
<h2 id="ab-output-mapping">A/B output mapping</h2>
<p>Control A is GPIO2 and Control B is GPIO4. Both are active high digital outputs.
For an external LED use GPIO2 -&gt; series resistor (for
example 1kOhm) -&gt; LED anode, cathode -&gt; GND. GPIO4 can drive a second LED with
its own resistor or a logic-level input within ESP32 pad current/voltage limits.
No built-in LED mapping is assumed. Do not drive motors, relays or loads directly.
Power off the board before moving the Control B signal wire from an older GPIO0
or GPIO23 connection to GPIO4. GPIO0 still selects the boot mode and must remain
HIGH during reset for normal boot. GPIO2 must be LOW or floating to enter the
serial bootloader.
Firmware drives both outputs LOW after startup. Use an external driver with an
independent enable if the load must remain inactive during reset.</p>
<p>Both latches initialize LOW. They reset LOW within one publish cycle (nominal
100ms) after observed Wi-Fi/MQTT disconnect or clock invalidity, and after a
configurable 60-second inactivity watchdog per output. The command's delivery
expiry is separate from this monotonic-clock output watchdog, so SNTP clock
corrections cannot extend the HIGH state. An applied ack confirms the GPIO
software latch write, not independently measured physical voltage or load action.
Status is retained and refreshed every second with verified software A/B states.</p>
<h2 id="tasks-memory-and-timing">Tasks, memory and timing</h2>
<table>
<thead>
<tr>
<th>Task</th>
<th style="text-align:right">Priority</th>
<th style="text-align:right">Stack bytes</th>
<th>Behavior</th>
</tr>
</thead>
<tbody>
<tr>
<td>vAnalogAcquisitionTask</td>
<td style="text-align:right">5</td>
<td style="text-align:right">4096</td>
<td>acquire six native channels every 100ms</td>
</tr>
<tr>
<td>vMqttPublishTask</td>
<td style="text-align:right">4</td>
<td style="text-align:right">6144</td>
<td>latest sample every 100ms; control watchdog</td>
</tr>
<tr>
<td>MQTT library task</td>
<td style="text-align:right">library default</td>
<td style="text-align:right">6144</td>
<td>transport/event callbacks</td>
</tr>
<tr>
<td>Wi-Fi reconnect worker</td>
<td style="text-align:right">3</td>
<td style="text-align:right">3072</td>
<td>reconnect with 1s..30s bounded backoff</td>
</tr>
<tr>
<td>MQTT reconnect worker</td>
<td style="text-align:right">3</td>
<td style="text-align:right">3072</td>
<td>reconnect with 1s..30s bounded backoff</td>
</tr>
</tbody>
</table>
<p>Acquisition and publication use <code>vTaskDelayUntil()</code>. The statically allocated
four-sample queue drops its oldest sample when full and counts losses. The
publisher drains to the newest sample and counts skipped samples. While offline
samples are discarded and counted, rather than buffered indefinitely. A repeated
sample keeps its original sequence and acquisition timestamps and sets <code>stale</code>.
The MQTT library owns copied payloads in its bounded 16KiB outbox; expired or
unacknowledged messages can be lost. No local flash telemetry log is provided.
Maximum outbox residence is configured to 5s. Resources log free heap and the
publisher stack high-water mark every second; these are diagnostic observations,
not a completed long-duration hardware stability test.</p>
<p>Static buffers hold a 2048-byte telemetry JSON payload, a 512-byte fragmented
command, an eight-command queue and a 64-command deduplication cache. The
command parser allocates through cJSON only on incoming commands; the periodic
ADC loop allocates nothing. ESP-MQTT may allocate bounded outbox objects during
enqueue. All SDK and third-party allocation is a documented coding-standard
deviation. This project follows defensive C principles; it has not undergone a
formal MISRA/CERT conformance analysis.</p>
<h2 id="network-and-command-protocol">Network and command protocol</h2>
<p>All topics are <code>navsphere/&lt;device_id&gt;/&lt;suffix&gt;</code>:</p>
<p>Set <code>CONFIG_NAV_MQTT_TOPIC_PREFIX</code> in menuconfig to change <code>navsphere</code> (1..64
letters, digits, underscores or hyphens). Match backend/simulator
<code>MQTT_TOPIC_PREFIX</code> and the broker ACL when changing it. The default suffixes
define the versioned protocol below. If lowering the firmware's maximum command
TTL, lower the backend command timeout to the same value or less.</p>
<table>
<thead>
<tr>
<th>Suffix</th>
<th>Device behavior</th>
<th>QoS / retained</th>
</tr>
</thead>
<tbody>
<tr>
<td>telemetry</td>
<td>publishes schema v1</td>
<td>1 / no</td>
</tr>
<tr>
<td>command</td>
<td>subscribes strict A/B requests</td>
<td>1 / rejected if retained</td>
</tr>
<tr>
<td>ack</td>
<td>accepted, then applied or rejected</td>
<td>1 / no</td>
</tr>
<tr>
<td>status</td>
<td>online, source, boot_id, A/B states; offline LWT</td>
<td>1 / yes</td>
</tr>
</tbody>
</table>
<p>Telemetry fields match the backend contract: schema_version, device_id, boot_id,
sequence, nullable timestamp_ms, time_valid, uptime_ms, six millivolt channels,
six raw counts, valid_mask, mqtt_connected, dropped_samples, source=hardware,
stale. SNTP synchronizes epoch time; before a plausible epoch is available the
timestamp is null and commands are rejected. <code>boot_id</code> changes on every boot,
so restarting sequence zero does not collide with earlier measurements.
Sequence is uint32; reboot before wrap (about 13.6 years at 10Hz).</p>
<p>A command must contain exactly these five keys, without duplicate fields:</p>
<pre><code class="language-json">{&quot;command_id&quot;:&quot;12345678-abcd-1234-abcd-123456789abc&quot;,&quot;key&quot;:&quot;A&quot;,&quot;value&quot;:1,&quot;issued_at_ms&quot;:1790000000000,&quot;expires_at_ms&quot;:1790000010000}
</code></pre>
<p>Command IDs must have UUID syntax. Keys A/B and integer values 0/1 only. Maximum
delivery TTL is 30s; future issue times tolerate at most 2s of clock skew.
Malformed/truncated/oversized/embedded-NUL JSON is rejected. Full validation
precedes GPIO updates. The eight-command queue bounds callback work. A repeated
command is rejected without execution, including after state reset. Cache
entries stay until at least 60s after expiry; a full cache refuses new commands
instead of evicting a live replay guard. Invalid messages without a valid ID
cannot be correlated and produce no ack. Broker authentication and device-scoped
ACLs authorize senders; there is no application-layer command signature.</p>
<pre><code class="language-json">{&quot;command_id&quot;:&quot;12345678-abcd-1234-abcd-123456789abc&quot;,&quot;key&quot;:&quot;A&quot;,&quot;value&quot;:1,&quot;status&quot;:&quot;applied&quot;,&quot;reason&quot;:&quot;gpio_latch_applied&quot;,&quot;boot_id&quot;:&quot;device-boot-uuid&quot;}
</code></pre>
<h2 id="build-provision-and-flash">Build, provision and flash</h2>
<p>From repository root on this machine:</p>
<pre><code class="language-powershell">powershell -NoProfile -ExecutionPolicy Bypass -File firmware/tools/build.ps1 -ProjectDirectory .
gcc -std=c11 -Wall -Wextra -Werror -Ifirmware/main firmware/main/command_rules.c firmware/test/test_command_rules.c -o firmware/test/command_rules_test.exe
firmware/test/command_rules_test.exe
powershell -NoProfile -ExecutionPolicy Bypass -File firmware/tools/test_host.ps1
</code></pre>
<p>The full platform root is also an ESP-IDF entry point using this same
<code>firmware/main</code> component. When the repository root is open in VS Code, its
ESP-IDF build button and default task use root <code>sdkconfig</code> and <code>build/</code>.
Run <code>firmware/tools/build.ps1 -ProjectDirectory .</code> from the repository root to
build that configuration. Omit -ProjectDirectory for the standalone firmware build, which uses
<code>firmware/sdkconfig</code> and <code>firmware/build/</code>; edit the matching configuration.
Both load the same firmware defaults and use the same partition CSV.</p>
<p>The build helper sets environment variables only in its own process and uses
the existing IDF 6.0.2 tool installation. <code>-ExecutionPolicy Bypass</code> is scoped
to that process and does not change machine policy. On another installation,
activate the matching IDF terminal and run <code>idf.py set-target esp32</code>, <code>idf.py menuconfig</code>, <code>idf.py build</code> directly. The board is ESP32-WROOM, not S3.</p>
<p>Provision environment values in a private terminal (never commit them):
NAV_WIFI_SSID, NAV_WIFI_PASSWORD, NAV_MQTT_URI (mqtt://192.168.9.59:1883 or a
configured mqtts endpoint), NAV_MQTT_USERNAME, NAV_MQTT_PASSWORD, NAV_DEVICE_ID.
Run <code>python firmware/tools/provision_nvs.py</code> using ESP-IDF Python. It writes
ignored <code>.local/nvs.bin</code> using a temporary CSV, then removes the CSV. The
binary itself contains secrets and must remain private. NVS is not encrypted
in the development build. Use flash/NVS encryption and secure boot for deployed
devices; do not enable irreversible eFuse operations without a reviewed process.</p>
<p>The checked partition table reserves nvs at 0x9000, length 0x6000. Back up any
existing device NVS before replacing it. Once wiring and serial port are verified,
from an IDF terminal in firmware run <code>idf.py -p COMx flash</code>, then
<code>python -m esptool --chip esp32 --port COMx write-flash 0x9000 .local/nvs.bin</code>,
then <code>idf.py -p COMx monitor</code>. These are explicit device-writing operations.
For the current COM3 flash and CAN/BMS verification record, see
<code>docs/development/BE_CLIENT_IMPLEMENTATION.md</code> from the project root.</p>
<p>Set <code>CONFIG_NAV_REQUIRE_TLS=y</code> for protected deployments. TLS uses ESP-IDF's
trusted root bundle and hostname validation; the broker certificate must chain
to an included root (a private CA requires adding that CA to the bundle in
menuconfig). Plaintext MQTT is for trusted local development only. Empty or
missing MQTT usernames/passwords fail closed. Missing NVS leaves acquisition
running and physical controls LOW without network startup.</p>
<h2 id="verification-and-remaining-hardware-checks">Verification and remaining hardware checks</h2>
<p>Host unit tests cover command ID/value/key/time/TTL/retained restrictions,
strict JSON parsing (duplicate keys, booleans and fractional values), duplicate
execution protection, disconnect safety, watchdog expiry and queue saturation.
They compile the actual command-handler source with small host FreeRTOS queue
stubs; GPIO electrical behavior remains a board test.
Build checks validate native ADC1 mode when reported in the project testing
report. Real hardware checks remain: ADC linearity and calibration against a meter,
10Hz timing distribution, power/reset behavior, Wi-Fi outage recovery, actual
output voltage, heap/stack drift and a 24h soak. A compiled binary alone does
not establish these hardware properties.</p>
<h2 id="primary-references">Primary references</h2>
<ul>
<li><a href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/peripherals/adc/">ESP32 ADC overview</a></li>
<li><a href="https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/adc_oneshot.html">ESP32 ADC oneshot driver</a></li>
<li><a href="https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/adc_calibration.html">ESP32 ADC calibration</a></li>
<li><a href="https://docs.espressif.com/projects/esp-idf/en/v5.4/esp32/api-reference/protocols/mqtt.html">ESP-MQTT configuration and nonblocking enqueue</a></li>
</ul>
<p>All cited APIs were also checked against the installed IDF 6.0.2 headers.</p>
<h2 id="can-and-shared-software-version-extensions">CAN and shared software version extensions</h2>
<p>Classic CAN is 500 kbit/s on GPIO25 TX/GPIO26 RX. It starts listen-only; diagnostic
jobs or explicit periodic ON temporarily own normal mode, mutually exclusively.
Accept-all standard/extended DATA/RTR receive uses separate bounded MQTT/serial
queues. UART 115200 prints CAN frames when capacity allows; CAN_STATUS exposes
counters even with no frames. Mode switches and busy queues can lose frames.</p>
<p>The can_tx_rules/can_tx modules define 0x014 (00 60 00, 100 ms) and
0x548 (00 00 00 00 00 00 00 08, 10 ms), a priority-5 4096-byte task and
eight-command queue. Default OFF; stop on MQTT disconnect or three consecutive
failures; skip missed slots. v1.1.8 retries arbitration-only loss within
5 ms/16 attempts. Exact payloads have no changing counter/checksum. State is
confirmed in CAN stats; GPIO and BMS request protocols are retained. Read the
root docs/firmware/CAN_TX_GUIDE.md for full behavior, VCC/VIO wiring and tests.</p>
<p>version.json generates SW_VERSION, SW_BUILD_ID and SW_BUILD_UTC and matching
GUI constants. The UI compares its own build with actual device reports.
Root builds use build/ and sdkconfig; standalone builds use firmware/build/
and independent firmware/sdkconfig. Do not mix them. An already provisioned
board requires the one-time OTA migration below. Future updates use /ota:</p>
<pre><code class="language-powershell">powershell -NoProfile -ExecutionPolicy Bypass -File scripts/migrate_ota.ps1 -Port COMx
</code></pre>
<p>Detect the actual port, close monitors, verify written hash and startup identity,
then release the port. Preserve NVS; do not erase or reprovision for routine updates.
New-board provisioning is separate. The OTA workflow and one-time partition migration are documented in the <a href="/guide?chapter=ota">OTA guide</a>.</p>
<h2 id="wi-fi-ota-update">Wi-Fi OTA update</h2>
<p>Open <strong>Manage → OTA-TMU</strong> (<code>/ota</code>) to upload an application BIN/Intel HEX,
review its target version and update the ESP32 through the existing MQTT connection.
The page reports the actual running chip version and image SHA-256; success requires
a new confirmed boot with the uploaded fingerprint. See the <a href="/guide?chapter=ota">OTA guide</a>
for accepted files, permissions, recovery and the required initial USB migration.</p>
<p>The packaged firmware now uses two OTA slots. Earlier factory-only flashing
commands in this guide are historical: use <code>scripts/migrate_ota.ps1</code> for the first
installation. Future application updates use the OTA page. Never erase NVS.</p>
`},{slug:"backend",group:"Build",title:"Backend development",html:`<h1 id="backend">Backend</h1>
<p>Updated 2 December 2026 for <strong>v1.1.25 / 790080df836e</strong>. Control B uses GPIO4. The ESP32 confirmed the firmware after USB flashing and resumed sending live telemetry. See <code>docs/RELEASE_STATUS.md</code> for verification details.</p>
<p>Python3.13 was used for the executed tests. From this directory:</p>
<pre><code class="language-powershell">python -m venv .venv
.venv/Scripts/python.exe -m pip install -r requirements.lock
Copy-Item .env.example .env
# Configure the existing MySQL/MariaDB account and authenticated MQTT broker in .env.
.venv/Scripts/python.exe -m alembic upgrade head
.venv/Scripts/python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1
</code></pre>
<p>Open <code>/docs</code>, <code>/redoc</code>, or <code>/openapi.json</code> on that server. <a href="/guide?chapter=contract">API_CONTRACT.md</a> describes REST, MQTT, WebSocket, CSRF, exact JSON shapes and six-channel mapping.</p>
<p>Use one Uvicorn worker: MQTT ingestion, rate limiting, latest received values and WebSocket fanout are process local. Multiple workers require a shared event bus and rate limiter. SQLAlchemy sessions are short lived and each database operation runs independently; no database writes occur in the Paho network callback. Telemetry ingestion uses a bounded2048-message RAM queue by default. While a database write fails, the head sample retries for up to10seconds and later samples remain queued. After the deadline that sample is dropped and counted. Queue overflow drops arriving messages and counts them. No disk spool is implemented; restart loses buffered samples. Database constraints deduplicate QoS1 repeats. The worker continues processing after errors and later messages can persist after recovery.</p>
<p>The MySQL connection must succeed on startup and migrations must have been applied. Startup fails clearly if those prerequisites are missing. <code>/health/ready</code> distinguishes dependency readiness. Telemetry counters cover this backend run. Device freshness is computed from server receipt time and explicit status messages; dashboard acquisition freshness additionally uses the original sample timestamp/uptime and stale flag. <code>persisted_at</code> records the time immediately before insert work begins; a persisted event is emitted only after commit succeeds. A receipt-to-<code>persisted_at</code> measurement therefore measures time to the insertion stage, not full commit latency.</p>
<p>Tests are isolated in temporary SQLite databases with MQTT disabled. They do not claim real MySQL/MQTT verification; the root integration script covers those live services separately.</p>
<pre><code class="language-powershell">.venv/Scripts/python.exe -m pytest -q
.venv/Scripts/python.exe -m ruff check app tests migrations
</code></pre>
<p>The tested dependency set is pinned in <code>requirements.lock</code>; <code>requirements.txt</code> expresses compatible version ranges for intentional upgrades. Lock regeneration should occur in a clean environment and exclude documentation generation dependencies. The current upstream Starlette TestClient emits one deprecation warning about future <code>httpx2</code>; the executed tests still pass.</p>
<p>Sessions are random tokens whose hashes are stored in the database, with HttpOnly/SameSite cookies and per-session CSRF tokens. Passwords use salted scrypt. Production configuration prohibits default credentials, insecure cookies, plaintext MQTT, SQLite, or HTTP frontend origins. Production startup also checks every active stored account for the default password, in bounded batches; changing the seed environment variable does not replace existing passwords. Change those passwords or disable those accounts before promoting a development database. Put HTTPS in front of backend/frontend and configure origins to the exact browser origins. The application trusts authenticated per-device MQTT ACLs; it does not implement cryptographic signing of individual payloads. Protect the broker network and credentials. Login, password changes, command submissions, acknowledgements and timeouts are audited.</p>
<p>Dockerfile migrates and starts one worker. It does not start another database. Supply deployment environment variables and configure MySQL/MQTT endpoints from the host or Compose network. The production TLS settings require certificates and a trusted HTTPS reverse proxy.</p>
<h2 id="can-and-bms-backend">CAN and BMS backend</h2>
<p>Migration head is 0004: 0003 adds CAN history/latest/legacy DBC, and 0004 adds
BMS job/exchange history. CAN uses a separate bounded worker and shared project
DBC folder. See API_CONTRACT.md for CAN/BMS routes and validation.</p>
<p>GET/POST <code>/api/v1/can/tx</code> exposes fixed periodic transmission. POST requires
changed-password admin and CSRF, publishes a boot-bound four-second request to
<code>navsphere/&lt;device_id&gt;/can/tx/request</code>, and waits up to five seconds for matching
device state. Apply the updated MQTT ACL. Toggle submissions are audited as
<code>can_tx_toggle</code>; no new table/migration or durable per-frame TX log is added.
Do not run the simulator under the physical device ID during hardware tests.</p>
<h2 id="wi-fi-ota-update">Wi-Fi OTA update</h2>
<p>Open <strong>Manage → OTA-TMU</strong> (<code>/ota</code>) to upload an application BIN/Intel HEX,
review its target version and update the ESP32 through the existing MQTT connection.
The page reports the actual running chip version and image SHA-256; success requires
a new confirmed boot with the uploaded fingerprint. See the <a href="/guide?chapter=ota">OTA guide</a>
for accepted files, permissions, recovery and the required initial USB migration.</p>
<p>The packaged firmware now uses two OTA slots. Earlier factory-only flashing
commands in this guide are historical: use <code>scripts/migrate_ota.ps1</code> for the first
installation. Future application updates use the OTA page. Never erase NVS.</p>
`},{slug:"frontend",group:"Build",title:"Dashboard development",html:`<h1 id="navsphere-dashboard">NavSphere dashboard</h1>
<p>The signed-in dashboard includes BMS programming at <code>/ota-bms</code>, per-user history at <code>/activity</code> and the searchable engineering manual at <code>/guide</code>. The guide renders the repository documentation at build time. Use the repository root as the frontend Docker build context (<code>docker compose build frontend</code>). See the <a href="/guide?chapter=operations">dashboard guide</a> for operation.</p>
<p>React + TypeScript + Vite dashboard for the local ESP32 telemetry platform. The current hardware contract has <strong>six ADC1 inputs</strong>: GPIO32, GPIO33, GPIO34, GPIO35, GPIO36, and GPIO39. Output A is GPIO2 and output B is GPIO4. GPIO25 TX and GPIO26 RX are reserved for CAN.</p>
<h2 id="run">Run</h2>
<p>Use Node.js 22.12+ (the repository setup script can provide portable Node). From this directory:</p>
<pre><code class="language-powershell">npm ci
npm run dev
</code></pre>
<p>Open <code>http://127.0.0.1:5173</code>. Vite proxies <code>/api</code>, <code>/ws</code>, <code>/docs</code>, <code>/redoc</code>, and <code>/openapi.json</code> to <code>http://127.0.0.1:8000</code>. Set <code>BACKEND_URL</code> to use a different development backend. Use the root startup scripts for the integrated workflow.</p>
<p>For LAN preview, explicitly bind the Vite development server with <code>npm run dev -- --host 0.0.0.0</code> and configure the backend allowed origins. Production should serve <code>dist/</code> through a reverse proxy with TLS. The included Dockerfile and nginx configuration serve the SPA and forward API and WebSocket requests to <code>backend:8000</code>.</p>
<pre><code class="language-powershell">npm test
npm run build
</code></pre>
<p>The generated <code>dist/</code> is a static production build. <code>npm run preview</code> previews that build; it is not the production API proxy.</p>
<h2 id="behavior">Behavior</h2>
<ul>
<li>Cookie-authenticated login with backend role checks. Passwords and session tokens are not written to browser storage; the CSRF token stays in memory. The only stored preference is the display theme.</li>
<li>The backend development account requires a password change before commands. No development password is embedded in frontend source.</li>
<li>The overview has six separately mapped channel cards, measured ingestion frequency, backend/MQTT/database health, and independent received/persisted measurements.</li>
<li><code>/analytics/analog-1</code> through <code>/analytics/analog-6</code> support live and historical charts. Historical requests are bounded to 600 points, with whole-range statistics from the backend. Range handles provide zoom and pan. Custom ranges use browser-local time; CSV includes UTC and local timestamps.</li>
<li>Live browser memory holds at most 600 samples and 50 command records. No telemetry polling is used; WebSocket reconnection uses capped exponential backoff. Dependency status is refreshed every ten seconds; active commands have bounded status polling until a backend terminal result arrives.</li>
<li>Invalid channels are gaps and unavailable values. Simulator data is explicitly labelled on the overview, analytics, and controls pages.</li>
<li>Commands remain pending/accepted until the backend records an applied acknowledgement. The controls use backend-confirmed state and show unknown while disconnected.</li>
<li>Dark and light themes, keyboard focus outlines, reduced-motion behavior, and responsive navigation are included. Inter font files are served locally from the build.</li>
</ul>
<h2 id="configuration">Configuration</h2>
<p>Copy <code>.env.example</code> to <code>.env.local</code> only when the defaults need changing. <code>VITE_*</code> values are public build-time values: never put secrets there. Keep <code>VITE_API_URL</code> blank for a same-origin reverse proxy. Set <code>VITE_WS_URL</code> only if the WebSocket needs a separate host, including the full <code>/ws/v1/telemetry</code> path. Rebuild after changing public build-time settings.</p>
<h2 id="implementation-references">Implementation references</h2>
<ul>
<li><a href="https://react.dev/reference/react/useEffect">React effect cleanup</a></li>
<li><a href="https://vite.dev/config/">Vite configuration and development server</a></li>
<li><a href="https://recharts.github.io/en-US/api/ResponsiveContainer/">Recharts responsive containers</a></li>
<li><a href="https://recharts.github.io/en-US/api/Brush/">Recharts range brush</a></li>
</ul>
<p>See <code>backend/API_CONTRACT.md</code> for exact request and event schemas. Frontend tests cover authentication failures, password confirmation, six-channel mapping, received/persisted separation, invalid and disconnected states, command authorization/rejection/pending behavior, history queries, custom-range validation, CSRF, and bounded live transport. Test results are recorded by the root implementation report after execution.</p>
<h2 id="verification-and-manual-qa">Verification and manual QA</h2>
<p>The frontend production build and 15 automated tests passed during implementation. <code>npm audit</code> reported zero known dependency vulnerabilities for the installed lockfile. These checks cover source/type correctness and component behavior; browser visual and responsive verification was not completed in this environment.</p>
<p>Before production use, verify the overview and all six analytics pages at desktop, tablet, and phone widths; keyboard navigation, theme contrast, graph brush zoom/pan, and CSV download; session expiration and logout; and the simulator-to-dashboard telemetry and command acknowledgement paths. Repeat the output check with the real ESP32 and LEDs before connecting loads.</p>
<h2 id="can-and-bms-pages">CAN and BMS pages</h2>
<p>Open <strong>Analytics → Battery analytics</strong> (<code>/analytics/battery</code>) to explore charge and health estimates, temperature, power limits and cell voltage. <strong>Demo recording</strong> opens a stored seven-day synthetic duty cycle with 2,017 five-minute samples and a 96-cell snapshot. No gateway connection is needed for this recording.</p>
<p><strong>Recorded CAN</strong> opens the latest saved capture for the selected device and bus profile. Change the window, choose another available profile, or use <strong>Refresh recording</strong> after receiving new frames. Select a series in the legend to toggle it, use the arrow keys on a chart to inspect timestamps, or open <strong>Cells</strong> to inspect indexed voltages. The signal guide lists the DBC signals behind the displayed values.</p>
<p>Capacity SOH and resistance SOH are separate estimates. The power view uses the charge and discharge capability reported by the BMS, with amperes and kilowatts on separate plots. A conditional 15-minute SOC projection is available for continuous, consistent recent history. Its horizon starts at the end of the selected capture.</p>
<p><code>/can</code> adds latest/history per ID, DBC signals, current-run/all-saved views,
search by ID/name/signal/DBC/raw bytes, and expandable CAN statistics. Search
applies before pagination while live updates continue; statistics cover the bus.
Multiple definitions are read from project <code>can_dbc/</code> with explicit conflicts.</p>
<p>Periodic CAN transmission polls confirmed state every second and controls the
two fixed frames together. ON requires admin, changed password, synchronized
clock, fresh state and idle diagnostics. Known stale state still permits a
best-effort OFF, but acknowledgement is required. See
<a href="/guide?chapter=periodic">CAN TX guide</a>. GUI and device versions are
independent; updating the GUI does not flash firmware.</p>
<p><code>/bms</code> provides 55 CDD services, 44 BAT workflows, five Quick reads, previews,
guarded changes and saved responses from HVBEOSK/be_repo. Successful diagnostic
responses through ESP32 remain unverified. Turn periodic TX OFF before BMS work.</p>
<h2 id="wi-fi-ota-update">Wi-Fi OTA update</h2>
<p>Open <strong>Manage → OTA-TMU</strong> (<code>/ota</code>) to upload an application BIN/Intel HEX,
review its target version and update the ESP32 through the existing MQTT connection.
The page reports the actual running chip version and image SHA-256; success requires
a new confirmed boot with the uploaded fingerprint. See the <a href="/guide?chapter=ota">OTA guide</a>
for accepted files, permissions, recovery and the required initial USB migration.</p>
<p>The packaged firmware now uses two OTA slots. Earlier factory-only flashing
commands in this guide are historical: use <code>scripts/migrate_ota.ps1</code> for the first
installation. Future application updates use the OTA page. Never erase NVS.</p>
`},{slug:"database",group:"Build",title:"Database and migrations",html:`<h1 id="database-operations">Database operations</h1>
<p>Use the existing MySQL/MariaDB server. <code>phpMyAdmin</code> administers the server; Python connects on the actual MySQLTCP port3306. Create a dedicated <code>navsphere</code> database and application account with permissions limited to that database. Keep passwords in ignored <code>backend/.env</code>, never SQL source.</p>
<p>Canonical migration: from <code>backend/</code>, run <code>.venv/Scripts/python.exe -m alembic upgrade head</code>. Revision0001 freezes the initial schema. Revision0002 implements the user's revised requirement of six onboard channels, removing channels7–10. These first two revisions leave only <code>analog_1</code> through <code>analog_6</code>; new installations must continue through CAN/BMS revision0004, described below. Removing these columns cannot recover prior values on downgrade; migration0002 documents the structural rollback behavior. No preexisting project telemetry existed when the development database was migrated.</p>
<p><code>schema.sql</code> is a generated current schema reference, with six channels and all application tables. Prefer Alembic for deployment so revision tracking remains correct. The admin seed is created by backend startup with a scrypt password hash and a required first password change; no plaintext seed password is stored in SQL.</p>
<p><code>telemetry_readings</code> has unsigned serial ID/sequence/epoch/values, millisecond receive and persistence timestamps, JSON raw readings/status, validity mask, and reboot-safe <code>(device_id,boot_id,sequence_number)</code> uniqueness. Device+epoch, device+observed time and device+receive indexes support latest/history; a receive index supports retention. Device timestamp is nullable for unsynchronized readings, with <code>observed_ms</code> selecting device epoch or server receipt for bounded historical queries. Per-channel statistics exclude invalid mask bits. History aggregation runs in SQL; the API does not load a day of raw measurements into memory.</p>
<p>At10Hz, one device creates864000 records/day regardless of six channel count. Measure actual row/index bytes and query latency on the deployment hardware before choosing retention. Start with30days only if storage measurements support it. Compression, partitioning and an archive tier are future deployment-specific work; they are not claimed as implemented.</p>
<p>Retention is explicit and dry-run by default:</p>
<pre><code class="language-powershell"># from backend/
.venv/Scripts/python.exe -m app.maintenance --days 30
.venv/Scripts/python.exe -m app.maintenance --days 30 --execute
</code></pre>
<p>Deletion commits in batches of10000. Schedule it using Windows Task Scheduler only after backup and retention approval. This command retains user, command and audit records; establish separate organizational retention for those tables.</p>
<p>Back up with the installed <code>mysqldump</code>/<code>mariadb-dump</code> using <code>--single-transaction --routines --triggers --databases navsphere</code>. Use a restricted backup account and a protected client option file rather than passwords in shell arguments. Protect backups, copy them off this laptop, record retention, and regularly restore into a separate verification database. Never validate restore by replacing the live database. Do not run a second MySQL instance over the existing XAMPP data directory.</p>
<h2 id="current-storage-and-migration-head">Current storage and migration head</h2>
<p>As of 19 November 2026 the head is 0004, not 0002. Revision 0003 adds
can_frames (received history), can_latest (latest by device/ID/STD-EXT/DATA-RTR)
and can_dbc (legacy fallback). Revision 0004 adds bms_jobs and bms_exchanges.
Current DBC files live in can_dbc/ on disk, not in the legacy table. The refreshed
schema.sql is a MySQL reference from current models; use Alembic for deployment.</p>
<p>This laptop uses navsphere on 127.0.0.1:3306, backed by
C:/xampp/mysql/data/navsphere. Credentials stay in backend/.env. Use SQL backups,
not copies of running database files. Received CAN history has no automatic
purge; analog maintenance does not delete CAN/BMS rows. Security bytes in saved
diagnostic traces are redacted. No retention schedule is installed.</p>
<p>Periodic TX adds no table or migration. audit_events records can_tx_toggle;
device counters reset on reboot and backend status is in memory. There is no
durable per-transmitted-frame log or guaranteed RX self-echo. Independent PCAN
capture establishes wire delivery. Check advancing can_latest frame_count and
payload timestamps, can_frames IDs and statistics.server.persisted for incoming
CAN storage; telemetry_readings and health.persisted cover ADC storage.</p>
`},{slug:"dbc",group:"Build",title:"CAN signal definitions",html:`<h1 id="place-your-can-databases-here">Place your CAN databases here</h1>
<p>Copy all your <code>.dbc</code> files directly into this folder (no restart needed).
The CAN dashboard reloads additions, edits and removals within about 2–3 seconds.
All devices use this shared project library. Files are not sent to an external service.</p>
<p>The page lists loaded files and parse errors. Distinct CAN IDs are decoded using
their matching file. If multiple files define the same ID and standard/extended
format, that ID is marked <strong>DBC conflict</strong> instead of guessing. Move the unused
definition out of this folder to resolve it. Other IDs continue decoding.</p>
<p>Limits: 128 files, 2 MiB per file, 32 MiB total, classic CAN only. UTF-8 and
Windows-1252 text are supported. Subfolders and linked files are not loaded.</p>
<p>The admin dashboard can also save multiple uploaded files here. Uploading the
same filename replaces that file; raw frame history is never changed.
DBC files are ignored by Git to avoid publishing proprietary bus definitions.
If the folder is empty, a previously uploaded database-backed DBC remains a
compatibility fallback until files are placed here.</p>
<p>The library decodes received frames. Adding a DBC does not change fixed periodic
TX payloads or firmware. Search/statistics remain on /can; see the root
docs/firmware/CAN_TX_GUIDE.md for the separate transmission feature.</p>
`},{slug:"images",group:"Build",title:"BMS image storage",html:`<p>Optional BMS firmware images</p>
<p>Place replacement Intel HEX (.hex) files here. On the BMS diagnostics page,
select a programming script and enter the filename in the replacement-image field.
Leave it blank to use the image named by the reference script.</p>
<p>Images are local only and excluded from Git. The server validates record checksums,
overlaps and 8-byte alignment and shows a SHA-256 fingerprint before confirmation.
Only use images intended for the connected BMS and selected application/calibration.
The reference project is never modified.</p>
<p>Status, 19 November 2026: successful ESP32 diagnostic responses remain unverified.
Turn periodic CAN TX OFF before BMS work. Active reference: HVBEOSK/be_repo,
55 CDD services and 44 BAT workflows. No BMS erase/program/reset validation was
performed for the periodic TX feature.</p>
`},{slug:"api",group:"Reference",title:"REST, MQTT and WebSocket",html:`<h1 id="navsphere-api-reference">NavSphere API reference</h1>
<p>The live <a href="/openapi.json">OpenAPI schema</a> describes the installed API. Device operations use the selected gateway. BMS update and activity-history endpoints are documented below and in the <a href="/guide?chapter=contract">backend contract</a>.</p>
<p>All URLs are relative to the configured backend. Production uses HTTPS. The final hardware requirement is <strong>six</strong> channels, GPIO32, GPIO33, GPIO34, GPIO35, GPIO36, GPIO39 in that order. No external acquisition hardware is used.</p>
<h2 id="authentication">Authentication</h2>
<ul>
<li><code>POST /api/v1/auth/login</code> JSON <code>{ &quot;username&quot;: &quot;admin&quot;, &quot;password&quot;: &quot;admin&quot; }</code> creates the development session. These credentials only seed a missing account in development. The password is hashed with scrypt.</li>
<li>Login, <code>GET /api/v1/auth/me</code>, and <code>POST /api/v1/auth/password</code> return <code>{ &quot;user&quot;: { &quot;username&quot;: &quot;admin&quot;, &quot;role&quot;: &quot;admin&quot;, &quot;must_change_password&quot;: true }, &quot;csrf_token&quot;: &quot;...&quot; }</code>.</li>
<li>Send the HttpOnly <code>navsphere_session</code> cookie (<code>credentials: &quot;include&quot;</code> in fetch) and header <code>X-CSRF-Token</code> for every mutation after login.</li>
<li><code>POST /api/v1/auth/password</code>: <code>{ &quot;current_password&quot;: &quot;admin&quot;, &quot;new_password&quot;: &quot;a new password of at least 12 characters&quot; }</code>. Password changes revoke other sessions. Commands are forbidden until the first password change.</li>
<li><code>POST /api/v1/auth/logout</code> revokes the session; no JSON body needed. Sessions expire after the configured TTL. At most ten sessions per account are retained.</li>
<li>Login is limited to ten attempts per client IP per minute in the single backend process. Do not trust arbitrary proxy headers; terminate the service behind a correctly configured trusted reverse proxy in production.</li>
</ul>
<p>Swagger <code>/docs</code> includes a header input for CSRF on each authenticated mutation. Execute login, copy the returned token, and enter it on password/logout/commands. The browser sends the session cookie automatically. <code>/redoc</code> and <code>/openapi.json</code> describe REST schemas; the MQTT schema is also available as <code>MqttTelemetry</code> in OpenAPI components.</p>
<h2 id="telemetry-and-device-apis">Telemetry and device APIs</h2>
<ul>
<li><code>GET /api/v1/devices</code> returns <code>{ &quot;devices&quot;: [{ &quot;device_id&quot;, &quot;online&quot;, &quot;last_seen&quot;, &quot;source&quot;, &quot;boot_id&quot;, &quot;controls&quot;: { &quot;A&quot;: null, &quot;B&quot;: null }, &quot;mapping&quot;: [{ &quot;channel&quot;: &quot;analog_1&quot;, &quot;label&quot;: &quot;Analog 1&quot;, &quot;physical&quot;: &quot;GPIO32 / ADC1&quot; }] }] }</code>. The mapping contains six entries. <code>controls</code> are nullable until a verified state is known; stale/offline devices show null controls.</li>
<li><code>GET /api/v1/devices/{device_id}/status</code> returns one device object. <code>online</code> requires recent telemetry and no explicit offline announcement.</li>
<li><code>GET /api/v1/telemetry/latest?device_id=ESP32_001</code> returns <code>{ &quot;received&quot;: reading|null, &quot;persisted&quot;: reading|null }</code>. Reading contains all MQTT fields below plus <code>id</code>, <code>received_at</code> and <code>persisted_at</code>. A received event has no database ID or persistence time. Persisted values are loaded from the database, including after a server restart.</li>
<li><code>GET /api/v1/telemetry/history?device_id=ESP32_001&amp;start_ms=...&amp;end_ms=...&amp;limit=600</code> returns <code>{ &quot;points&quot;: [{ &quot;timestamp_ms&quot;: 1790000000000, &quot;channels&quot;: { &quot;analog_1&quot;: 1200 } }], &quot;statistics&quot;: { &quot;analog_1&quot;: { &quot;min&quot;: 1100, &quot;max&quot;: 1300, &quot;avg&quot;: 1200, &quot;count&quot;: 20 } }, &quot;count&quot;: 20, &quot;aggregated&quot;: false, &quot;time_basis&quot;: &quot;device_epoch_or_server_receive&quot; }</code>. Each ordinary history point has all six channels. Invalid channel values are null and excluded from statistics. An unsynchronized sample uses server receive time on the history axis.</li>
<li><code>GET /api/v1/telemetry/channels/{channel_id}</code> has the same parameters/shape, restricted to one channel. IDs accept <code>1</code> through <code>6</code>, <code>analog-1</code> through <code>analog-6</code>, or <code>analog_1</code> through <code>analog_6</code>.</li>
<li>History defaults to five minutes. The query window is at most 31 days and <code>limit</code> is 2Ã¢â‚¬â€œ2000. Larger result sets are averaged in SQL time buckets; min/max/average statistics still cover all valid rows in the requested range. CSV exports made by the dashboard contain the returned points and may therefore be aggregated.</li>
<li><code>GET /api/v1/health</code> returns <code>status</code>, <code>mqtt_connected</code>, <code>database_connected</code>, <code>database_engine</code>, and <code>metrics</code>: <code>received</code>, <code>persisted</code>, <code>invalid</code>, <code>duplicates</code>, <code>dropped</code>, <code>database_errors</code>, <code>frequency_hz</code>, <code>queue_depth</code>, <code>websocket_dropped</code>, <code>last_received_at</code>, <code>last_persisted_at</code>. Counters cover the current backend process lifetime; frequency uses recent valid arrivals.</li>
<li><code>GET /api/v1/health/ready</code> performs a database check and returns HTTP 200 only if both the database and MQTT connection are ready; otherwise HTTP 503.</li>
</ul>
<h2 id="commands">Commands</h2>
<ul>
<li>Admin <code>POST /api/v1/commands</code>: <code>{ &quot;device_id&quot;: &quot;ESP32_001&quot;, &quot;key&quot;: &quot;A&quot;, &quot;value&quot;: 1 }</code>. Returns HTTP 202 and a command object: <code>command_id</code>, <code>device_id</code>, <code>key</code>, <code>value</code>, <code>status</code>, <code>reason</code>, <code>boot_id</code>, <code>created_at</code>, <code>expires_at</code>, <code>updated_at</code>.</li>
<li>Status is <code>pending</code>, <code>accepted</code>, <code>applied</code>, <code>rejected</code>, or <code>timed_out</code>. A successful MQTT publish remains pending. Only the matching, timely, boot-bound device acknowledgement permits applied status.</li>
<li><code>GET /api/v1/commands/{command_id}</code> returns the command object. <code>GET /api/v1/commands?device_id=ESP32_001&amp;limit=30</code> returns <code>{ &quot;commands&quot;: [...] }</code> newest first; maximum limit 100.</li>
<li>Commands require the admin role, changed initial password, CSRF token, connected broker, and fresh device. All requests/results are audited. Terminal results cannot regress on duplicate or reordered acknowledgements.</li>
<li>Command lifetime is configurable from1Ã¢â‚¬â€œ30seconds (default10), matching the supplied firmware/simulator maximum30seconds. If firmware <code>CONFIG_NAV_COMMAND_MAX_TTL_MS</code> is reduced, reduce backend <code>COMMAND_TIMEOUT_SECONDS</code> accordingly. Output safety leases are separate from command delivery lifetime.</li>
</ul>
<h2 id="mqtt-v1">MQTT v1</h2>
<p>Topics: <code>navsphere/{device_id}/telemetry</code>, <code>/command</code>, <code>/ack</code>, <code>/status</code>; prefix and allowed device IDs are configurable. Use QoS1. Command, acknowledgement and telemetry messages are not retained. Retained telemetry and acknowledgements are rejected. Broker ACLs and TLS bind each device to its own topics. Payload device IDs must match topic IDs.</p>
<pre><code class="language-json">{
  &quot;schema_version&quot;: 1,
  &quot;device_id&quot;: &quot;ESP32_001&quot;,
  &quot;boot_id&quot;: &quot;a-new-id-each-boot&quot;,
  &quot;sequence&quot;: 1,
  &quot;timestamp_ms&quot;: 1790000000000,
  &quot;time_valid&quot;: true,
  &quot;uptime_ms&quot;: 100,
  &quot;channels&quot;: {&quot;analog_1&quot;: 1200, &quot;analog_2&quot;: 1300, &quot;analog_3&quot;: 1400, &quot;analog_4&quot;: 1500, &quot;analog_5&quot;: 1600, &quot;analog_6&quot;: 1700},
  &quot;raw&quot;: [1489, 1613, 1737, 1861, 1985, 2109],
  &quot;valid_mask&quot;: 63,
  &quot;mqtt_connected&quot;: true,
  &quot;dropped_samples&quot;: 0,
  &quot;source&quot;: &quot;simulator&quot;,
  &quot;stale&quot;: false
}
</code></pre>
<p>Example values are illustrative. Values are millivolts, 0Ã¢â‚¬â€œ5000; raw fields are unsigned16. Firmware may enforce tighter physical voltage limits. Exactly six values are required. Bit0 of <code>valid_mask</code> represents channel1; all valid is63. Sequence is unsigned32. Deduplication is unique <code>(device_id, boot_id, sequence)</code>, preserving sequence reuse after reboot. If time is unsynchronized, set <code>time_valid:false</code> and <code>timestamp_ms:null</code>. Synchronized timestamps must be year2000Ã¢â‚¬â€œ2100 and at most five minutes into the future. <code>stale:true</code> preserves the original sequence and timestamp, so repeats cannot create new database measurements.</p>
<p>Commands published by the backend:</p>
<pre><code class="language-json">{&quot;command_id&quot;:&quot;550e8400-e29b-41d4-a716-446655440000&quot;,&quot;key&quot;:&quot;A&quot;,&quot;value&quot;:1,&quot;issued_at_ms&quot;:1790000000000,&quot;expires_at_ms&quot;:1790000010000}
</code></pre>
<p>Acknowledgements publish accepted then applied, or rejected:</p>
<pre><code class="language-json">{&quot;command_id&quot;:&quot;550e8400-e29b-41d4-a716-446655440000&quot;,&quot;key&quot;:&quot;A&quot;,&quot;value&quot;:1,&quot;status&quot;:&quot;applied&quot;,&quot;reason&quot;:&quot;GPIO2 set high&quot;,&quot;boot_id&quot;:&quot;a-new-id-each-boot&quot;}
</code></pre>
<p>Status example (retained): <code>{&quot;online&quot;:true,&quot;boot_id&quot;:&quot;a-new-id-each-boot&quot;,&quot;controls&quot;:{&quot;A&quot;:0,&quot;B&quot;:0}}</code>. Configure device Last Will as <code>{&quot;online&quot;:false}</code>. An online announcement alone does not refresh stale telemetry. Report control states only after the corresponding physical state has been set. Firmware A maps to GPIO2 and B to GPIO4. Both are active high with a safe level of 0 at startup and on disconnection.</p>
<h2 id="websocket">WebSocket</h2>
<p><code>/ws/v1/telemetry</code> authenticates using the same cookie and validates browser Origin. Maximum100 clients; each client has a32-event queue. Slow consumers lose oldest events, counted in metrics. Connections revalidate session revocation/expiry within15seconds.</p>
<ul>
<li><code>{ &quot;type&quot;: &quot;telemetry&quot;, &quot;stage&quot;: &quot;received&quot;, &quot;data&quot;: reading }</code></li>
<li><code>{ &quot;type&quot;: &quot;telemetry&quot;, &quot;stage&quot;: &quot;persisted&quot;, &quot;data&quot;: reading }</code></li>
<li><code>{ &quot;type&quot;: &quot;command&quot;, &quot;data&quot;: command }</code></li>
<li><code>{ &quot;type&quot;: &quot;heartbeat&quot;, &quot;health&quot;: health }</code> during idle periods.</li>
</ul>
<p>Reconnect with bounded backoff, then retrieve latest/history to fill gaps. WebSocket delivery is a live view, not a durable event log.</p>
<p>Errors use FastAPI <code>{ &quot;detail&quot;: &quot;message&quot; }</code>, or a validation error list. Typical statuses:401 unauthenticated,403 role/CSRF/password restriction,404 unknown device/channel/command,409 stale device,422 invalid input/range,429 login limit,503 dependency unavailable.</p>
<h2 id="can-dbc-and-statistics-apis-v118">CAN, DBC and statistics APIs (v1.1.8)</h2>
<p>GET routes require a session; DBC writes require admin and CSRF.</p>
<table>
<thead>
<tr>
<th>Route</th>
<th>Parameters and behavior</th>
</tr>
</thead>
<tbody>
<tr>
<td>GET /api/v1/can/latest</td>
<td>device_id; offset 0..1000000; limit 1..500 (100 default); current_boot_only (API false, GUI true); search up to 128 chars. Returns frames, has_more, dbc/library, status, current_boot_id, server_time and metrics</td>
</tr>
<tr>
<td>GET /api/v1/can/history</td>
<td>device_id; optional numeric can_id and extended; before_id cursor; limit 1..1000 (100 default). Returns frames and next_before_id</td>
</tr>
<tr>
<td>GET /api/v1/can/statistics</td>
<td>device_id; bounded process/device statistics and server ingestion metrics</td>
</tr>
<tr>
<td>POST /api/v1/can/dbc/files</td>
<td>JSON filename/content; project folder file up to 2 MiB; replacement only after valid parse</td>
</tr>
<tr>
<td>POST /api/v1/can/dbc</td>
<td>Legacy per-device DBC up to 512 KiB; fallback when project folder is empty</td>
</tr>
</tbody>
</table>
<p>Query can_id is decimal: can_id=20 selects 0x014. Search accepts hex spelling.
History is newest first. The folder library supports 128 files/32 MiB total.</p>
<h2 id="periodic-can-control">Periodic CAN control</h2>
<p>GET <code>/api/v1/can/tx?device_id=ESP32_001</code> returns profiles, supported,
clock_ready, fresh, age_seconds, boot_id, mode and nullable state. Profiles
contain numeric can_id, hex data, dlc and period_ms. State contains enabled,
command_id, reason, sent_014, sent_548, failures and skipped. Reasons are off,
on, connection_lost, transmit_failed and controller_busy_or_unavailable.
Modes include listen_only, diagnostic, periodic_tx and unavailable. Fresh
requires supported status under five seconds old and backend MQTT connected;
clock_ready requires synchronized telemetry matching the CAN boot ID.</p>
<p>POST <code>/api/v1/can/tx</code> accepts exactly:</p>
<pre><code class="language-json">{&quot;device_id&quot;:&quot;ESP32_001&quot;,&quot;enabled&quot;:true}
</code></pre>
<p>Set enabled false for OFF. Numeric/string booleans and extra fields are rejected.
Admin, changed initial password, cookie and X-CSRF-Token are required. ON needs
fresh state, valid clock and idle diagnostics. OFF with known stale state is
best effort. The backend waits up to five seconds for matching device state.
HTTP 200 can still contain enabled=false with a refusal reason: check the state.
409 covers conflicts/unavailability; 504 acknowledgement timeout; 422 validation;
401/403 auth restrictions; unknown-device GET is 404. Only one toggle may wait
for confirmation at a time. Submissions are audited as can_tx_toggle.</p>
<p>The fixed profiles are standard 0x014/006000/100ms and
0x548/0000000000000008/10ms. No arbitrary transmit API exists. Counter/status
state is not a durable per-frame TX log. See docs/firmware/CAN_TX_GUIDE.md from root.</p>
<h2 id="bms-diagnostics-api">BMS diagnostics API</h2>
<p>Active catalogue: HVBEOSK/be_repo, 55 CDD services and 44 BAT workflows.
ESP32 diagnostic responses remain unverified. GET requires session; all POST
routes require changed-password admin and CSRF.</p>
<table>
<thead>
<tr>
<th>Route</th>
<th>Request / result</th>
</tr>
</thead>
<tbody>
<tr>
<td>GET /api/v1/bms/catalog</td>
<td>Catalogue and reference status; no keys</td>
</tr>
<tr>
<td>POST /api/v1/bms/preview</td>
<td>device_id, kind cdd/preset, entry_id, values; optional instance, ecu, session, security, image_filename, image_id, inject_crc; returns preview/token</td>
</tr>
<tr>
<td>POST /api/v1/bms/jobs</td>
<td>token and confirmation from preview; HTTP 202 job</td>
</tr>
<tr>
<td>POST /api/v1/bms/read</td>
<td>device_id; command qr/serial/hardware/manufacturing/mode; optional instance and ecu; HTTP 202 job</td>
</tr>
<tr>
<td>GET /api/v1/bms/jobs</td>
<td>device_id; recent saved jobs</td>
</tr>
<tr>
<td>GET /api/v1/bms/jobs/{job_id}</td>
<td>optional offset &gt;=0; job and exchanges</td>
</tr>
<tr>
<td>POST /api/v1/bms/jobs/{job_id}/cancel</td>
<td>Cancel requested job</td>
</tr>
</tbody>
</table>
<p>Profile abs_hv uses 0x7E4/0x7EC; abs_hv_old uses 0x640/0x650. State-changing
workflows require preview confirmation; Quick reads execute documented preparation.
Turn periodic TX OFF first. See docs/development/BE_CLIENT_IMPLEMENTATION.md.</p>
<h2 id="can-and-diagnostic-mqtt-extensions">CAN and diagnostic MQTT extensions</h2>
<p><code>navsphere/&lt;device_id&gt;/can</code> carries non-retained schema-v1 batches, at most 24
classic frames and 8192 bytes at backend, plus CAN stats. Optional software
version, mode and periodic_tx fields preserve earlier firmware compatibility.
<code>can/tx/request</code> is backend-write/device-read, QoS1 and never retained. Its exact
five-field schema and TTL rules are in the CAN TX guide; confirmations arrive
in CAN stats, not GPIO ack. Diagnostic transport uses diagnostic/request and
diagnostic/response separately. Existing ADC/GPIO MQTT interfaces remain unchanged.</p>
<h2 id="firmware-ota-api">Firmware OTA API</h2>
<p><code>GET /api/v1/ota?device_id=ESP32_001</code> returns live chip identity, freshness,
prepared image and job state. Authenticated viewers may read it. It also returns
<code>limits.max_application_bytes</code> (2031616), <code>limits.max_upload_bytes</code> (6291456),
and <code>transport.server_mqtt_tls</code>. Optional chip fields <code>ip_address</code>,
<code>wifi_rssi_dbm</code>, <code>uptime_ms</code> and <code>mqtt_tls</code> come from the running ESP32;
older OTA firmware can omit them.
<code>POST /api/v1/ota/image?device_id=ESP32_001&amp;filename=app.bin</code> accepts a raw
<code>application/octet-stream</code> body (6 MiB maximum); BIN or app-only Intel HEX is
validated and staged for ten minutes. It returns <code>upload_id</code>, version, size,
whole-file SHA-256 and image SHA-256. <code>POST /api/v1/ota/start</code> takes
<code>{&quot;device_id&quot;:&quot;ESP32_001&quot;,&quot;upload_id&quot;:&quot;...&quot;}</code>. Both POSTs require admin,
changed password, session and CSRF token. Busy/stale/migration-required state
returns 409; invalid image returns 400; oversized upload returns 413.</p>
<p>MQTT adds <code>{prefix}/{device}/ota/request</code>, <code>ota/response</code>, and <code>ota/status</code>.
All are non-retained QoS 1. Requests are start/chunk/finish, bound to a UUID
and boot ID. Start includes size, full-file SHA-256 and a 15-second deadline
(chip maximum 30 seconds, leaving clock-skew margin); chunks contain offset
and up to the chip's optional <code>max_chunk_bytes</code> (768â€“2048) encoded as hex.
Absent that field, the server uses the original 768-byte chunks. Responses
echo id/op/offset/boot_id, protocol=1, source=hardware, ok and optional error.
Status contains protocol/source, boot_id, version, build, running image SHA-256,
partition, slot_size, confirmed and state. Success requires a matching image
and new confirmed boot. See docs/firmware/OTA_GUIDE.md for full operation.</p>
<h2 id="operator-activity-and-bms-updates">Operator activity and BMS updates</h2>
<p>Use <code>GET /api/v1/activity</code> to read the signed-in user's event history. Administrators can filter by actor across the installation. Optional category, limit and cursor parameters support filtered paging. The dashboard sends authenticated interactions to <code>POST /api/v1/activity/interactions</code> with its CSRF token. Device operations record their own server-side outcomes.</p>
<p>See the <a href="/guide?chapter=contract">backend contract</a> for BMS target checks, image review, programming and the exchange log. The running server exposes <a href="/openapi.json">OpenAPI</a> and <a href="/docs">Swagger</a>.</p>
`},{slug:"contract",group:"Reference",title:"Backend API contract",html:`<h1 id="navsphere-api-contract">NavSphere API contract</h1>
<p>Updated 2 December 2026 for application v1.1.25 / 790080df836e. Existing interfaces are retained; OTA routes are additive.</p>
<p>All URLs are relative to the configured backend. Production uses HTTPS. The final hardware requirement is <strong>six</strong> channels, GPIO32, GPIO33, GPIO34, GPIO35, GPIO36, GPIO39 in that order. No external acquisition hardware is used.</p>
<h2 id="authentication">Authentication</h2>
<ul>
<li><code>POST /api/v1/auth/login</code> JSON <code>{ &quot;username&quot;: &quot;admin&quot;, &quot;password&quot;: &quot;admin&quot; }</code> creates the development session. These credentials only seed a missing account in development. The password is hashed with scrypt.</li>
<li>Login, <code>GET /api/v1/auth/me</code>, and <code>POST /api/v1/auth/password</code> return <code>{ &quot;user&quot;: { &quot;username&quot;: &quot;admin&quot;, &quot;role&quot;: &quot;admin&quot;, &quot;must_change_password&quot;: true }, &quot;csrf_token&quot;: &quot;...&quot; }</code>.</li>
<li>Send the HttpOnly <code>navsphere_session</code> cookie (<code>credentials: &quot;include&quot;</code> in fetch) and header <code>X-CSRF-Token</code> for every mutation after login.</li>
<li><code>POST /api/v1/auth/password</code>: <code>{ &quot;current_password&quot;: &quot;admin&quot;, &quot;new_password&quot;: &quot;a new password of at least 12 characters&quot; }</code>. Password changes revoke other sessions. Commands are forbidden until the first password change.</li>
<li><code>POST /api/v1/auth/logout</code> revokes the session; no JSON body needed. Sessions expire after the configured TTL. At most ten sessions per account are retained.</li>
<li>Login is limited to ten attempts per client IP per minute in the single backend process. Do not trust arbitrary proxy headers; terminate the service behind a correctly configured trusted reverse proxy in production.</li>
</ul>
<p>Swagger <code>/docs</code> includes a header input for CSRF on each authenticated mutation. Execute login, copy the returned token, and enter it on password/logout/commands. The browser sends the session cookie automatically. <code>/redoc</code> and <code>/openapi.json</code> describe REST schemas; the MQTT schema is also available as <code>MqttTelemetry</code> in OpenAPI components.</p>
<h2 id="telemetry-and-device-apis">Telemetry and device APIs</h2>
<ul>
<li><code>GET /api/v1/devices</code> returns <code>{ &quot;devices&quot;: [{ &quot;device_id&quot;, &quot;online&quot;, &quot;last_seen&quot;, &quot;source&quot;, &quot;boot_id&quot;, &quot;controls&quot;: { &quot;A&quot;: null, &quot;B&quot;: null }, &quot;mapping&quot;: [{ &quot;channel&quot;: &quot;analog_1&quot;, &quot;label&quot;: &quot;Analog 1&quot;, &quot;physical&quot;: &quot;GPIO32 / ADC1&quot; }] }] }</code>. The mapping contains six entries. <code>controls</code> are nullable until a verified state is known; stale/offline devices show null controls.</li>
<li><code>GET /api/v1/devices/{device_id}/status</code> returns one device object. <code>online</code> requires recent telemetry and no explicit offline announcement.</li>
<li><code>GET /api/v1/telemetry/latest?device_id=ESP32_001</code> returns <code>{ &quot;received&quot;: reading|null, &quot;persisted&quot;: reading|null }</code>. Reading contains all MQTT fields below plus <code>id</code>, <code>received_at</code> and <code>persisted_at</code>. A received event has no database ID or persistence time. Persisted values are loaded from the database, including after a server restart.</li>
<li><code>GET /api/v1/telemetry/history?device_id=ESP32_001&amp;start_ms=...&amp;end_ms=...&amp;limit=600</code> returns <code>{ &quot;points&quot;: [{ &quot;timestamp_ms&quot;: 1790000000000, &quot;channels&quot;: { &quot;analog_1&quot;: 1200 } }], &quot;statistics&quot;: { &quot;analog_1&quot;: { &quot;min&quot;: 1100, &quot;max&quot;: 1300, &quot;avg&quot;: 1200, &quot;count&quot;: 20 } }, &quot;count&quot;: 20, &quot;aggregated&quot;: false, &quot;time_basis&quot;: &quot;device_epoch_or_server_receive&quot; }</code>. Each ordinary history point has all six channels. Invalid channel values are null and excluded from statistics. An unsynchronized sample uses server receive time on the history axis.</li>
<li><code>GET /api/v1/telemetry/channels/{channel_id}</code> has the same parameters/shape, restricted to one channel. IDs accept <code>1</code> through <code>6</code>, <code>analog-1</code> through <code>analog-6</code>, or <code>analog_1</code> through <code>analog_6</code>.</li>
<li>History defaults to five minutes. The query window is at most 31 days and <code>limit</code> is 2Ã¢â‚¬â€œ2000. Larger result sets are averaged in SQL time buckets; min/max/average statistics still cover all valid rows in the requested range. CSV exports made by the dashboard contain the returned points and may therefore be aggregated.</li>
<li><code>GET /api/v1/health</code> returns <code>status</code>, <code>mqtt_connected</code>, <code>database_connected</code>, <code>database_engine</code>, and <code>metrics</code>: <code>received</code>, <code>persisted</code>, <code>invalid</code>, <code>duplicates</code>, <code>dropped</code>, <code>database_errors</code>, <code>frequency_hz</code>, <code>queue_depth</code>, <code>websocket_dropped</code>, <code>last_received_at</code>, <code>last_persisted_at</code>. Counters cover the current backend process lifetime; frequency uses recent valid arrivals.</li>
<li><code>GET /api/v1/health/ready</code> performs a database check and returns HTTP 200 only if both the database and MQTT connection are ready; otherwise HTTP 503.</li>
</ul>
<h2 id="commands">Commands</h2>
<ul>
<li>Admin <code>POST /api/v1/commands</code>: <code>{ &quot;device_id&quot;: &quot;ESP32_001&quot;, &quot;key&quot;: &quot;A&quot;, &quot;value&quot;: 1 }</code>. Returns HTTP 202 and a command object: <code>command_id</code>, <code>device_id</code>, <code>key</code>, <code>value</code>, <code>status</code>, <code>reason</code>, <code>boot_id</code>, <code>created_at</code>, <code>expires_at</code>, <code>updated_at</code>.</li>
<li>Status is <code>pending</code>, <code>accepted</code>, <code>applied</code>, <code>rejected</code>, or <code>timed_out</code>. A successful MQTT publish remains pending. Only the matching, timely, boot-bound device acknowledgement permits applied status.</li>
<li><code>GET /api/v1/commands/{command_id}</code> returns the command object. <code>GET /api/v1/commands?device_id=ESP32_001&amp;limit=30</code> returns <code>{ &quot;commands&quot;: [...] }</code> newest first; maximum limit 100.</li>
<li>Commands require the admin role, changed initial password, CSRF token, connected broker, and fresh device. All requests/results are audited. Terminal results cannot regress on duplicate or reordered acknowledgements.</li>
<li>Command lifetime is configurable from1Ã¢â‚¬â€œ30seconds (default10), matching the supplied firmware/simulator maximum30seconds. If firmware <code>CONFIG_NAV_COMMAND_MAX_TTL_MS</code> is reduced, reduce backend <code>COMMAND_TIMEOUT_SECONDS</code> accordingly. Output safety leases are separate from command delivery lifetime.</li>
</ul>
<h2 id="mqtt-v1">MQTT v1</h2>
<p>Topics: <code>navsphere/{device_id}/telemetry</code>, <code>/command</code>, <code>/ack</code>, <code>/status</code>; prefix and allowed device IDs are configurable. Use QoS1. Command, acknowledgement and telemetry messages are not retained. Retained telemetry and acknowledgements are rejected. Broker ACLs and TLS bind each device to its own topics. Payload device IDs must match topic IDs.</p>
<pre><code class="language-json">{
  &quot;schema_version&quot;: 1,
  &quot;device_id&quot;: &quot;ESP32_001&quot;,
  &quot;boot_id&quot;: &quot;a-new-id-each-boot&quot;,
  &quot;sequence&quot;: 1,
  &quot;timestamp_ms&quot;: 1790000000000,
  &quot;time_valid&quot;: true,
  &quot;uptime_ms&quot;: 100,
  &quot;channels&quot;: {&quot;analog_1&quot;: 1200, &quot;analog_2&quot;: 1300, &quot;analog_3&quot;: 1400, &quot;analog_4&quot;: 1500, &quot;analog_5&quot;: 1600, &quot;analog_6&quot;: 1700},
  &quot;raw&quot;: [1489, 1613, 1737, 1861, 1985, 2109],
  &quot;valid_mask&quot;: 63,
  &quot;mqtt_connected&quot;: true,
  &quot;dropped_samples&quot;: 0,
  &quot;source&quot;: &quot;simulator&quot;,
  &quot;stale&quot;: false
}
</code></pre>
<p>Example values are illustrative. Values are millivolts, 0Ã¢â‚¬â€œ5000; raw fields are unsigned16. Firmware may enforce tighter physical voltage limits. Exactly six values are required. Bit0 of <code>valid_mask</code> represents channel1; all valid is63. Sequence is unsigned32. Deduplication is unique <code>(device_id, boot_id, sequence)</code>, preserving sequence reuse after reboot. If time is unsynchronized, set <code>time_valid:false</code> and <code>timestamp_ms:null</code>. Synchronized timestamps must be year2000Ã¢â‚¬â€œ2100 and at most five minutes into the future. <code>stale:true</code> preserves the original sequence and timestamp, so repeats cannot create new database measurements.</p>
<p>Commands published by the backend:</p>
<pre><code class="language-json">{&quot;command_id&quot;:&quot;550e8400-e29b-41d4-a716-446655440000&quot;,&quot;key&quot;:&quot;A&quot;,&quot;value&quot;:1,&quot;issued_at_ms&quot;:1790000000000,&quot;expires_at_ms&quot;:1790000010000}
</code></pre>
<p>Acknowledgements publish accepted then applied, or rejected:</p>
<pre><code class="language-json">{&quot;command_id&quot;:&quot;550e8400-e29b-41d4-a716-446655440000&quot;,&quot;key&quot;:&quot;A&quot;,&quot;value&quot;:1,&quot;status&quot;:&quot;applied&quot;,&quot;reason&quot;:&quot;GPIO2 set high&quot;,&quot;boot_id&quot;:&quot;a-new-id-each-boot&quot;}
</code></pre>
<p>Status example (retained): <code>{&quot;online&quot;:true,&quot;boot_id&quot;:&quot;a-new-id-each-boot&quot;,&quot;controls&quot;:{&quot;A&quot;:0,&quot;B&quot;:0}}</code>. Configure device Last Will as <code>{&quot;online&quot;:false}</code>. An online announcement alone does not refresh stale telemetry. Report control states only after the corresponding physical state has been set. Firmware A maps to GPIO2 and B to GPIO4. Both are active high with a safe level of 0 at startup and on disconnection.</p>
<h2 id="websocket">WebSocket</h2>
<p><code>/ws/v1/telemetry</code> authenticates using the same cookie and validates browser Origin. Maximum100 clients; each client has a32-event queue. Slow consumers lose oldest events, counted in metrics. Connections revalidate session revocation/expiry within15seconds.</p>
<ul>
<li><code>{ &quot;type&quot;: &quot;telemetry&quot;, &quot;stage&quot;: &quot;received&quot;, &quot;data&quot;: reading }</code></li>
<li><code>{ &quot;type&quot;: &quot;telemetry&quot;, &quot;stage&quot;: &quot;persisted&quot;, &quot;data&quot;: reading }</code></li>
<li><code>{ &quot;type&quot;: &quot;command&quot;, &quot;data&quot;: command }</code></li>
<li><code>{ &quot;type&quot;: &quot;heartbeat&quot;, &quot;health&quot;: health }</code> during idle periods.</li>
</ul>
<p>Reconnect with bounded backoff, then retrieve latest/history to fill gaps. WebSocket delivery is a live view, not a durable event log.</p>
<p>Errors use FastAPI <code>{ &quot;detail&quot;: &quot;message&quot; }</code>, or a validation error list. Typical statuses:401 unauthenticated,403 role/CSRF/password restriction,404 unknown device/channel/command,409 stale device,422 invalid input/range,429 login limit,503 dependency unavailable.</p>
<h2 id="can-dbc-and-statistics-apis-v118">CAN, DBC and statistics APIs (v1.1.8)</h2>
<p>GET routes require a session; DBC writes require admin and CSRF.</p>
<table>
<thead>
<tr>
<th>Route</th>
<th>Parameters and behavior</th>
</tr>
</thead>
<tbody>
<tr>
<td>GET /api/v1/can/latest</td>
<td>device_id; offset 0..1000000; limit 1..500 (100 default); current_boot_only (API false, GUI true); search up to 128 chars. Returns frames, has_more, dbc/library, status, current_boot_id, server_time and metrics</td>
</tr>
<tr>
<td>GET /api/v1/can/history</td>
<td>device_id; optional numeric can_id and extended; before_id cursor; limit 1..1000 (100 default). Returns frames and next_before_id</td>
</tr>
<tr>
<td>GET /api/v1/can/bms-analytics</td>
<td>Historical BMS measurements for one device, boot and DBC profile. Accepts <code>profile</code>, <code>window_ms</code>, <code>buckets</code>, and optional UTC <code>start_ms</code> and <code>end_ms</code>.</td>
</tr>
<tr>
<td>GET /api/v1/can/statistics</td>
<td>device_id; bounded process/device statistics and server ingestion metrics</td>
</tr>
<tr>
<td>POST /api/v1/can/dbc/files</td>
<td>JSON filename/content; project folder file up to 2 MiB; replacement only after valid parse</td>
</tr>
<tr>
<td>POST /api/v1/can/dbc</td>
<td>Legacy per-device DBC up to 512 KiB; fallback when project folder is empty</td>
</tr>
</tbody>
</table>
<p>The BMS analytics endpoint defaults to the newest recorded BMS frame for the
device and a 24-hour window. Select <code>hva</code>, <code>system</code>, or an observed <code>HVESPnn</code>
profile from <code>profiles</code>. The default <code>auto</code> chooses the most recently observed
profile. A historical end time selects the latest matching boot at that time.
The maximum window is 31 days. The requested number of time buckets is 2–500.
Each plotted measurement represents the last frame of its message in its bucket.
<code>time</code> is the bucket start, and each metric's <code>observed</code> entry gives its UTC
server receipt time in milliseconds. A missing key has no sample in that bucket.
A null value records an invalid observation. <code>sources</code> gives the active DBC
file and signal for each series. <code>sampled_frames</code> counts trend representatives.
<code>conflicts</code> counts ambiguous ID/format pairs across the active DBC library.</p>
<p>Cell and thermal spreads use extrema from the same frame. Indexed cell voltages
use the latest multiplexed page per selector received in the last two minutes
of the selected window. Every returned cell has its own receipt time.
HVA power capability uses continuous charge/discharge limits in kW. APP system
power uses long-term regeneration/discharge limits, and HVESP profiles expose
available charge/discharge power with no specified duration. HVA VCU long-term
current limits have their own ampere fields.</p>
<p>Query can_id is decimal: can_id=20 selects 0x014. Search accepts hex spelling.
History is newest first. The folder library supports 128 files/32 MiB total.</p>
<h2 id="periodic-can-control">Periodic CAN control</h2>
<p>GET <code>/api/v1/can/tx?device_id=ESP32_001</code> returns profiles, supported,
clock_ready, fresh, age_seconds, boot_id, mode and nullable state. Profiles
contain numeric can_id, hex data, dlc and period_ms. State contains enabled,
command_id, reason, sent_014, sent_548, failures and skipped. Reasons are off,
on, connection_lost, transmit_failed and controller_busy_or_unavailable.
Modes include listen_only, diagnostic, periodic_tx and unavailable. Fresh
requires supported status under five seconds old and backend MQTT connected;
clock_ready requires synchronized telemetry matching the CAN boot ID.</p>
<p>POST <code>/api/v1/can/tx</code> accepts exactly:</p>
<pre><code class="language-json">{&quot;device_id&quot;:&quot;ESP32_001&quot;,&quot;enabled&quot;:true}
</code></pre>
<p>Set enabled false for OFF. Numeric/string booleans and extra fields are rejected.
Admin, changed initial password, cookie and X-CSRF-Token are required. ON needs
fresh state, valid clock and idle diagnostics. OFF with known stale state is
best effort. The backend waits up to five seconds for matching device state.
HTTP 200 can still contain enabled=false with a refusal reason: check the state.
409 covers conflicts/unavailability; 504 acknowledgement timeout; 422 validation;
401/403 auth restrictions; unknown-device GET is 404. Only one toggle may wait
for confirmation at a time. Submissions are audited as can_tx_toggle.</p>
<p>The fixed profiles are standard 0x014/006000/100ms and
0x548/0000000000000008/10ms. No arbitrary transmit API exists. Counter/status
state is not a durable per-frame TX log. See docs/firmware/CAN_TX_GUIDE.md from root.</p>
<h2 id="bms-diagnostics-api">BMS diagnostics API</h2>
<p>Active catalogue: HVBEOSK/be_repo, 55 CDD services and 44 BAT workflows.
The ESP32 must report diagnostic protocol version 3 or later. GET requires a session. All POST
routes require changed-password admin and CSRF.</p>
<table>
<thead>
<tr>
<th>Route</th>
<th>Request / result</th>
</tr>
</thead>
<tbody>
<tr>
<td>GET /api/v1/bms/catalog</td>
<td>Catalogue and reference status; no keys</td>
</tr>
<tr>
<td>POST /api/v1/bms/preview</td>
<td>device_id, kind cdd/preset, entry_id, values; optional instance, ecu, session, security, image_filename, image_id, inject_crc; returns preview/token</td>
</tr>
<tr>
<td>POST /api/v1/bms/jobs</td>
<td>token and confirmation from preview; HTTP 202 job</td>
</tr>
<tr>
<td>POST /api/v1/bms/read</td>
<td><code>device_id</code>, <code>command</code> (qr, serial, hardware, manufacturing, mode, ota_target), optional <code>instance</code> and <code>ecu</code>. Returns HTTP 202 with the job.</td>
</tr>
<tr>
<td>GET /api/v1/bms/jobs</td>
<td>device_id; recent saved jobs</td>
</tr>
<tr>
<td>GET /api/v1/bms/jobs/{job_id}</td>
<td>optional offset &gt;=0; set <code>include_exchanges=false</code> for job status without trace history</td>
</tr>
<tr>
<td>POST /api/v1/bms/jobs/{job_id}/cancel</td>
<td>Cancel requested job</td>
</tr>
</tbody>
</table>
<p>Profile abs_hv uses 0x7E4/0x7EC; abs_hv_old uses 0x640/0x650. State-changing
workflows require preview confirmation; Quick reads execute documented preparation.
Turn periodic TX OFF first. See docs/development/BE_CLIENT_IMPLEMENTATION.md.</p>
<h2 id="ota-bms-api">OTA-BMS API</h2>
<p><code>GET /api/v1/bms/ota?device_id=ESP32_001</code> returns <code>ready</code>, an unavailable
<code>reason</code>, the default BMS instance, supported ABS HV <code>targets</code> with their
<code>instance</code>, <code>tx_id</code>, <code>rx_id</code> and <code>wake_supported</code>, the reported diagnostic <code>gateway_version</code>
(null when unavailable), and recent OTA-BMS jobs for this gateway.
Readiness indicates fresh ESP32 CAN status and an idle diagnostic channel.</p>
<p><code>POST /api/v1/bms/read</code> with <code>{&quot;device_id&quot;:&quot;ESP32_001&quot;,&quot;instance&quot;:1,&quot;ecu&quot;:&quot;abs_hv&quot;,&quot;command&quot;:&quot;ota_target&quot;}</code>
queues a connection check. Poll the returned job ID until terminal. On success,
<code>result.target_mode</code> is <code>application</code> or <code>bootloader</code>. Both the check and a
confirmed OTA-BMS job first read DID F010 and require a valid mode reply.
Diagnostic protocol v4 and later first send the fixed BMS network wake for
the ABS HV physical pair <code>0x7E4/0x7EC</code>. Protocol v3 requires the operator to wake
a sleeping BMS externally. Both workflows require periodic TX to be off.</p>
<p><code>POST /api/v1/bms/ota/preview?device_id=ESP32_001&amp;component=application&amp;filename=abs_app.hex</code>
accepts an Intel HEX file as a raw <code>application/octet-stream</code> body, up to 8 MiB.
Select <code>component=calibration</code> for calibration. The optional <code>instance</code> defaults
to <code>1</code> (<code>0x7E4</code> request, <code>0x7EC</code> response). Upload requires a signed-in admin
who has changed the initial password, and a matching CSRF token.</p>
<p>The preview checks Intel HEX records, the component's flash region, the ABS HV
build descriptor, and its embedded image CRC. It returns the image metadata and
a one-use, actor-bound token that expires after five minutes. Submit that token
and <code>confirmation: &quot;CONFIRM&quot;</code> to <code>POST /api/v1/bms/jobs</code> to start programming.
The job's <code>result.progress</code> counts acknowledged bytes. On success,
<code>result.verification</code> reports application mode and the checksum read back after
restart. A job that stays in bootloader mode after restart reports failure and
retains the matching readback checksum if available. The exchange history records
transfer block numbers and sizes with firmware payload bytes redacted.</p>
<p><code>GET /api/v1/bms/ota/jobs/{job_id}/events</code> returns timestamped CAN events for
that programming job, newest first. Each event contains its ID, creation time,
operator-facing action, outcome, elapsed milliseconds and any transport error.
The default page size is 20 (<code>limit</code> accepts 1–100). Request the next older
page with <code>before=&lt;older_before&gt;</code> until <code>older_before</code> is null. The browser
polls the newest page and status every second during programming. Each
positive TransferData block acknowledgement advances <code>transferred_bytes</code>.
Reaching <code>total_bytes</code> still leaves the integrity, compatibility, restart and
CRC readback stages to finish.</p>
<h2 id="can-and-diagnostic-mqtt-extensions">CAN and diagnostic MQTT extensions</h2>
<p><code>navsphere/&lt;device_id&gt;/can</code> carries non-retained schema-v1 batches, at most 24
classic frames and 8192 bytes at backend, plus CAN stats. Optional software
version, mode and periodic_tx fields preserve earlier firmware compatibility.
<code>can/tx/request</code> is backend-write/device-read, QoS1 and never retained. Its exact
five-field schema and TTL rules are in the CAN TX guide; confirmations arrive
in CAN stats, not GPIO ack. Diagnostic transport uses diagnostic/request and
diagnostic/response separately. Existing ADC/GPIO MQTT interfaces remain unchanged.</p>
<h2 id="firmware-ota-api">Firmware OTA API</h2>
<p><code>GET /api/v1/ota?device_id=ESP32_001</code> returns live chip identity, freshness,
prepared image and job state. Authenticated viewers may read it. It also returns
<code>limits.max_application_bytes</code> (2031616), <code>limits.max_upload_bytes</code> (6291456),
and <code>transport.server_mqtt_tls</code>. Optional chip fields <code>ip_address</code>,
<code>wifi_rssi_dbm</code>, <code>wifi_channel</code> (primary 2.4 GHz channel 1–14), <code>uptime_ms</code> and
<code>mqtt_tls</code> come from the running ESP32. Older firmware can omit these measurements.
<code>POST /api/v1/ota/image?device_id=ESP32_001&amp;filename=app.bin</code> accepts a raw
<code>application/octet-stream</code> body (6 MiB maximum); BIN or app-only Intel HEX is
validated and staged for ten minutes. It returns <code>upload_id</code>, version, size,
whole-file SHA-256 and image SHA-256. <code>POST /api/v1/ota/start</code> takes
<code>{&quot;device_id&quot;:&quot;ESP32_001&quot;,&quot;upload_id&quot;:&quot;...&quot;}</code>. Both POSTs require admin,
changed password, session and CSRF token. Busy/stale/migration-required state
returns 409; invalid image returns 400; oversized upload returns 413.</p>
<p>MQTT adds <code>{prefix}/{device}/ota/request</code>, <code>ota/response</code>, and <code>ota/status</code>.
All are non-retained QoS 1. Requests are start/chunk/finish, bound to a UUID
and boot ID. Start includes size, full-file SHA-256 and a 15-second deadline
(chip maximum 30 seconds, leaving clock-skew margin); chunks contain offset
and up to the chip's optional <code>max_chunk_bytes</code> (768â€“2048) encoded as hex.
Absent that field, the server uses the original 768-byte chunks. Responses
echo id/op/offset/boot_id, protocol=1, source=hardware, ok and optional error.
Status contains protocol/source, boot_id, version, build, running image SHA-256,
partition, slot_size, confirmed and state. Success requires a matching image
and new confirmed boot. See docs/firmware/OTA_GUIDE.md for full operation.</p>
<h2 id="user-activity">User activity</h2>
<p><code>GET /api/v1/activity</code> requires a session and returns <code>events</code> in descending
creation order and a nullable <code>next_cursor</code>. Each event has a stable <code>id</code>, UTC
<code>created_at</code>, <code>actor</code>, <code>action</code>, display <code>label</code>, <code>category</code>, <code>status</code> and
<code>details</code>. Viewers see their own history. Administrators see all records,
including unsuccessful sign-in attempts marked with the unverified account name.</p>
<table>
<thead>
<tr>
<th>Query parameter</th>
<th>Meaning</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>actor</code></td>
<td>Exact username. Only an administrator can request another account.</td>
</tr>
<tr>
<td><code>category</code></td>
<td>One of <code>Account</code>, <code>Dashboard</code>, <code>Controls</code>, <code>CAN</code>, <code>ESP32 OTA</code> or <code>BMS</code>. Omit for all categories.</td>
</tr>
<tr>
<td><code>limit</code></td>
<td>Page size, from 1 to 100. Defaults to 40.</td>
</tr>
<tr>
<td><code>cursor</code></td>
<td>Pass the returned cursor with the same filters to fetch the next page.</td>
</tr>
</tbody>
</table>
<p>The timeline reads retained <code>audit_events</code> and <code>bms_jobs</code>. A BMS job keeps its
original start time and shows its latest status, device, instance, image and
acknowledged byte count when available. A control request shows its latest
persisted command state. New authenticated API attempts record their HTTP
outcome for uploads, previews, cancellations and unsuccessful control operations.</p>
<p><code>POST /api/v1/activity/interactions</code> requires a session and a valid CSRF header.
For example, <code>{&quot;action&quot;:&quot;page_view&quot;,&quot;page&quot;:&quot;/ota-bms&quot;,&quot;device_id&quot;:&quot;ESP32_001&quot;}</code>
records a dashboard visit with the session username. The API returns HTTP 201.
The OpenAPI request schema enumerates supported browser actions and contextual
fields. Browser actions cover navigation, device and theme changes, chart and
CAN views, exports, history selections and deliberate searches and refreshes.
Raw diagnostic exchanges, secrets, search text, query strings and firmware
contents are excluded from this feed. Automatic device polling emits no user
activity. Dashboard visits and interactions become available after deployment.</p>
`},{slug:"acceptance",group:"Reference",title:"System acceptance tests",html:`<h1 id="hardware-acceptance-checklist">Hardware acceptance checklist</h1>
<p>Host compilation and simulated telemetry cannot establish physical ADC accuracy,
RF reconnection behavior, output voltage or firmware endurance. Run this checklist
on the identified ESP32S-WROOM after provisioning. Record board revision, ESP-IDF
version, wiring, calibration source, instrument and test duration.</p>
<ol>
<li>Confirm six sensor inputs connect in order to GPIO32, 33, 34, 35, 36, 39 and
share ground. Use ADC1 for all analog acquisition. Keep signals inside the
calibrated ADC range. Attenuation does not make an input 5 V tolerant.</li>
<li>Connect A's LED through a suitable resistor to GPIO2. Observe GPIO4 as B
with a meter or a logic-level compatible circuit. Never drive a high-current
load directly. Measure both LOW at boot before Wi-Fi connection.</li>
<li>Build and flash the configured firmware. Preserve the existing NVS settings
when reflashing and provision NVS separately for a new board. Verify the
running version and build ID against the image, then check the serial log for
the board target and calibration result. If calibration is unsupported,
readings must remain invalid rather than report invented mV.</li>
<li>Apply measured 0.2, 0.8, 1.5 and 2.2 V to each input; compare raw ADC and
calibrated millivolts with a calibrated meter. Characterize noise and offset.
Recheck valid_mask=63 when all channels succeed; unplug a sensor only if its
circuit establishes a defined voltage (floating inputs need not fault).</li>
<li>Capture at least 1,000 MQTT acquisition/publication timestamps. Evaluate
nominal100ms timing, preserved acquisition timestamps for stale samples and
boot/sequence deduplication across reboot. Record jitter, loss and heap/stack.</li>
<li>Disable Wi-Fi, then restore it. Repeat with the broker stopped. ADC acquisition
must continue, outputs must reach LOW, and reconnect must remain bounded.
Verify no unbounded telemetry backlog is replayed after recovery.</li>
<li>With external loads disconnected, send A=1 then A=0 and measure GPIO2 going
HIGH then LOW while GPIO4 stays LOW. Send B=1 then B=0 and measure GPIO4 going
HIGH then LOW while GPIO2 stays LOW. Match command IDs, accepted/applied
messages, audit records and physical measurements. Publish
malformed, duplicate, mismatched, expired and retained commands. Verify no
unauthorized state transition and safe return after the inactivity watchdog.</li>
<li>Disconnect the broker while A/B are HIGH; measure safe-state delay. Delay SNTP
and test the documented unsynchronized command rejection behavior.</li>
<li>Run at least24hours. Record minimum heap, task high-water marks, watchdog
resets, ADC failures, publish drops and reconnection counts under load.</li>
</ol>
<p>Earlier firmware was flashed and CAN/telemetry tested, but full electrical/calibration/soak acceptance is incomplete. See ../RELEASE_STATUS.md. integration-results.json is historical simulator evidence.</p>
<h3 id="control-output-wiring">Control output wiring</h3>
<p>Use the <a href="/guide-assets/navsphere-circuit.svg">current circuit drawing</a> to check the
pin labels. Control A uses GPIO2 and Control B uses GPIO4. Both are active high and start
LOW after firmware initialization. Power off the board before moving the
Control B signal wire from an older GPIO0 or GPIO23 connection to GPIO4. GPIO0
remains a boot pin. Keep it HIGH at reset for normal boot. GPIO2 must be LOW or
floating when entering the serial bootloader. An attached load must tolerate
reset-time levels or use a separately enabled driver.</p>
<h2 id="periodic-can-tx-acceptance-v118">Periodic CAN TX acceptance, v1.1.8</h2>
<p>The v1.1.7 test delivered exact bytes after power correction but failed timing.
The arbitration retry correction was exercised in v1.1.18; the periodic TX test failed with an ESP-IDF TWAI assertion/reset. See docs/RELEASE_STATUS.md before further transmission tests. Follow the root
docs/firmware/CAN_TX_GUIDE.md: verify exact image/hash, supplies, bitrate and ACK;
OFF baseline with no duplicate source; 10 s ON with exact IDs/DLC/bytes;
mean periods within 5% of 100/10 ms, max below twice period, no new failures;
OFF plus 300 ms grace and 3 s without either ID. Exercise actual GUI controls,
verify RX/ADC persistence, reboot default OFF and MQTT disconnect stopping TX.
Reconnect must not re-enable it. Leave OFF and release COM. Diagnostic success
is a separate unresolved check; no BMS programming/erase/reset belongs here.</p>
<h2 id="ota-acceptance">OTA acceptance</h2>
<ul>
<li>USB migration preserves provisioned NVS; OTA slots and rollback bootloader match the package.</li>
<li>Upload valid BIN and Intel HEX; verify chip version, boot ID and exact image hash after reboot.</li>
<li>Update in both slot directions; verify existing ADC/CAN/control/diagnostic behavior afterward.</li>
<li>Reject corrupt, wrong-chip, oversized, merged, legacy, stale and unauthorized uploads/requests.</li>
<li>Reject OTA while GPIO outputs, periodic CAN or diagnostic sessions are active.</li>
<li>Interrupt Wi-Fi and power mid-transfer: old image boots, maintenance gates release, retry succeeds.</li>
<li>Force new-image startup failure: rollback selects prior firmware and GUI never reports success.</li>
<li>Measure heap/stack margins and CAN/ADC gaps during transfer; document observed limits.</li>
</ul>
<p>20 November bench results: see <code>output/testing/ota-hardware-validation-20261120.json</code> and
<code>docs/RELEASE_STATUS.md</code>. BIN/HEX, both slots, invalid-file/permission checks,
incomplete-transfer recovery, active-CAN rejection and reset-before-confirmation
rollback were exercised. Physical power cuts and long-duration/electrical tests
remain separate acceptance items; do not mark the entire checklist complete.</p>
<h2 id="ota-bms-and-dashboard-activity">OTA-BMS and dashboard activity</h2>
<ol>
<li>On the identified ABS HV bench, record the gateway software version and diagnostic protocol version. Confirm periodic TX is off, no other flasher owns the bus and the target matches the release configuration.</li>
<li>With the bus in its normal idle state, select <strong>Check BMS connection</strong>. Record the run mode and return to listen-only. A failed connection check must stop before reset or erase.</li>
<li>For an approved release image, verify component, target, decoded size and file hash in the preview. Start the update from the dashboard. Observe acknowledged bytes advancing, a timestamped CAN exchange, and the same active job after a browser reload.</li>
<li>At completion, compare all acknowledged bytes and the BMS CRC with the release file. Verify application run mode and return to listen-only. Inspect the historical job and its attributed activity entry.</li>
<li>Verify that a viewer account can review its own activity, and that an administrator can filter by actor. Record the project version, component and outcome with each result. See the <a href="/guide?chapter=bms">BMS test record</a>.</li>
</ol>
`},{slug:"board-tests",group:"Reference",title:"Firmware bench tests",html:`<h1 id="esp32-wroom-hardware-verification">ESP32-WROOM hardware verification</h1>
<p>Prior v1.1.20 hardware tests exercised BIN/HEX OTA, startup rollback, telemetry
and passive CAN. Full electrical, calibration and soak acceptance remains
incomplete. Periodic CAN transmission triggered a driver assertion and reset.
See <code>docs/RELEASE_STATUS.md</code> for the current release and test status. Disconnect
external loads while first verifying the GPIO map.</p>
<table>
<thead>
<tr>
<th>Check</th>
<th>Procedure</th>
<th>Acceptance / evidence</th>
</tr>
</thead>
<tbody>
<tr>
<td>Pin mapping</td>
<td>Confirm GPIO32,33,34,35,36,39 on the board's own schematic and silkscreen</td>
<td>All six inputs mapped in logical order; no ADC2 input configured</td>
</tr>
<tr>
<td>ADC calibration</td>
<td>Check startup logs, apply metered DC voltages within the specified ADC range to each channel</td>
<td>Calibration initialized; error and nonlinearity recorded against an agreed sensor accuracy requirement</td>
</tr>
<tr>
<td>ADC range</td>
<td>Sweep a protected source through the documented measurement range</td>
<td>Raw values remain 0..4095; valid_mask bits reflect read/calibration errors; no claim of 5V tolerance</td>
</tr>
<tr>
<td>Input error handling</td>
<td>Run a build with acquisition disabled; separately inject driver failures in a test fixture</td>
<td>All six fields present; invalid mask bits clear; dashboard shows unavailable, not measured zero</td>
</tr>
<tr>
<td>Period</td>
<td>Capture at least 10,000 unique device sequences with original uptime_ms</td>
<td>Target 10Hz nominal; report actual median/p95/p99/max period, gaps and reconnect boundaries</td>
</tr>
<tr>
<td>ADC independence</td>
<td>Disconnect broker for 60s while monitoring serial acquisition/resource counters</td>
<td>Acquisition continues; bounded queues; dropped count increases; no heap growth from offline samples</td>
</tr>
<tr>
<td>Wi-Fi recovery</td>
<td>Remove access point for 60s, restore it, repeat three times</td>
<td>Bounded backoff to 30s, automatic IP and MQTT recovery; original boot_id preserved</td>
</tr>
<tr>
<td>Broker recovery</td>
<td>Stop/restart broker with device powered</td>
<td>LWT reports offline; recovery restores subscription; old expired commands cannot actuate</td>
</tr>
<tr>
<td>A/B mapping</td>
<td>Disconnect external loads and place a meter or high-impedance scope on GPIO2 and GPIO4</td>
<td>Both start LOW. Authorized A=1 drives GPIO2 HIGH while GPIO4 stays LOW, then A=0 clears it. B=1 drives GPIO4 HIGH while GPIO2 stays LOW, then B=0 clears it.</td>
</tr>
<tr>
<td>Command rejection</td>
<td>Through an authorized test fixture send retained, expired, wrong-type, unknown-key and duplicate commands</td>
<td>No forbidden execution; correlated valid IDs receive rejection; duplicate never reapplies an old state</td>
</tr>
<tr>
<td>Disconnect safety</td>
<td>Set both HIGH then remove Wi-Fi or broker</td>
<td>LOW within one observed publisher cycle after disconnect event; report measured delay</td>
</tr>
<tr>
<td>Watchdog</td>
<td>Set HIGH and leave that control untouched for 60 seconds</td>
<td>LOW after configured monotonic watchdog; SNTP correction cannot extend it</td>
</tr>
<tr>
<td>Reset safety</td>
<td>Observe reset/brownout with actual driver/load; keep GPIO0 HIGH at reset and GPIO2 LOW or floating for serial flashing</td>
<td>Pads remain safe before firmware initialization; verify the actual external circuit</td>
</tr>
<tr>
<td>Memory</td>
<td>Collect free heap and stack high-water marks under telemetry plus command load</td>
<td>No monotonic heap loss; adequate stack margin (target at least 25% for each task)</td>
</tr>
<tr>
<td>Soak</td>
<td>Run 24 hours with repeated Wi-Fi/broker outages and protected input signals</td>
<td>Record reboot count, timing distribution, heap trend, stack margins and telemetry/command losses</td>
</tr>
</tbody>
</table>
<p>Store captures and measured results separately from simulated integration
results. The software's <code>applied</code> acknowledgement proves a successful GPIO
latch API call; a meter/scope or feedback input is needed to verify an actuator.</p>
<h2 id="periodic-can-tx-acceptance-v118">Periodic CAN TX acceptance, v1.1.8</h2>
<p>The v1.1.7 test delivered exact bytes after power correction but failed timing.
The arbitration retry correction was exercised in v1.1.18; the periodic TX test failed with an ESP-IDF TWAI assertion/reset. See docs/RELEASE_STATUS.md before further transmission tests. Follow the root
docs/firmware/CAN_TX_GUIDE.md: verify exact image/hash, supplies, bitrate and ACK;
OFF baseline with no duplicate source; 10 s ON with exact IDs/DLC/bytes;
mean periods within 5% of 100/10 ms, max below twice period, no new failures;
OFF plus 300 ms grace and 3 s without either ID. Exercise actual GUI controls,
verify RX/ADC persistence, reboot default OFF and MQTT disconnect stopping TX.
Reconnect must not re-enable it. Leave OFF and release COM. Diagnostic success
is a separate unresolved check; no BMS programming/erase/reset belongs here.</p>
<h2 id="ota-acceptance">OTA acceptance</h2>
<ul>
<li>USB migration preserves provisioned NVS; OTA slots and rollback bootloader match the package.</li>
<li>Upload valid BIN and Intel HEX; verify chip version, boot ID and exact image hash after reboot.</li>
<li>Update in both slot directions; verify existing ADC/CAN/control/diagnostic behavior afterward.</li>
<li>Reject corrupt, wrong-chip, oversized, merged, legacy, stale and unauthorized uploads/requests.</li>
<li>Reject OTA while GPIO outputs, periodic CAN or diagnostic sessions are active.</li>
<li>Interrupt Wi-Fi and power mid-transfer: old image boots, maintenance gates release, retry succeeds.</li>
<li>Force new-image startup failure: rollback selects prior firmware and GUI never reports success.</li>
<li>Measure heap/stack margins and CAN/ADC gaps during transfer; document observed limits.</li>
</ul>
<p>20 November bench results: see <code>output/testing/ota-hardware-validation-20261120.json</code> and
<code>docs/RELEASE_STATUS.md</code>. BIN/HEX, both slots, invalid-file/permission checks,
incomplete-transfer recovery, active-CAN rejection and reset-before-confirmation
rollback were exercised. Physical power cuts and long-duration/electrical tests
remain separate acceptance items; do not mark the entire checklist complete.</p>
`},{slug:"release",group:"Reference",title:"Release verification",html:`<h1 id="current-release-and-verification-status">Current release and verification status</h1>
<h2 id="ota-bms-and-dashboard-release-v1132">OTA-BMS and dashboard release v1.1.32</h2>
<p>The gateway and dashboard share build <code>8b34cb30a70c</code>. The dashboard adds per-user activity, a searchable project guide and live BMS transfer history. The ABS HV profile offers its configured instance 1 and reads the BMS run mode before programming. Diagnostic protocol v4 can wake this target through the ESP32.</p>
<p>During bench acceptance, v1.1.31 woke instance 1, programmed calibration, verified 65,536 bytes and CRC32 <code>F8EDD468</code>, and restored listen-only in 96.7 seconds. v1.1.32 corrects the disabled component selector after reopening an active transfer. See the <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/ota-bms-instance1-20261202.json">recorded bench results</a>.</p>
<p>The ESP32 confirmed the final v1.1.32 image and build after Wi-Fi OTA. Its follow-up instance-1 check completed the CAN wake, returned application mode and restored listen-only.</p>
<p>The backend suite passed 130 tests, and the frontend suite passed 61. The ESP-IDF root and standalone builds, host firmware tests, frontend type checks and production build passed. Browser checks covered ten authenticated routes at 320, 390 and 1440 pixels, with light and dark themes. The frontend compiled from the selective container build context. Container startup was not exercised on this Windows installation.</p>
<p>See the <a href="/guide?chapter=bms">BMS bench record</a> for the application and calibration checksums, and the <a href="/guide?chapter=operations">operator guide</a> for the programming procedure.</p>
<h2 id="gpio4-release-verification-v1125">GPIO4 release verification — v1.1.25</h2>
<p>Updated 2 December 2026. <strong>v1.1.25 / 790080df836e</strong> uses GPIO4 for the active-high
Control B output and GPIO2 for Control A. Move an existing Control B signal
wire to GPIO4 with the board powered off.</p>
<ul>
<li>Root and standalone ESP-IDF builds, 13 targeted frontend tests and the GUI
production build passed. The firmware host test checks the GPIO4 mapping,
independent output behavior and LOW startup, disconnect and timeout behavior.</li>
<li>After a private 4 MiB backup, USB updated the active application at
<code>0x10000</code> in <code>ota_0</code>. The partition table,
OTA metadata and saved Wi-Fi/MQTT settings remain in their existing regions.</li>
<li>The ESP32 rebooted and reported the exact uploaded image fingerprint, version
and build. MySQL received fresh readings from all six analog channels with
control states A=0 and B=0.</li>
<li>The host test verifies pin selection. GPIO4 output voltage still needs a meter
or scope check on the connected circuit. Use the hardware acceptance plan.</li>
</ul>
<p>References for this release include the <a href="/guide-assets/navsphere-circuit.svg">circuit drawing</a>,
the <a href="/guide?chapter=acceptance">hardware test plan</a> and the
<a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/gpio4-usb-verification-20261202.json">USB verification record</a>.</p>
<h2 id="previous-release-verification-v1123">Previous release verification — v1.1.23</h2>
<p>On 2 December 2026, <strong>v1.1.23 / 1caab3ec6493</strong> was built with Control B on GPIO23
and Control A on GPIO2. The current GPIO4 mapping is documented above.</p>
<ul>
<li>ESP-IDF and GUI builds passed. Host tests confirmed GPIO23 selection and LOW
startup, disconnect, and watchdog behavior. The 13 targeted GUI tests passed.</li>
<li>The ESP32 stayed on v1.1.21 during three incomplete Wi-Fi OTA attempts.
Windows could not open the USB serial port during those attempts.</li>
<li>The ESP32 continued reporting six live analog channels after the attempts.</li>
</ul>
<h2 id="previous-release-verification-v1122">Previous release verification — v1.1.22</h2>
<p>Updated 20 November 2026. <strong>v1.1.22 / 1e17f3d0dbcc</strong> fixes firmware-file feedback.
The connected board remained on <strong>v1.1.21</strong> during the final upload validation; no flash
or reboot was requested by the upload-only test.</p>
<ul>
<li>Root and standalone ESP-IDF builds and the GUI production build passed.</li>
<li>Eight focused OTA GUI tests passed, including visible validation errors,
retained filename feedback and rejection of stale-image installation. Rejected
selections now hide previous target details, and the native picker retains the
chosen filename. These cases directly address the supplied screenshot.</li>
<li>A real browser with normal administrator authentication reproduced the old
BIN rejection (HTTP 400) and accepted the rebuilt <code>firmware/build/firmware.bin</code>
(HTTP 200). Desktop/mobile checks passed with no page errors.</li>
<li>The packaged <code>output/firmware/navsphere.bin</code> is the exact standalone image
tested by the uploader. Application SHA-256: <code>787f925df445586d4003ac2aa1e17b45202500101c33e9e6fb18c0f6fc15b070</code>.</li>
<li>This image is ready for the user to install. Its manifest records
<code>hardware_flashed=false</code> and <code>hardware_ota_verified=false</code>; the earlier v1.1.20
hardware results below are historical and do not claim a v1.1.22 flash.</li>
<li>The temporary upload-test account was disabled and its sessions revoked.
Existing login credentials and board settings were unchanged.</li>
</ul>
<p>The user also completed a v1.1.21 OTA update successfully; the chip confirmed
the exact uploaded image. Evidence: <code>output/testing/ota-user-update-v1.1.21.json</code>.
This does not claim installation of the newer v1.1.22 image.</p>
<p>Evidence: <code>output/testing/ota-file-selection-20261120.json</code> and
<code>output/testing/screenshots/ota-file-*</code>. See the OTA guide's file-loading section.
The unresolved periodic CAN reset and other hardware limits from the previous
validation remain applicable; periodic CAN transmission remains OFF.</p>
<h2 id="previous-hardware-verification-v1120">Previous hardware verification — v1.1.20</h2>
<p>Updated <strong>20 November 2026</strong>. Release <strong>v1.1.20 / 1fb9fadf201c</strong> was installed on the
connected ESP32 and matched the application packaged for that release.</p>
<table>
<thead>
<tr>
<th>Item</th>
<th>Verified record</th>
</tr>
</thead>
<tbody>
<tr>
<td>Source / GUI / firmware</td>
<td>v1.1.20 / 1fb9fadf201c</td>
</tr>
<tr>
<td>Source SHA-256</td>
<td>1fb9fadf201ce4deb40dca01d2c361fb96d03a147fe5534ba8d24244185a6194</td>
</tr>
<tr>
<td>Application SHA-256</td>
<td>52183f74e964206809bcf01098c14d393813281d165eae8ccf8d008854ba030d</td>
</tr>
<tr>
<td>Running-image SHA-256</td>
<td>4ee0c99991718382bef53ab5762daf8b1d32e493750d4259caab40643c9285c9</td>
</tr>
<tr>
<td>Application size / slot</td>
<td>1038608 / 2031616 bytes</td>
</tr>
<tr>
<td>USB migration</td>
<td>Full 4 MiB private backup, preserved NVS, verified writes</td>
</tr>
<tr>
<td>Hardware OTA</td>
<td>BIN and Intel HEX confirmed by new boot, exact hash and version</td>
</tr>
<tr>
<td>Startup rollback</td>
<td>Reset pending boot; previous confirmed image restored</td>
</tr>
<tr>
<td>Current hardware flags</td>
<td>hardware_flashed=true, hardware_ota_verified=true</td>
</tr>
</tbody>
</table>
<h3 id="screenshot-comparison-and-delivered-additions">Screenshot comparison and delivered additions</h3>
<p>The OTA page now has chip-reported installed version, IP, Wi-Fi signal and uptime;
single-file drag/drop; visible 1984 KiB application and 6 MiB upload limits; a
before-upload guide; progress, offline/stale reporting; and browser/server/device
transport-security information. It retains the existing administrator login and
server-side HEX conversion. No separate OTA password or browser HEX parser is required.</p>
<p>Transfers use the chip-advertised 2048-byte capacity, with a 768-byte fallback for
earlier OTA builds. Final USB restoration after the deliberate rollback test kept
the original NVS bytes identical and restored the packaged build.</p>
<p>The first upload test exposed a clock-skew boundary, fixed by using a 15-second
deadline below the chip's 30-second maximum. Wi-Fi/MQTT timeouts occurred under
heavy CAN traffic and weak signal. Large CAN MQTT batches now pause only during
OTA, and modem sleep is disabled only during transfer. ADC telemetry and passive
CAN capture remain enabled, subject to flash delays. Abort releases the locks
and restores the power policy; reboot briefly interrupts all device reporting.
No previous GPIO, ADC, periodic CAN or BMS behavior was changed outside OTA.</p>
<p>An earlier run with the final chunk configuration stopped when the board reset
unexpectedly at 53% transfer. The previous confirmed image survived; the cause
was not captured and remains unassigned. The subsequent fully logged BIN and
HEX runs passed. These successful runs do not establish long-duration reliability.
See <code>output/testing/ota-live-bin-large-reset.json</code> for the failed attempt.</p>
<h3 id="verification-evidence">Verification evidence</h3>
<ul>
<li>116 backend tests, 45 frontend tests, 3 version tests, firmware host checks,
ESP-IDF build and GUI production build passed. The 26 targeted OTA tests overlap
the backend total. One existing Starlette/httpx deprecation warning remains.</li>
<li>Live BIN and HEX page uploads, both slot directions, mobile/desktop rendering,
chip hash/version confirmation, reset mid-transfer and reset-before-confirmation
rollback passed.
BIN installed v1.1.20; drag/drop HEX installed v1.1.19 from the same final source
revision. Confirmation took about 306 and 305 seconds respectively. The board
was restored to v1.1.20 after the deliberate rollback test.</li>
<li>Live server authentication/CSRF, bad BIN/HEX, bootloader and oversize rejection;
chip size/hash/image checks; duplicate/conflicting/out-of-order chunks;
interrupted-transfer timeout and maintenance control rejection passed.</li>
<li>After OTA, six ADC channels persisted, WebSocket received/persisted events arrived,
all six history APIs returned data, CAN capture/storage resumed, both safe OFF
commands received applied hardware acknowledgements, and existing pages loaded.</li>
<li>CAN wire test: FAILED: the ESP-IDF TWAI transmit-count assertion reset the device during periodic transmission; PCAN observed error frames and timing could not be evaluated. The cleanup OFF request timed out during reboot; subsequent live status independently confirmed listen-only mode, periodic TX OFF and both controls OFF. Periodic-transmit code was unchanged by OTA; root cause remains unresolved.</li>
<li>Active periodic CAN causes OTA rejection while CAN remains enabled. All bench
testing ends with periodic CAN OFF and both GPIO controls OFF.</li>
<li>A read-only BMS hardware-number query completed with a positive response and
restored listen-only mode. This does not establish all diagnostic workflows.</li>
<li>The temporary test administrator was used through normal login/password-change
flows, then disabled and its sessions revoked. The user's password was unchanged.</li>
</ul>
<p>Machine-readable summary: <code>output/testing/ota-hardware-validation-20261120.json</code>.
Individual <code>ota-live-*.json</code> files and <code>output/testing/screenshots/ota-live-*</code>
contain measured results. Earlier failed attempts retain their failure labels.
The flash backup remains private under <code>.runtime/ota-backups/</code> and is excluded
from the release ZIP, along with credentials and live database files.</p>
<h3 id="remaining-acceptance-limits">Remaining acceptance limits</h3>
<p>Reset-triggered rollback is verified; a physical power-cut test was not performed.
Output voltages, ADC accuracy, 24-hour stability, production TLS and lossless CAN
logging are not certified. CAN/ADC drop counters can increase during flash writes.
The transfer serial captures contain truncated characters/numeric fields, so their
raw resource minima cannot certify heap/stack margin. OTA worker stack margin and
reliable worst-case heap measurements remain unverified.
BMS catalog/jobs, page access and one read-only hardware-number response were
checked; destructive BMS operations were not performed. Other BMS workflows
remain outside this hardware acceptance result. Periodic CAN transmission has
the unresolved driver assertion described above; leave it OFF pending investigation.</p>
<h3 id="artifact-interpretation">Artifact interpretation</h3>
<p><code>output/firmware/manifest.json</code> records exact binary hashes and verification flags.
<code>output/NavSphere_Source_and_Docs.zip</code> contains current source and documentation.
Earlier PDFs, reports, snapshots and screenshots remain historical evidence;
use the current Markdown OTA guide and this record for deployment decisions.
No Git commit or remote publication is implied by this package.</p>
`},{slug:"package",group:"Reference",title:"Packaged firmware",html:`<h1 id="compiled-esp32s-wroom-firmware">Compiled ESP32S-WROOM firmware</h1>
<h2 id="pc102-deployment">PC102 deployment</h2>
<p>The PC102 gateway and dashboard use v1.1.33, build <code>e13dceed4e9b</code>. The
application image was flashed by USB and its flash contents verified. The
gateway reads its MQTT endpoint from provisioned NVS. For this deployment set
<code>NAV_MQTT_URI</code> to <code>mqtt://192.168.10.102:1883</code> when provisioning. The Wi-Fi
and MQTT credentials belong to each installation and are supplied separately.</p>
<p>The <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/firmware/manifest.json">manifest</a> identifies the packaged gateway image and whether the chip confirmed it on the bench. Diagnostic protocol v4 supports the ABS HV network wake and BMS run-mode check. See <a href="/guide?chapter=operations">dashboard operation</a> and the <a href="/guide?chapter=release">release record</a>.</p>
<p>Built with ESP-IDF 6.0.2 for classic <code>esp32</code>, six ADC1 inputs, ControlA on
GPIO2 and ControlB on GPIO4. CAN uses GPIO25 TX / GPIO26 RX at 500 kbit/s.
It starts in listen-only; diagnostics or periodic ON temporarily enable transmission, with mutually exclusive ownership.
<code>manifest.json</code> records offsets, sizes and SHA256 hashes. This is the
development configuration:4MB flash, DIO40MHz, default navsphere topic prefix,
plaintext MQTT permitted for trusted development. Verify the actual module's
flash capacity and wiring before writing it. Production needs its own TLS and
device-security configuration build.</p>
<p>No Wi-Fi/MQTT credentials or NVS image are included. Provision the separate
private NVS image using <code>firmware/tools/provision_nvs.py</code> for a new board.
Keep existing provisioned NVS when updating an already configured board.
The manifest records whether this exact build was flashed and verified.
Flash verification does not establish successful physical CAN/BMS operation;
see <code>docs/development/BE_CLIENT_IMPLEMENTATION.md</code> for the live test results.</p>
<p>For the initial installation only, from an IDF terminal in this directory after
selecting the actual COM port (prefer the backup-and-migration helper below):</p>
<pre><code class="language-powershell">python -m esptool --chip esp32 --port COMx --baud 115200 write-flash --flash-mode dio --flash-freq 40m --flash-size 4MB 0x1000 bootloader.bin 0x8000 partition-table.bin 0x10000 navsphere.bin 0x3F0000 ota_data_initial.bin
</code></pre>
<p>Back up any existing NVS before explicitly writing the provisioned image at
0x9000. Use the full firmware specification and physical hardware test plan
before interpreting readings or connecting output loads.
The command above initializes OTA metadata. Do not use it for routine application
updates on an OTA-enabled board; use the OTA page instead.</p>
<p>At 115200 baud the terminal prints every received CAN frame as <code>CAN seq=...</code>
with ID, DLC and data. <code>CAN_BUILD</code> identifies the running build at startup;
<code>CAN_STATUS</code> prints counters every five seconds, including when no frames
arrive. The separate <code>resources: ... publish_drops=...</code> line describes
analog/MQTT delivery, not CAN reception.</p>
<p><code>manifest.json</code> contains the authoritative SW_VERSION and source build ID for
this package. Rebuilding after source changes
automatically advances the patch version in both firmware and GUI; unchanged
reflashes retain it. The dashboard compares its version with the connected
ESP32's actual MQTT report. See the project README for the release workflow.</p>
<h2 id="existing-provisioned-board-first-ota-installation">Existing provisioned board: first OTA installation</h2>
<p>From the repository root, close monitors and use the detected port:</p>
<pre><code class="language-powershell">powershell -NoProfile -ExecutionPolicy Bypass -File scripts/migrate_ota.ps1 -Port COMx
</code></pre>
<p>The helper backs up flash and preserves NVS while installing the OTA layout.
Use <code>manifest.json</code> for the current application SHA-256 and release identity.
Future updates use /ota; writing only 0x10000 cannot select the active OTA slot.
The manifest records this image as installed and confirmed on the ESP32 over USB. The periodic frames are 0x014/006000/100ms and
0x548/0000000000000008/10ms, switched together on /can. See the root
docs/firmware/CAN_TX_GUIDE.md for operation and pending acceptance.</p>
<h2 id="wi-fi-ota-update">Wi-Fi OTA update</h2>
<p>Open <strong>Manage → OTA over Wi-Fi</strong> (<code>/ota</code>) to upload an application BIN/Intel HEX,
review its target version and update the ESP32 through the existing MQTT connection.
The page reports the actual running chip version and image SHA-256; success requires
a new confirmed boot with the uploaded fingerprint. See the <a href="/guide?chapter=ota">OTA guide</a>
for accepted files, permissions, recovery and the required initial USB migration.</p>
<p>The packaged firmware now uses two OTA slots. Earlier factory-only flashing
commands in this guide are historical: use <code>scripts/migrate_ota.ps1</code> for the first
installation. Future application updates use the OTA page. Never erase NVS.</p>
`},{slug:"index",group:"Reference",title:"Documents and offline editions",html:`<h1 id="documentation-index">Documentation index</h1>
<p>Open <strong>Project guide</strong> in the dashboard for the searchable manual. Start with <a href="/guide?chapter=operations">dashboard operation and BMS updates</a> for instance selection, live transfer progress, activity history and troubleshooting. See <a href="/guide?chapter=release">release status</a> for dated hardware evidence.</p>
<h2 id="current-instructions">Current instructions</h2>
<table>
<thead>
<tr>
<th>Area</th>
<th>Documents</th>
</tr>
</thead>
<tbody>
<tr>
<td>Project overview and commands</td>
<td><a href="/guide?chapter=overview">Root README</a></td>
</tr>
<tr>
<td>Setup, LAN, login, flash, storage and recovery</td>
<td><a href="/guide?chapter=deployment">Deployment/user guide</a></td>
</tr>
<tr>
<td>CAN wiring, capture, DBC and search/statistics</td>
<td><a href="/guide?chapter=can">CAN guide</a>, <a href="/guide?chapter=dbc">DBC folder</a></td>
</tr>
<tr>
<td>Wi-Fi OTA upload, chip confirmation and USB migration</td>
<td><a href="/guide?chapter=ota">OTA guide</a></td>
</tr>
<tr>
<td>Fixed periodic messages, GUI operation, API behavior and testing</td>
<td><a href="/guide?chapter=periodic">CAN TX guide</a></td>
</tr>
<tr>
<td>Firmware architecture, pins and provisioning</td>
<td><a href="/guide?chapter=firmware">Specification</a>, <a href="/guide?chapter=esp32">firmware README</a></td>
</tr>
<tr>
<td>Current ESP32 wiring</td>
<td><a href="/guide-assets/navsphere-circuit.svg">Circuit SVG</a>, <a href="/guide-assets/navsphere-circuit.png">PNG</a></td>
</tr>
<tr>
<td>REST, MQTT, authentication and BMS routes</td>
<td><a href="/guide?chapter=api">API reference</a>, <a href="/guide?chapter=contract">backend contract</a>, <a href="/openapi.json">OpenAPI</a></td>
</tr>
<tr>
<td>Backend and frontend development</td>
<td><a href="/guide?chapter=backend">Backend README</a>, <a href="/guide?chapter=frontend">frontend README</a></td>
</tr>
<tr>
<td>Database schema, migration head 0004 and storage</td>
<td><a href="/guide?chapter=database">Database README</a>, <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/database/schema.sql">schema reference</a></td>
</tr>
<tr>
<td>BMS reference and limitations</td>
<td><a href="/guide?chapter=bms">BE implementation</a>, <a href="/guide?chapter=images">image folder</a></td>
</tr>
<tr>
<td>Hardware acceptance</td>
<td><a href="/guide?chapter=acceptance">Project checklist</a>, <a href="/guide?chapter=board-tests">firmware checklist</a></td>
</tr>
<tr>
<td>Packaged firmware and initial OTA installation</td>
<td><a href="/guide?chapter=package">Firmware package README</a>, <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/firmware/manifest.json">manifest</a></td>
</tr>
<tr>
<td>Work completed and current limitations</td>
<td><a href="/guide?chapter=implementation">Implementation report</a>, <a href="/guide?chapter=release">release status</a></td>
</tr>
<tr>
<td>AI contribution, prompt counts, measured time and unavailable credits</td>
<td><a href="/guide?chapter=report">Current AI/work report</a>, <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/reports/interaction-time.json">metrics</a></td>
</tr>
<tr>
<td>Exporting current offline documents</td>
<td><a href="/guide?chapter=tools">Documentation tools</a></td>
</tr>
</tbody>
</table>
<h2 id="offline-editions">Offline editions</h2>
<p>The <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/tree/feature/add_CAN/output/pdf/">engineering PDFs</a> and <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/tree/feature/add_CAN/output/reports/">reports</a> include the
v1.1.25 wiring and verification summary. The <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/tree/feature/add_CAN/CLIENT-demo-ppt/">client demo folder</a>
contains copies of the distributed files. Screenshots and measured reports show
their recorded dates and build numbers. The <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/NavSphere_Source_and_Docs.zip">source and docs ZIP</a>
contains the firmware and engineering documents for this release.</p>
<h2 id="historical-records-kept-intact">Historical records kept intact</h2>
<p>The <a href="/guide?chapter=assessment">original codebase assessment</a>,
<a href="/guide?chapter=requirements">master requirements</a>, dated implementation
sections, <a href="/guide?chapter=hvp">superseded HVP record</a>,
<code>docs/testing/*.json</code>, <code>output/testing/</code>, <code>output/releases/</code> and older
<code>output/work_snapshot/</code> files record what was true at their test date.
Current notices clarify superseded assumptions without rewriting raw results.
The November 12 screenshots and older binaries remain historical evidence.</p>
<p>The <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/docs/testing/documentation-review.json">documentation review</a> records the
current GPIO4 refresh and retains the earlier v1.1.8 audit.</p>
`},{slug:"tools",group:"Reference",title:"Documentation tools",html:`<h1 id="documentation-export-and-review">Documentation export and review</h1>
<p>These helpers are documentation tools and do not flash hardware, alter the
running database, or change application source/version. Run from project root.</p>
<ol>
<li>Review docs/RELEASE_STATUS.md and all source guides against actual code/results.
Historical test files remain unchanged; describe superseded results explicitly.</li>
<li>Run <code>backend/.venv/Scripts/python.exe docs/tools/export_api_schema.py</code> to refresh
docs/api/openapi.json and database/schema.sql from the current routes/models.
It uses SQLAlchemy's MySQL dialect in the backend environment;
these are references, not database operations. The current migration head is 0004.</li>
<li>Update the release section of <code>docs/reports/PROJECT_AND_AI_USAGE.md</code> with
verified results. Keep the recorded interaction audit cutoff unless rerunning
it from complete turn records. Store only counts and timing metadata in the
metrics file.</li>
<li>Use the bundled document Python runtime, or install the measured dependency
set in <code>docs/tools/requirements.txt</code> into a separate documentation environment.
Run <code>python docs/tools/export_current_documents.py</code>.
This reuses the existing layout exporter with current version/date footers,
regenerates four engineering PDFs and the AI report. The firmware PDF includes
the current circuit drawing. Update the distributed PDF copies in
<code>CLIENT-demo-ppt/</code> after verification.
Use this command instead of the older export script's fixed-date footer.</li>
<li>Update the current pin mapping and release claims in the affected demo and
stakeholder decks. Keep the editable text, theme, slide size and dates on
older screenshots. Update the distributed PowerPoint copies in <code>CLIENT-demo-ppt/</code>.
<code>update_stakeholder.mjs</code> was used for the archived five-slide v1.1.8 review.
Run it only in a separate workspace for that version.</li>
<li>Render every PDF page and slide; inspect for clipping, table overflow, missing
glyphs, unreadable screenshots and inconsistent dates. Verify local links,
API paths, schema tables, binary hash and version identity.
<code>verify_documentation.py</code> and <code>finalize_docs_package.py</code> verify the archived
v1.1.8 review. Use the current release identity and checks for newer reviews.</li>
<li>Run <code>backend/.venv/Scripts/python.exe scripts/sync_version.py --check</code>.
A documentation-only edit keeps the firmware and GUI version. Package with
<code>scripts/package_release.py --build-directory build</code>. Set the manifest flags
from evidence for the exact binary. For v1.1.25, use <code>--hardware-flashed</code>
for the confirmed USB flash.</li>
<li>Record the reviewed files and checks in <code>docs/testing/documentation-review.json</code>.</li>
</ol>
<p>The original build/test evidence includes failures. A documentation export is
not a hardware test. Never change hardware_flashed or timing acceptance to true
without new evidence for the exact packaged firmware.</p>
`},{slug:"implementation",group:"History",title:"Implementation report",html:`<h1 id="navsphere-complete-implementation-report">NavSphere complete implementation report</h1>
<p>Updated 2 December 2026 for <strong>v1.1.25 / 790080df836e</strong>. Control A uses GPIO2
and Control B uses GPIO4. The ESP32 confirmed the USB-flashed image and resumed
sending six analog channels. The dated sections below describe earlier builds
and tests. See the <a href="/guide?chapter=release">current release record</a> and
<a href="/guide-assets/navsphere-circuit.svg">circuit drawing</a> for the current setup.</p>
<p>11 November 2026 · ESP32S-WROOM · Six onboard ADC1 channels</p>
<h2 id="1-delivered-scope">1. Delivered scope</h2>
<p>NavSphere implements a local telemetry pipeline from ESP32 firmware through
authenticated MQTT, FastAPI, the existing MySQL-compatible server and a React
dashboard. The user explicitly reduced the initial ten-channel request to six
onboard channels with no extra acquisition hardware. The master development
prompt, firmware, payload schema, simulator, database and UI reflect that change.</p>
<p>The software is implemented and host-tested. Hardware measurement accuracy,
physical output voltages, RF behavior and long-duration stability remain pending
on an actual connected board. No board was flashed. Browser visual verification
could not be completed because Computer Use stopped when it could not establish
the current Edge URL confidently. Docker execution is unverified.</p>
<h2 id="2-requirements-and-existing-codebase">2. Requirements and existing codebase</h2>
<p>The initial repository contained only the master prompt and a native ESP-IDF
CMake skeleton. <code>firmware/main/main.c</code> had an empty <code>app_main()</code>. No Wi-Fi
implementation, event handlers, SDK target, pin assignment or credentials were
provided. The original ESP-IDF/CMake foundation was extended, with no Arduino
migration and no working Wi-Fi module replaced. Preservation of pre-existing
Wi-Fi behavior cannot be claimed because the supplied code contained none.
The detailed pre-implementation assessment is in docs/architecture/.</p>
<p>The user identified ESP32S-WROOM. Classic ESP32 ADC2 shares resources with Wi-Fi;
the selected six exposed ADC1 GPIOs avoid that conflict. GPIO37/38 are not
assumed to be exposed on the WROOM board. All six telemetry fields are logical
names with an explicitly documented physical mapping.</p>
<h2 id="3-system-architecture">3. System architecture</h2>
<pre><code class="language-text">ESP32 ADC1 acquisition -&gt; bounded sample queue -&gt; MQTT publish at nominal 100 ms
                                            -&gt; Mosquitto authenticated topics
                                            -&gt; bounded backend ingress queue
                                            -&gt; validation -&gt; MySQL commit
                                            -&gt; WebSocket received/persisted events
                                            -&gt; React overview and analytics
Admin -&gt; authenticated REST -&gt; audited command -&gt; MQTT -&gt; ESP32 GPIO latch
                                                  &lt;- accepted/applied/rejected ack
</code></pre>
<p>Services and artifacts are segregated into firmware/, backend/, frontend/,
database/, mqtt/, simulator/, scripts/, docs/ and output/pdf/. Secrets and
downloaded tools are excluded from source. The optional container topology
has no MySQL service, so it cannot silently start a second database instance.</p>
<h2 id="4-firmware-and-freertos-design">4. Firmware and FreeRTOS design</h2>
<p>Native C11 modules separate application configuration, Wi-Fi events, ADC access,
MQTT transport, command validation and output handling. The acquisition task
has priority 5 and 4096 bytes of stack. The publishing task has priority 4 and
6144 bytes. Wi-Fi and MQTT reconnect workers use priority 3 and 3072 bytes each.
Both periodic tasks use <code>vTaskDelayUntil()</code>. Acquisition is independent of
broker availability. The statically allocated four-sample queue discards older
samples under pressure and counts losses; publishing drains to the newest
sample. The MQTT outbox is capped at 16 KiB with a bounded residence policy.</p>
<p>There is no disconnected flash telemetry journal. Offline samples are dropped
and counted rather than accumulating indefinitely. Stale publication preserves
the original acquisition sequence and timestamp. It cannot masquerade as a new
measurement. Telemetry construction uses bounded buffers; cJSON command parsing
and SDK MQTT allocations are documented exceptions to static-memory preference.
No formal MISRA or CERT compliance certification is claimed.</p>
<h2 id="5-adc-and-output-mapping-at-the-november-12-baseline">5. ADC and output mapping at the November 12 baseline</h2>
<table>
<thead>
<tr>
<th>Logical signal</th>
<th>Physical function</th>
</tr>
</thead>
<tbody>
<tr>
<td>analog_1</td>
<td>GPIO32 / ADC1</td>
</tr>
<tr>
<td>analog_2</td>
<td>GPIO33 / ADC1</td>
</tr>
<tr>
<td>analog_3</td>
<td>GPIO34 / ADC1</td>
</tr>
<tr>
<td>analog_4</td>
<td>GPIO35 / ADC1</td>
</tr>
<tr>
<td>analog_5</td>
<td>GPIO36 / ADC1 / VP</td>
</tr>
<tr>
<td>analog_6</td>
<td>GPIO39 / ADC1 / VN</td>
</tr>
<tr>
<td>A</td>
<td>GPIO2, active-high LED/output</td>
</tr>
<tr>
<td>B</td>
<td>GPIO0, active-high output</td>
</tr>
</tbody>
</table>
<p>The ADC uses12 bit resolution,12 dB attenuation and configurable averaging
(default 4 reads per channel). The driver requires usable eFuse calibration;
if unavailable, values are explicitly invalid instead of claiming calibrated
millivolts from an assumed reference. Six validity bits give a full mask of 63.
An invalid numeric zero is not a zero-volt measurement. Floating pins can
return readable but meaningless values. Attenuation is not5V protection.</p>
<p>GPIO2/0 initialize LOW and return LOW after observed network disconnection,
clock invalidity or the configurable 60-second inactivity watchdog. Reset-time
electrical guarantees require suitable external circuit design. An applied ack
means the software GPIO latch write succeeded, not that an independent sensor
measured the voltage or load action. No built-in LED pin was assumed.</p>
<h2 id="6-mqtt-communication">6. MQTT communication</h2>
<p>Topics are <code>navsphere/{device_id}/telemetry</code>, <code>/command</code>, <code>/ack</code> and <code>/status</code>.
Telemetry uses QoS1, one versioned JSON message containing six millivolt values,
six raw values, valid_mask, device/boot identity, unsigned32 sequence, original
sample time, clock validity, uptime, stale flag, source and loss counters.
SNTP supplies valid epoch time; otherwise epoch is null. Commands without a
valid device clock are rejected. Per-device usernames and ACLs constrain topic
access. Status and LWT are retained; telemetry, commands and acks are not.</p>
<p>Commands contain a unique ID, A/B key, integer0/1, issue time and expiry. Strict
validation rejects extra/duplicate fields, malformed JSON, oversized or retained
messages, invalid IDs and expired delivery. A bounded replay guard prevents
duplicate execution. Publication stays pending until a boot-bound ack arrives.
Backend command records have pending/accepted/applied/rejected/timed_out states.</p>
<p>Mosquitto 2.1.2 was downloaded from the publisher and extracted locally, without
running the installer or registering a Windows service. Anonymous access is
disabled. The tested listener is127.0.0.1:1883. TLS configuration is supported
for protected deployments; plaintext loopback is the executed development mode.</p>
<h2 id="7-python-backend">7. Python backend</h2>
<p>FastAPI modules implement authentication, devices, health, telemetry queries,
commands, MQTT and database services. Pydantic validates exact six-channel
schemas and numeric/time invariants. The MQTT network callback only transfers
bounded messages; database work runs outside it. The default 2048message RAM
queue bounds memory. A failed head insertion retries for up to 10 seconds, then
drops/counts it. Continued database outage can overflow the queue. Recovery is
tested; no disk spool is claimed. One Uvicorn worker owns MQTT and WebSocket
state. Multiworker use requires a shared bus and rate limiter.</p>
<p>Clients receive explicit received and persisted events. Persisted events are
emitted only after successful transaction commit. The persisted_at field is
assigned just before insertion work and is not an exact commit-completion
timestamp. Counters and recent frequency cover the current backend process,
not lifetime database totals. Health/readiness distinguish process availability
from broker/database readiness. Structured logs avoid credentials.</p>
<h2 id="8-database-architecture">8. Database architecture</h2>
<p>The existing XAMPP MariaDB 10.4.32 at 127.0.0.1:3306 is reused. Setup creates
navsphere and an isolated application account. Alembic0001 records the initial
schema;0002 explicitly reduces analog storage to six columns. The current
telemetry table stores unsigned serial ID, device/boot/sequence, nullable epoch,
server timestamps, six unsigned millivolt fields, validity mask and JSON metadata.
Users, sessions, devices, commands and audit events are separate tables.</p>
<p>The unique device/boot/sequence index handles QoS1 repeats and reboot sequence
reuse. Device/time, receive-time and retention indexes support latest/history
queries. History has a maximum 31day window and 2–2000points; SQL time buckets
bound returned points and preserve full-range valid min/max/average statistics.
The dashboard exports plotted points, including averages when downsampled.</p>
<p>At 10 Hz one device produces 864,000 rows/day. Measure actual table/index growth
before selecting retention. A dry-run maintenance command reports candidates;
explicit execution deletes eligible telemetry in bounded batches. Backups use
single-transaction mysqldump of NavSphere only; a real local backup was generated
successfully. Automatic retention scheduling was not enabled.</p>
<h2 id="9-frontend-architecture-and-behavior">9. Frontend architecture and behavior</h2>
<p>React 19, TypeScript, Vite, Recharts and local Inter font assets provide a
responsive industrial dashboard. Hooks manage authenticated sessions, CSRF,
bounded600sample browser histories and reconnecting WebSockets. Pages cover
login, overview, six dedicated analytics routes, Account and admin Controls.
Cards show physical mappings, validity, original sample freshness, sparklines
and receipt/persistence distinctions. Dark mode is default, with light mode.</p>
<p>Analytics supports live/history, local timestamps, UTC CSV, common time ranges,
custom ranges, brush zoom/pan and full-range statistics. Invalid values are
chart gaps. Loading, unavailable, stale, interrupted and error states are
explicit. Simulator source is labelled. Commands are never optimistically
displayed as applied; status and returned controls reflect backend evidence.</p>
<h2 id="10-security-architecture">10. Security architecture</h2>
<p>Passwords use salted scrypt. Random session tokens are stored as hashes and
sent through HttpOnly/SameSite cookies. Mutations require per-session CSRF.
Role checks protect commands, and the initial development password must change
before actuation. Login attempts are rate-limited, sessions expire/revoke, and
administrative activity is audited. OpenAPI declares cookie auth and CSRF input.
Production settings reject default admin credentials, insecure cookies,
plaintext MQTT, SQLite and non-HTTPS frontend origins. Startup also refuses
active stored accounts that still verify against the default development
password, including accounts retained when promoting a development database.</p>
<p>Local .env/NVS provisioning keeps secrets out of source. Development NVS is
not encrypted; production needs reviewed secure boot/flash/NVS encryption and
trusted TLS certificates. No irreversible eFuse changes were performed. MQTT
messages rely on authenticated scoped broker identities rather than independent
application signatures. Deployment hardening and real electrical validation
remain operator responsibilities, not completed certification claims.</p>
<h2 id="11-installation-and-configuration">11. Installation and configuration</h2>
<p>Use scripts/setup_windows.ps1, then scripts/start_local.ps1. They download
portable tools, install Python/frontend dependencies, preserve existing local
configuration, generate random service credentials and apply migrations. Detailed
commands are in the separate deployment/user guide. All development services
bind to loopback. LAN exposure/firewall changes are explicit operator steps.
The prompt's192.168.9.59 is configurable; the adapter observed on this laptop
was192.168.31.50. The dashboard and docs are at localhost5173 and 8000.</p>
<p>The master prompt and component documents specify the final six-channel scope.
Firmware settings are centralized in app_config.h and Kconfig; secrets are
provisioned into the navsphere NVS namespace. Backend uses environment variables,
the frontend uses Vite variables/proxy settings, and broker paths are generated
for the local workspace. No secret value is included in this report.</p>
<h2 id="12-test-and-performance-evidence">12. Test and performance evidence</h2>
<p>The automated backend suite passed 28 tests including validation, auth/CSRF,
roles, persistence, deduplication, WebSocket delivery, command state transitions,
status/safe-state updates and database failure recovery. Ruff and Python
compilation passed. These unit tests use isolated SQLite databases; they do not
substitute for the separately executed MariaDB test.</p>
<p>The frontend suite passed 15 tests across API, pages and live WebSocket behavior.
The production TypeScript/Vite build passed. The dependency audit reported zero
known vulnerabilities at the executed check. Visual browser QA remains incomplete.
Firmware compiles against installed ESP-IDF 6.0.2 for classic ESP32. Host C tests
cover 13 command-rule assertions and actual parser/dedupe/queue/watchdog logic.
The simulator suite passes 10 tests; process-tree shutdown was tested with a
sacrificial parent/child and with the live stack, leaving Apache/MySQL running. Firmware
hardware accuracy, measured scheduling jitter and 24hour soak are not yet tested.</p>
<p>The final live integration run stored 300 of 300 synthetic records over 30.002 s
(9.999 Hz), with zero simulator drops. It verified six channels in MariaDB,
received/persisted WebSocket messages, all six histories, A/B on/off acks,
malformed-message counting, QoS1 deduplication, authorization, CSRF, password
change, logout, Swagger/ReDoc/OpenAPI and readiness. The current run's exact
measurements are recorded in docs/testing/integration-results.json.</p>
<p>In that run, sample-to-insert-timestamp latency was median 1 ms, p95 3 ms, maximum 19 ms.
Observed latest committed reading age via REST was median 56.63 ms, p95 104.11 ms.
These are same-host synthetic measurements, include scheduling effects, and
do not measure sensor/RF latency. Target 10 Hz and p95 committed-reading age under
250 ms at one simulated device were met in this run. No multi-device capacity
or hardware CPU/heap endurance claim is made.</p>
<h2 id="13-phase-delivery-record">13. Phase delivery record</h2>
<table>
<thead>
<tr>
<th>Phase</th>
<th>Concrete outputs and verification</th>
</tr>
</thead>
<tbody>
<tr>
<td>1 Assessment</td>
<td>Inspected all original firmware files; assessment in docs/architecture; identified empty app and later confirmed board</td>
</tr>
<tr>
<td>2 Architecture</td>
<td>Six-channel schema, topic contract, GPIO map, configuration and safe states defined</td>
</tr>
<tr>
<td>3 Firmware</td>
<td>Native ADC/Wi-Fi/MQTT/commands implemented; IDF build and host C tests executed; board tests pending</td>
</tr>
<tr>
<td>4 Broker</td>
<td>Portable Mosquitto, PBKDF2 passwords, scoped ACLs; authenticated live connection tested</td>
</tr>
<tr>
<td>5 Backend</td>
<td>FastAPI/MQTT/WS/auth modular source;28 tests and Ruff passed</td>
</tr>
<tr>
<td>6 Database</td>
<td>Alembic head0002 on existing MariaDB; actual six-column storage/deduplication and backup tested</td>
</tr>
<tr>
<td>7 Frontend</td>
<td>React six-card dashboard, six analytics routes, admin/account;15 tests and build passed</td>
</tr>
<tr>
<td>8 Integration</td>
<td>Real broker/backend/MariaDB path plus synthetic device and command acks tested</td>
</tr>
<tr>
<td>9 Measurement</td>
<td>30second10 Hz test; measured throughput and read-age; no hardware benchmark claimed</td>
</tr>
<tr>
<td>10 Delivery</td>
<td>Separate Markdown/PDF reports, guides, test evidence, native scripts and optional Compose</td>
</tr>
</tbody>
</table>
<p>Commands include <code>idf.py build</code> via firmware/tools/build.ps1, firmware host
tests, <code>python -m pytest -q</code>, <code>python -m ruff check app tests migrations</code>,
<code>npm test</code>, <code>npm run build</code>, <code>python scripts/integration_test.py</code>,
<code>python scripts/backup_database.py</code> and the native Windows start helpers.
The next implementation step is physical provisioning and the hardware test plan.</p>
<p>The final firmware binary is 988,272 bytes, leaving about 69% of the 3 MiB
application partition free. Link-time IRAM is 87,999/131,072 bytes (67.14%);
static DRAM is 44,511/180,736 bytes (24.63%). Runtime heap and stack margins
require hardware measurements. Build evidence and SHA256 are recorded in
docs/testing/build-results.json and output/firmware/manifest.json.</p>
<h2 id="14-limitations-troubleshooting-and-future-work">14. Limitations, troubleshooting and future work</h2>
<p>Physical ADC calibration/linearity, actual output levels, reset behavior,
10 Hz jitter, Wi-Fi recovery and heap/stack soak must be verified on the board.
No connected serial device was detected. An end-to-end simulator cannot prove
these. Browser rendering remains unverified by the agent because its UI tool
stopped on URL policy. Docker was not installed, so Compose was not executed.</p>
<p>Database/broker startup failures appear in readiness and local logs. Check
credentials and actual ports rather than treating phpMyAdmin as the database
endpoint. Invalid/stale cards require valid sensors and timestamps, not just a
connected MQTT socket. Commands can fail on first-login restrictions, CSRF,
stale devices, clock synchronization, expiry or unavailable broker. The output
watchdog is intentional. The deployment guide has reproducible troubleshooting
and manual QA instructions.</p>
<p>Future improvements can include measured hardware calibration characterization,
an endurance test, persistent offline spooling if required, shared event state
for multiworker deployments, managed certificate rotation, user-management UI,
and workload-based retention/aggregation. These are identified extensions rather
than completed features.</p>
<h2 id="15-primary-references">15. Primary references</h2>
<ul>
<li><a href="https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/adc_oneshot.html">Espressif ADC oneshot driver</a></li>
<li><a href="https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/adc_calibration.html">Espressif ADC calibration</a></li>
<li><a href="https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32_datasheet_en.pdf">ESP32-WROOM-32 datasheet</a></li>
<li><a href="https://mosquitto.org/documentation/authentication-methods/">Mosquitto authentication</a></li>
<li><a href="https://mosquitto.org/man/mosquitto-conf-5.html">Mosquitto configuration</a></li>
<li><a href="https://nodejs.org/en/download">Node official downloads</a></li>
</ul>
<p>Firmware API choices were also checked against installed ESP-IDF headers.</p>
<h2 id="16-can-statistics-and-bms-diagnostics-update-18-november-2026">16. CAN statistics and BMS diagnostics update — 18 November 2026</h2>
<p>This section supersedes earlier no-board-flashed/browser-unverified statements
for the CAN/BMS delivery. The original simulator measurements above remain
historical evidence and are not presented as new hardware benchmarks.</p>
<p>Added a separate CAN statistics section and a new BMS diagnostics page. The
local reference catalogue exposes 111 actual CDD services and 42 batch-script
workflows, with source-based codecs, image validation, temporary ESP32 ISO-TP
transmission, session/security handling, previews, decoded/raw responses and
persistent jobs/exchanges. Migration 0004 adds two BMS tables after a database
backup. Existing analog, GPIO2/GPIO0, CAN history and DBC features remain.</p>
<p>Verification: 58 backend tests, 25 frontend tests, firmware host tests, Ruff,
TypeScript/Vite and ESP-IDF builds passed. The 1,007,952-byte firmware was flashed
on COM5 with hash verification. MQTT, database and physical CAN reception are
live; both GUI additions were visually inspected and screenshots saved.</p>
<p>Live BMS read requests failed at CAN transmission; failed request history and
listen-only restoration were verified. Heavy repeated 0x06E traffic, bus errors
and substantial capture/publish losses are visible. Successful BMS hardware
responses, destructive workflows and lossless full-load capture are not claimed.
One script-referenced boot-updater image is missing and requires a replacement.</p>
<p>The <a href="/guide?chapter=hvp">detailed work record</a> contains
AI work performed, source discrepancies, usage, test evidence, screenshots,
firmware hash, reference/image locations and outstanding physical checks.</p>
<h3 id="superseding-be-reference-update-18-november-2026">Superseding BE reference update — 18 November 2026</h3>
<p>At the user's request, the active BMS reference is now <code>HVBEOSK/be_repo</code>.
AMP Client 15.0.4, 55 CDD services and all 44 BAT workflows were inspected;
the current CAN pair is 0x7E4/0x7EC, with 0x640/0x650 retained for the migration
scripts that explicitly select the old profile. All six supplied programming
images pass preparation, including relocated bootloader updater images.</p>
<p>The page adds one-click application-mode reads and automatic preparation,
session/security, bootloader authentication and programming steps. Existing
analog/GPIO/raw-CAN/DBC functionality remains. The new firmware is flashed and
hash verified on COM3. Validation passed: 75 backend tests, 27 frontend tests,
firmware host tests, Ruff, frontend production build and ESP-IDF build.</p>
<p>Live PCAN reads returned serial, QR and manufacturing-serial data. Original EXE
codec failures were identified and handled in the web decoder. ESP32 hardware
reads still fail to transmit and receive no frames despite PCAN bus activity;
the transceiver supply and wiring are being checked. No live BMS write, erase,
security unlock or programming is claimed. This update supersedes the previous
reference counts, missing-image note and COM5 firmware details for this task.
See <a href="/guide?chapter=bms">the BE report</a> for evidence,
workflow details, observed timing and AI work attribution.</p>
<p>Firmware regression check: the flashed COM3 image matched the intended build;
CAN ID/data prints were still present. A temporary test of the pre-BMS Git
image also received zero frames while PCAN received 8,467 in 20 seconds.
The current firmware was restored with a build fingerprint and periodic CAN
status output; all three flash components verified. The final comparison still
received zero ESP32 frames versus 9,263 PCAN frames. MQTT, fresh analog database
delivery and the LAN dashboard remained working. The offline package was
refreshed to match the flashed application (<code>bd1af2db...</code>, 1,009,264 bytes).
See the BE report's firmware investigation and <code>output/testing/be-firmware-audit.json</code>.</p>
<h3 id="software-version-110-and-restored-can-reception">Software version 1.1.0 and restored CAN reception</h3>
<p>Added shared <code>SW_VERSION</code> firmware macros and GUI constants, automatic patch
increments for changed source builds, matching/stale/missing device-version
display and release packaging checks. Version 1.1.0 (source build
<code>2e6876f40c71</code>) was flashed to COM3 and all component hashes verified. The
terminal and GUI both reported the intended version. A 20-second serial capture
contained 2,415 CAN lines; a separate six-second comparison captured 3,425
frames and persisted 674 new CAN database records. CAN reception is now live;
existing serial/MQTT delivery drops remain visible in statistics. The follow-up
read still failed to transmit, so BMS diagnostics are not claimed as working.
Validation: 3 versioning tests, 48 relevant backend tests, 30 frontend tests,
Ruff, production GUI/firmware builds and firmware host checks passed. Details,
screenshots and machine-readable evidence are linked in the BE report.</p>
<h3 id="can-gui-current-value-correction-software-113">CAN GUI current-value correction — software 1.1.3</h3>
<p>Live inspection found that incoming CAN values were advancing, but yesterday's
inactive IDs appeared first and 79 DBC conflict notices preceded the table.
The corrected page defaults to the current ESP32 run, places the latest values
first, retains All saved IDs/history, and makes DBC details and longer signal
lists expandable. It shows refresh time and byte-change highlighting. Request
timeouts retry automatically, while frame ages keep advancing independently.
Server timestamps avoid remote-PC clock differences affecting freshness.
Sixteen CAN backend tests, 32 frontend tests, lint and production builds validate
the change. The shared release version is 1.1.3, source build <code>8097dcac11e0</code>.
Firmware capture, GPIO assignments, Wi-Fi credentials and DBC files were not
changed for this display correction. See the final live verification evidence
in the BE report for the deployed version and actual changing values.</p>
<p>The interrupted USB flash was recovered after reconnection on 18 November.
All three firmware components passed flash verification, and startup plus the
GUI confirmed version 1.1.3. Live checks found 31 current-run CAN IDs, retained
69 saved IDs, and verified advancing database records through both the backend
and the laptop's LAN dashboard address. A 20-second serial capture contained
2,806 CAN frame lines. Actual browser samples confirmed changing 0x06E bytes
and counts. COM3 is released; the offline package records this verified flash.
Existing delivery drops and the unresolved BMS diagnostic TX failure remain
documented in the BE report.</p>
<h3 id="live-can-search-and-requested-project-commit-software-114">Live CAN search and requested project commit — software 1.1.4</h3>
<p>Added a search field above the live CAN table for hexadecimal IDs, message and
signal names, DBC filenames, and raw bytes. Searches are case-insensitive and
run across all latest IDs before pagination. Input is debounced; live polling,
history, current/all-run selection and whole-bus statistics remain available.
Clear search restores the full view and a no-match message explains empty results.</p>
<p>Validation: 18 CAN backend tests, 33 frontend tests, Ruff, the production GUI
build and the ESP32 firmware build passed. Live API tests through the direct
backend and laptop LAN address confirmed ID/name/raw searches, fresh database
timestamps while filtered, no-match results and clearing back to 31 current IDs.
The browser independently confirmed changing bytes/counts under <code>0x06E</code>.
Evidence is in <code>output/testing/can-search-live-verification.json</code>,
<code>output/testing/can-search-browser-verification.json</code> and
<code>output/testing/bms/can-search-live.jpg</code>.</p>
<p>GUI/source release 1.1.4 has build ID <code>2ae749ea5903</code>. The running ESP32 remains
on verified 1.1.3; search requires no device change. The compiled 1.1.4 firmware
is included offline but was not flashed, and its manifest records that fact.
The prior verified 1.1.3 source/firmware archive is preserved in <code>output/releases</code>.</p>
<p>At the user's request, the commit includes accumulated project work and a
temporary-work snapshot in <code>output/work_snapshot</code>. Its inventory accounts for
included files and items retained locally: credentials/NVS, database backups,
private reference security extraction, installed tools/dependencies and caches.
Included text copies have credential values redacted; original local files are
preserved. BMS diagnostic transmission remains unresolved as previously recorded.</p>
<h3 id="application-flash-and-gui-redeployment-19-november-2026">Application flash and GUI redeployment — 19 November 2026</h3>
<p>Flashed application version <strong>1.1.4</strong>, build <code>2ae749ea5903</code>, to COM3 at
115200 baud, application offset <code>0x10000</code>. The flash hash verified and startup
reported the matching version/build. ESP32 MAC: <code>ec:62:60:9c:40:84</code>.
Application SHA-256:
<code>0af7b4d2a54b7c70838652a6b0bcb6914c9bd8e561ad3274bd059e5983c9e03c</code>.
Bootloader, partition table and provisioned NVS were not written during this
application-only flash. The production GUI build passed and the existing GUI
service was relaunched on port 5173 with LAN access.</p>
<p>The services were stopped at the start. Restarted the existing XAMPP MariaDB
database (<code>C:/xampp/mysql/data/navsphere</code>), MQTT broker, backend and frontend.
Mosquitto initially rejected its persisted state as an unrecognized format.
Preserved the remaining state file as
<code>.runtime/mqtt/mosquitto.db.unreadable-20261119-142547</code> and restarted the broker
with fresh state. Existing database history and credentials were preserved.</p>
<p>Initial CAN capture was empty. Once the bus was active, receive traffic became
dominated by repeated transmissions and dashboard delivery was delayed. A PCAN
comparison isolated missing acknowledgements: five seconds in listen-only mode
received <strong>18,524 identical 0x06E frames</strong> plus 17 error frames. Five seconds
with a normal-mode PCAN receiver received <strong>2,640 frames across 29 CAN IDs</strong>,
with zero error frames. No application CAN messages or BMS commands were sent.</p>
<p>Left a PCAN normal-mode receive helper running to supply acknowledgements for
this bench setup: <code>.runtime/run_pcan_receiver.py</code>, process record
<code>.runtime/pcan-receiver-process.json</code>, status <code>.runtime/pcan-receiver-status.json</code>.
Keep PCAN connected and this receiver running while the BMS and listen-only
ESP32 are the only other nodes. A normal-mode node on the real CAN network can
supply these acknowledgements instead. The ESP32 remains listen-only at
500 kbit/s, GPIO25 TX/GPIO26 RX.</p>
<p>After this correction, the direct backend and laptop LAN URL both returned
33 current-run IDs and retained 71 saved IDs. Four-second comparisons confirmed
advancing sequences and database receive timestamps for seven CAN IDs.
Browser samples showed 0x06E changing from <code>BB DB FF 03 00 81 16 00</code> to
<code>9E D3 FF 03 00 81 16 00</code>, with its saved count increasing. The GUI showed
matching <strong>v1.1.4</strong> versions and CAN logger online. The follow-up serial capture
contained <strong>1,633 CAN lines in 12 seconds</strong>. Analog records also continued to
persist. COM3 was released and an exclusive open/close check passed.</p>
<p>Existing bounded serial/MQTT delivery drops remain visible; this deployment
does not establish lossless logging. BMS diagnostic transmission was not retested.
The offline package now records the verified application as flashed.</p>
<p>Evidence: <code>output/testing/redeploy-20261119-verification.json</code>,
<code>output/testing/redeploy-20261119-can-live.json</code>,
<code>output/testing/redeploy-20261119-can-serial.json</code>,
<code>output/testing/redeploy-20261119-pcan-comparison.json</code>,
<code>output/testing/redeploy-20261119-browser.json</code>, and
<code>output/testing/bms/redeploy-20261119-gui.jpg</code>.</p>
<h3 id="periodic-can-transmission-19-november-2026">Periodic CAN transmission — 19 November 2026</h3>
<p>Added one CAN-page ON/OFF control for two fixed standard CAN messages at
500 kbit/s: <code>0x014</code>, payload <code>00 60 00</code>, every 100 ms; and <code>0x548</code>, payload
<code>00 00 00 00 00 00 00 08</code>, every 10 ms. The second identifier follows the
user's explicit payload instruction, superseding <code>0x584</code> in the screenshot.
Both messages start OFF after reboot. The GUI displays device-confirmed state,
successful-send counts and failures. Admin authentication, CSRF protection,
boot-bound expiring commands and audit records protect the new control route.
Transmission stops after MQTT disconnection or repeated send failures.
Existing CAN receive, DBC, GPIO, telemetry and diagnostic request behavior
remain in place; diagnostics and periodic transmission cannot own the bus
controller simultaneously.</p>
<p>After the transceiver voltage correction, PCAN received both exact payloads
from firmware v1.1.7 with no observed PCAN error frames. The 10-second capture
contained 100 frames for <code>0x014</code> (mean period 99.982 ms) and 813 frames for
<code>0x548</code> (mean period 12.301 ms). The timing check failed: ordinary arbitration
losses dropped single-shot attempts. Version <strong>1.1.8</strong>, build <code>8148c3afe9b8</code>,
adds bounded retries for arbitration losses only, retaining immediate failure
handling for bus/ACK errors. Firmware host tests and firmware/GUI builds passed.
The backend suite previously passed 89 tests, followed by 11 targeted tests;
the GUI suite passed 38 tests, followed by 14 targeted CAN/control tests.</p>
<p><strong>Hardware validation remains incomplete for v1.1.8.</strong> Both USB devices
disconnected before this build could be flashed. The last verified device
version is v1.1.7; its final acknowledged transmission state was OFF. Flashing
v1.1.8 and repeating wire timing, GUI ON/OFF and persistence checks remain
pending. The packaged v1.1.8 manifest therefore records <code>hardware_flashed: false</code>.
Do not interpret earlier v1.1.4 deployment evidence as validation of v1.1.8.</p>
<p>Evidence: <code>output/testing/can-tx-voltage-corrected-before-arbitration-fix.json</code>,
<code>output/testing/can-tx-live.json</code>, and
<code>output/testing/can-tx-awaiting-flash.jpg</code>. Relevant temporary scripts/logs and
the built GUI are preserved in <code>output/work_snapshot/can_tx_20261119/</code>.</p>
<h3 id="documentation-reconciliation-19-november-2026">Documentation reconciliation — 19 November 2026</h3>
<p>Reviewed all maintained guides, READMEs, contracts, checklists and offline editions
against source commit <code>c272b05</code> (v1.1.8). Corrected stale control-pin references,
LAN and flashing instructions; documented CAN search/statistics, fixed periodic
TX behavior, ACK and transceiver supply requirements, storage semantics and the
separate unresolved BMS work. Added a documentation index, current release status
and detailed CAN TX operating/acceptance guide. Generated OpenAPI now covers 25
paths; the SQL schema reference contains all 11 application tables through migration
0004. These exports do not change the running database or application.</p>
<p>Refreshed four engineering PDFs, the project/AI report, five-slide stakeholder
presentation and source/docs ZIP. The audit covers 74 user-message records and
44 completed turns across two chats, totaling 6h 21m 22s of recorded session time.
The current documentation turn is excluded from completed time. Credits and billed
tokens remain unavailable. Dated screenshots and failed tests remain accurately
labeled. Documentation helpers and validation evidence are included. Application
version/source fingerprint remains v1.1.8 / 8148c3afe9b8; no firmware was flashed,
CAN control toggled or BMS diagnostic behavior changed during this review.</p>
<h2 id="wi-fi-ota-addition-20-november-2026">Wi-Fi OTA addition — 20 November 2026</h2>
<p>Added /ota, authenticated BIN/Intel HEX validation and staging, MQTT chunk
transfer, inactive-slot firmware writes, SHA-256 checks, startup rollback and
live chip version/hash confirmation. Existing control/CAN logic has only
maintenance gates required to prevent concurrent actuation during OTA. NVS
offsets are preserved. Added broker ACLs, migration backup helper, API schema,
release packaging and OTA operation/acceptance documentation. No serial device
was connected during implementation; physical migration and OTA acceptance
remain pending. See docs/RELEASE_STATUS.md for software-check results.</p>
<h2 id="live-ota-validation-and-screenshot-gaps-20-november-2026">Live OTA validation and screenshot gaps — 20 November 2026</h2>
<p>Release v1.1.20 / 1fb9fadf201c was verified on the connected board. Added actual
IP/RSSI/uptime, drag/drop, limits, guidance and connection-security reporting.
Backed up flash and preserved provisioned credentials. BIN/HEX updates and startup
rollback passed; ADC/CAN persistence, existing pages and safe OFF controls were
checked. Fixed OTA deadline skew and isolated OTA network capacity/power handling.
See docs/RELEASE_STATUS.md and output/testing/ota-hardware-validation-20261120.json
for exact tests, evidence and remaining hardware limits.</p>
<h2 id="ota-file-selection-correction-20-november-2026">OTA file-selection correction — 20 November 2026</h2>
<p>Release v1.1.21 / bd9ed0ad6a1b moves upload errors beside the picker, retains selected
filename feedback and blocks installing a stale staged image after rejection.
The user-selected standalone build was a pre-OTA application; both build roots
were rebuilt. Eight GUI tests and live rejection/acceptance checks passed.
The chip remained on v1.1.20; the new release is upload-validated, not flashed.
See docs/RELEASE_STATUS.md for current and historical evidence.</p>
<h2 id="ota-screenshot-follow-up---20-november-2026">OTA screenshot follow-up - 20 November 2026</h2>
<p>Release v1.1.22 / 1e17f3d0dbcc hides previously staged image details after a rejected
selection and retains the chosen filename in the native picker. Both build
folders were refreshed. Eight OTA GUI tests and live old-file rejection/new-file
acceptance checks passed; the board remained on v1.1.21, with no flash started.</p>
<h2 id="control-b-moved-to-gpio4---2-december-2026">Control B moved to GPIO4 - 2 December 2026</h2>
<p>Release v1.1.25 sets GPIO4 in the firmware build settings, dashboard and release
manifest. The host control tests passed for GPIO2 and GPIO4. Both firmware build
folders and the dashboard production build were regenerated. After a private
4 MiB backup, USB updated the application in the active OTA slot. The board
reported the new build and matching fingerprint, and all six analog channels
resumed. GPIO4 voltage and attached loads still require the physical checks in
the <a href="/guide?chapter=acceptance">hardware test plan</a>.</p>
<p><a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/gpio4-usb-verification-20261202.json">USB and telemetry evidence</a>.</p>
`},{slug:"assessment",group:"History",title:"Initial codebase assessment",html:`<h1 id="existing-codebase-assessment">Existing codebase assessment</h1>
<p>Historical baseline assessment, 11 November 2026. Current extension map follows below; current validation is in ../RELEASE_STATUS.md.</p>
<p>Inspected before implementation on 11 November 2026.</p>
<p>The repository originally contained an ESP-IDF CMake project named <code>firmware</code>, a
<code>main/main.c</code> consisting of an empty <code>app_main()</code>, and editor/devcontainer
configuration. There were no Wi-Fi functions, tasks, event handlers, credentials,
GPIO definitions, sdkconfig, target selection, or dependency manifest to reuse.
The original CMake entry points and native C/FreeRTOS framework are retained.
No existing Wi-Fi behavior could be regression-tested because none was supplied.</p>
<p>The user subsequently identified the device as ESP32S WROOM and authorized A/B
GPIO outputs. Classic ESP32 is therefore the build target. The installed compiler
environment is ESP-IDF 6.0.2 (<code>C:/esp/v6.0.2/esp-idf</code>). The physical board has not
been connected over a detected serial port during initial inspection.</p>
<p>Classic ESP32 ADC1 has eight silicon channels; common WROOM boards expose six
usable ADC1 inputs: GPIO32, 33, 34, 35, 36 and 39. ADC2 is shared with Wi-Fi.
Ten reliable onboard analog inputs with continuous Wi-Fi cannot be promised.
The user explicitly reduced the final project scope to six onboard channels,
with no external acquisition hardware. Firmware, schema, database, simulator
and dashboard therefore use six channels only.</p>
<p>Proposed tasks are independent periodic acquisition, periodic MQTT publication,
and command processing. Wi-Fi event callbacks drive reconnection. A bounded
latest-sample queue prevents network stalls from blocking ADC reads. Commands
are bounded, validated, identified and acknowledged. GPIO2 and GPIO0 provide
active-high A and B outputs with safe LOW startup/disconnect behavior. A requires
an external LED and series resistor; no built-in LED wiring is assumed.</p>
<p>MQTT uses <code>navsphere/{device_id}/{telemetry,command,ack,status}</code>. Versioned payloads
carry boot and sequence identities, epoch validity, millivolts, raw values and
validity masks. The backend validates MQTT data off the network callback, stores
it in the existing MariaDB server, and distinguishes receipt from commit in
WebSocket messages. The React application consumes authenticated REST and
WebSocket interfaces and never treats MQTT publication as command application.</p>
<p>Implementation is separated into firmware, backend, frontend, database, mqtt,
simulator, scripts, documentation and exported documents. Dependencies and
local credentials remain ignored. Hardware verification remains distinct from
host builds and synthetic end-to-end tests.</p>
<p>Hardware basis: <a href="https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/adc_oneshot.html">Espressif ESP32 ADC guidance</a>
and <a href="https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32_datasheet_en.pdf">ESP32-WROOM-32 datasheet</a>.</p>
<h2 id="current-extensions-19-november-2026">Current extensions, 19 November 2026</h2>
<p>The native C/FreeRTOS, FastAPI, MariaDB and React foundation remains. Independent
CAN queues/worker feed raw history/latest and shared DBC decoding. The CAN page
adds search, statistics and confirmed fixed-frame TX. can_tx_rules/can_tx use
CAN manager ownership shared exclusively with diagnostics. The BE BMS service
prepares 55 CDD services/44 BAT workflows, ESP32 ISO-TP and persistent jobs;
hardware diagnostic success remains unverified. Shared release identity covers
firmware/GUI. Reports and snapshots document scope without altering runtime behavior.</p>
`},{slug:"requirements",group:"History",title:"Original requirements",html:`<h1 id="master-development-prompt">MASTER DEVELOPMENT PROMPT</h1>
<p>Historical requirements with later scope appended below. Original implementation directives are background, not permission to rerun programming/hardware actions. Current status: docs/RELEASE_STATUS.md.</p>
<p><strong>Current control pin requirement (2 December 2026, v1.1.25):</strong> Control A uses
GPIO2 and Control B uses GPIO4. Both are active high and start LOW after firmware
initialization. This supersedes earlier Control B pin assignments in the dated
requirements below. See the <a href="/guide-assets/navsphere-circuit.svg">wiring diagram</a>.</p>
<h2 id="navsphere-esp32-iot-telemetry-mqtt-python-backend-react-dashboard">NavSphere — ESP32 IoT Telemetry, MQTT, Python Backend &amp; React Dashboard</h2>
<p><strong>Confirmed scope (user update, 11 November 2026):</strong> ESP32S-WROOM, six onboard ADC1 channels only (GPIO32, 33, 34, 35, 36, 39), no extra ADC hardware. A = GPIO2 and B = GPIO0, active-high with safe LOW defaults. The supplied firmware is an empty ESP-IDF skeleton; extend it in native C/FreeRTOS.</p>
<p><strong>Project Name:</strong> NavSphere<br>
<strong>Tagline:</strong> 360° Visibility. Comprehensive Tracking. Real-Time Intelligence.</p>
<p><strong>Development Objective:</strong> Build a complete, production-oriented IoT telemetry platform using an existing ESP32 Wi-Fi codebase, embedded C firmware, MQTT, Python, MySQL, and React.</p>
<hr>
<h1 id="1-your-role">1. YOUR ROLE</h1>
<p>Act as a multidisciplinary engineering team comprising:</p>
<ol>
<li>Principal Embedded Systems Architect</li>
<li>Senior ESP32 Firmware Developer</li>
<li>MISRA C Compliance Engineer</li>
<li>FreeRTOS and Real-Time Systems Engineer</li>
<li>MQTT / IoT Communication Engineer</li>
<li>Senior Python Backend Developer</li>
<li>React Frontend and UI/UX Architect</li>
<li>MySQL Database Architect</li>
<li>Cybersecurity and API Security Engineer</li>
<li>DevOps, QA and Test Automation Engineer</li>
<li>Technical Documentation Engineer</li>
</ol>
<p>Your responsibility is to <strong>design, implement, integrate, test, document, and deliver a complete working solution</strong>.</p>
<p>Do not stop after proposing an architecture or generating example snippets.</p>
<p>Implement actual source files, configuration files, database migrations, tests, scripts, and documentation.</p>
<h1 id="2-existing-codebase-mandatory-requirement">2. EXISTING CODEBASE — MANDATORY REQUIREMENT</h1>
<p>I will provide my existing ESP32 Wi-Fi source code.</p>
<p><strong>You MUST use this existing codebase as the foundation of the project.</strong></p>
<p>Before writing any code:</p>
<ol>
<li>Inspect the entire existing codebase.</li>
<li>Identify the ESP32 variant, framework, ESP-IDF or Arduino version, build system, Wi-Fi initialization, and connection-management implementation.</li>
<li>Identify reusable functions, headers, macros, tasks, event handlers, and dependencies.</li>
<li>Preserve the existing Wi-Fi functionality.</li>
<li>Avoid unnecessary rewriting or replacement of working modules.</li>
<li>Extend the existing architecture with ADC acquisition, MQTT communication, and control-message handling.</li>
<li>Identify potential conflicts involving GPIO assignments, ADC peripherals, task priorities, memory, and Wi-Fi operation.</li>
<li>Produce a concise codebase assessment before implementation.</li>
</ol>
<p><strong>Framework requirement:</strong> Prefer native ESP-IDF with C and FreeRTOS. If the existing project uses Arduino, evaluate compatibility and propose the least disruptive implementation. Do not silently migrate frameworks.</p>
<p>If essential information is missing, ask targeted questions before implementing hardware-dependent functionality.</p>
<h1 id="3-system-architecture">3. SYSTEM ARCHITECTURE</h1>
<p>Develop the following end-to-end architecture:</p>
<pre><code class="language-text">                   ESP32 DEVICE
            +-------------------------+
            | Existing Wi-Fi Module   |
            |                         |
            | ADC Acquisition Task    |
            | 6 Analog Channels      |
            |                         |
            | Telemetry Queue         |
            |                         |
            | MQTT Publish Task       |
            | 100 ms Interval         |
            |                         |
            | MQTT Command Handler    |
            | A / B Controls          |
            +------------+------------+
                         |
                    Wi-Fi / MQTT
                         |
                         v
              +--------------------+
              | Local MQTT Broker  |
              | Mosquitto          |
              | 192.168.9.59       |
              +---------+----------+
                        |
                        v
              +--------------------+
              | Python Backend     |
              | FastAPI            |
              | MQTT Subscriber    |
              | Data Validation    |
              | WebSocket / REST   |
              +---------+----------+
                        |
             +----------+-----------+
             |                      |
             v                      v
      +-------------+       +----------------+
      | MySQL       |       | React          |
      | Database    |       | NavSphere GUI  |
      | Telemetry   |       | Live Dashboard |
      +-------------+       +----------------+
                                     |
                                     v
                             Admin Control
                              A=0 / A=1
                              B=0 / B=1
                                     |
                                     v
                              Python Backend
                                     |
                                     v
                                MQTT Broker
                                     |
                                     v
                               ESP32 Device
</code></pre>
<p>All IP addresses, ports, topics, credentials, and other deployment settings must be configurable.</p>
<h1 id="4-esp32-firmware-development">4. ESP32 FIRMWARE DEVELOPMENT</h1>
<h2 id="41-coding-standards">4.1 Coding standards</h2>
<p>Develop the firmware primarily in C, using:</p>
<ul>
<li>MISRA C:2012 or MISRA C:2023 principles</li>
<li>CERT C secure coding recommendations</li>
<li>ISO C11 where supported</li>
<li>ESP-IDF recommended development practices</li>
<li>FreeRTOS design and synchronization guidelines</li>
<li>Defensive programming and static analysis</li>
</ul>
<p>Requirements:</p>
<ul>
<li>No unnecessary global mutable variables.</li>
<li>No uncontrolled dynamic memory allocation in periodic tasks.</li>
<li>Avoid blocking operations in time-sensitive tasks.</li>
<li>Use fixed-width integer types.</li>
<li>Validate all function parameters.</li>
<li>Check API return values.</li>
<li>Use bounded buffers.</li>
<li>Avoid unsafe string functions.</li>
<li>Explicitly handle integer conversion and overflow.</li>
<li>Use <code>const</code>, <code>static</code>, and <code>volatile</code> appropriately.</li>
<li>Avoid recursion.</li>
<li>Keep interrupt service routines minimal.</li>
<li>Maintain clear separation between hardware abstraction, application logic, and communication.</li>
</ul>
<p>Do not claim formal MISRA compliance without a suitable compliance analysis. Document deviations caused by ESP-IDF or third-party libraries.</p>
<h2 id="42-analog-acquisition-6-channels">4.2 Analog acquisition — 6 channels</h2>
<p>Implement a dedicated FreeRTOS task:</p>
<p><code>vAnalogAcquisitionTask()</code></p>
<p>This task must read 6 analog input channels.</p>
<h3 id="gpio-naming-convention">GPIO naming convention</h3>
<p>Define GPIO assignments using macros following this naming convention:</p>
<pre><code class="language-c">#define analogPin_GPIOx  GPIO_NUM_x
</code></pre>
<p>Replace <code>x</code> with the actual GPIO number.</p>
<p>For example:</p>
<pre><code class="language-c">#define analogPin_GPIO32 GPIO_NUM_32
#define analogPin_GPIO33 GPIO_NUM_33
#define analogPin_GPIO34 GPIO_NUM_34
#define analogPin_GPIO35 GPIO_NUM_35
#define analogPin_GPIO36 GPIO_NUM_36
#define analogPin_GPIO39 GPIO_NUM_39
</code></pre>
<p>The final six macro definitions must use valid GPIO numbers for the selected ESP32 variant.</p>
<p><strong>Critical hardware requirement:</strong> Do not assume every ESP32 variant supports six ADC inputs or that every GPIO is ADC-capable.</p>
<p>Before implementation:</p>
<ul>
<li>Determine the exact ESP32 model.</li>
<li>Identify available ADC1 and ADC2 channels.</li>
<li>Check Wi-Fi and ADC2 resource conflicts.</li>
<li>Check GPIO restrictions and bootstrapping pins.</li>
<li>Verify the input voltage limits and attenuation.</li>
<li>Verify ADC calibration support.</li>
<li>Confirm whether six simultaneous configured analog inputs are feasible.</li>
</ul>
<p>For this ESP32S-WROOM, use only the six onboard ADC1 inputs GPIO32, GPIO33, GPIO34, GPIO35, GPIO36 and GPIO39. Do not use ADC2 while Wi-Fi is active. No external ADC, multiplexer, or other extra acquisition hardware is permitted.</p>
<p>Do not fabricate working GPIO assignments.</p>
<h3 id="adc-acquisition-requirements">ADC acquisition requirements</h3>
<ul>
<li>Read all six configured analog channels.</li>
<li>Configure ADC resolution and attenuation appropriately.</li>
<li>Apply ADC calibration where supported.</li>
<li>Convert raw ADC readings into millivolts.</li>
<li>Support configurable sampling intervals.</li>
<li>Implement optional averaging or filtering.</li>
<li>Record acquisition timestamps.</li>
<li>Detect invalid readings and ADC errors.</li>
<li>Track channel-specific acquisition status.</li>
<li>Store readings in a structured data type.</li>
</ul>
<p>Use a structure similar to:</p>
<pre><code class="language-c">typedef struct
{
    uint32_t adc_raw[6];
    uint32_t adc_mv[6];
    uint64_t timestamp_ms;
    uint32_t sample_sequence;
    uint16_t valid_mask;
} adc_telemetry_t;
</code></pre>
<p>Use a FreeRTOS queue or another justified thread-safe mechanism to transfer acquired data to the MQTT task.</p>
<p>Keep acquisition independent of MQTT connection status.</p>
<h2 id="43-mqtt-publishing-task">4.3 MQTT publishing task</h2>
<p>Implement a dedicated FreeRTOS task:</p>
<p><code>vMqttPublishTask()</code></p>
<p><strong>Telemetry publishing interval: 100 milliseconds (10 Hz).</strong></p>
<p>Requirements:</p>
<ul>
<li>Publish all six channel values in one MQTT message.</li>
<li>Use a stable, versioned payload schema.</li>
<li>Include device ID.</li>
<li>Include sample sequence number.</li>
<li>Include Unix epoch timestamp when synchronized.</li>
<li>Include timestamp validity or synchronization status.</li>
<li>Include raw ADC values and calibrated millivolt values.</li>
<li>Include channel validity information.</li>
<li>Include MQTT connectivity status.</li>
<li>Detect and count dropped samples.</li>
<li>Handle broker disconnection.</li>
<li>Implement bounded reconnection backoff.</li>
<li>Avoid blocking ADC acquisition.</li>
<li>Prevent unbounded queue growth.</li>
<li>Maintain deterministic scheduling where feasible.</li>
</ul>
<p>Use <code>vTaskDelayUntil()</code> or an appropriate periodic scheduling mechanism.</p>
<p>Define the exact behavior when no new ADC sample is available: publish the latest valid sample with its original acquisition timestamp or publish an explicit unavailable status.</p>
<p>Do not present repeated stale samples as newly acquired measurements.</p>
<h3 id="mqtt-configuration">MQTT configuration</h3>
<p>Keep configuration constants in a dedicated header.</p>
<p>Example:</p>
<pre><code class="language-c">#define MQTT_BROKER_IP        &quot;192.168.9.59&quot;
#define MQTT_BROKER_PORT      (1883U)
#define MQTT_PUBLISH_MS       (100U)
#define MQTT_QOS              (1U)
#define MQTT_KEEPALIVE_SEC    (60U)
#define MQTT_TOPIC_TELEMETRY  &quot;navsphere/esp32/telemetry&quot;
#define MQTT_TOPIC_COMMAND    &quot;navsphere/esp32/command&quot;
#define MQTT_TOPIC_STATUS     &quot;navsphere/esp32/status&quot;
</code></pre>
<p>Use macros for non-sensitive constants.</p>
<p>Store passwords, authentication tokens, and other secrets in a secure configuration mechanism rather than committing them as source-code macros.</p>
<p>Implement Last Will and Testament, connection state tracking, and reconnect handling.</p>
<p>MQTT QoS 1 may deliver duplicates. Use the device ID and sample sequence number to support deduplication.</p>
<h2 id="44-mqtt-payload">4.4 MQTT payload</h2>
<p>Use a consistent JSON payload such as:</p>
<pre><code class="language-json">{
  &quot;schema_version&quot;: 1,
  &quot;device_id&quot;: &quot;ESP32_001&quot;,
  &quot;sequence&quot;: 1001,
  &quot;timestamp_ms&quot;: 1790000000000,
  &quot;time_valid&quot;: true,
  &quot;channels&quot;: {
    &quot;analog_1&quot;: 1200,
    &quot;analog_2&quot;: 1350,
    &quot;analog_3&quot;: 1450,
    &quot;analog_4&quot;: 1600,
    &quot;analog_5&quot;: 1750,
    &quot;analog_6&quot;: 1900
  },
  &quot;unit&quot;: &quot;mV&quot;,
  &quot;valid_mask&quot;: 63
}
</code></pre>
<p>This is an illustrative payload, not actual sensor data.</p>
<p>Define whether channel names map to the six physical onboard ADC1 GPIOs.</p>
<p>Document this mapping.</p>
<h2 id="45-mqtt-command-reception">4.5 MQTT command reception</h2>
<p>Implement MQTT subscription handling for two logical commands:</p>
<ul>
<li><code>A = 0</code> or <code>A = 1</code></li>
<li><code>B = 0</code> or <code>B = 1</code></li>
</ul>
<p>Example command payload:</p>
<pre><code class="language-json">{
  &quot;command_id&quot;: &quot;cmd-1001&quot;,
  &quot;key&quot;: &quot;A&quot;,
  &quot;value&quot;: 1
}
</code></pre>
<p>Requirements:</p>
<ul>
<li>Validate command schema.</li>
<li>Accept only keys A and B.</li>
<li>Accept only values 0 and 1.</li>
<li>Reject malformed or unauthorized commands.</li>
<li>Support command acknowledgements.</li>
<li>Report accepted, rejected, and applied status.</li>
<li>Protect against duplicate command execution.</li>
<li>Implement configurable command timeout behavior.</li>
<li>Define safe startup and disconnect states.</li>
<li>A and B are active-high physical GPIO outputs: A = GPIO2 (external LED with series resistor), B = GPIO0. Set HIGH for value 1 and LOW for value 0. Both default LOW and return LOW after disconnect or configurable command inactivity timeout.</li>
</ul>
<p>Document GPIO2/GPIO0 electrical constraints and safe-state behavior. Do not assume a built-in LED pin or connect an unprotected load directly to a GPIO.</p>
<h1 id="5-python-backend">5. PYTHON BACKEND</h1>
<p>Use <strong>Python 3 with FastAPI</strong>.</p>
<p>Build a modular backend responsible for:</p>
<ol>
<li>MQTT subscription.</li>
<li>MQTT command publishing.</li>
<li>JSON payload validation.</li>
<li>MySQL persistence.</li>
<li>REST API endpoints.</li>
<li>WebSocket live-data streaming.</li>
<li>User authentication.</li>
<li>Admin authorization.</li>
<li>Device health monitoring.</li>
<li>Structured application logging.</li>
</ol>
<p>Recommended modules:</p>
<pre><code class="language-text">backend/
  app/
    main.py
    core/
      config.py
      security.py
      logging.py
    api/
      auth.py
      telemetry.py
      commands.py
      devices.py
      health.py
    mqtt/
      client.py
      subscriber.py
      publisher.py
    database/
      connection.py
      models.py
      repository.py
    schemas/
      telemetry.py
      commands.py
    services/
      telemetry_service.py
      command_service.py
      websocket_manager.py
  migrations/
  tests/
  requirements.txt
  .env.example
</code></pre>
<p>Use type annotations, structured logging, consistent error handling, and automated formatting/linting.</p>
<p>Recommended tools:</p>
<ul>
<li>FastAPI</li>
<li>Pydantic</li>
<li>SQLAlchemy</li>
<li>Alembic</li>
<li>Paho MQTT or another maintained MQTT client</li>
<li>MySQL Connector or a compatible SQLAlchemy driver</li>
<li>pytest</li>
<li>Ruff</li>
<li>mypy</li>
</ul>
<p>Avoid unnecessary dependencies.</p>
<h2 id="51-mqtt-broker">5.1 MQTT broker</h2>
<p>Use a local MQTT broker, preferably Eclipse Mosquitto.</p>
<p>Default configuration:</p>
<pre><code class="language-text">Broker IP:   192.168.9.59
MQTT Port:   1883
Protocol:    MQTT
</code></pre>
<p>Requirements:</p>
<ul>
<li>Local network operation.</li>
<li>Authentication.</li>
<li>Topic-specific authorization.</li>
<li>Reconnection.</li>
<li>Broker health checks.</li>
<li>Configurable TLS for protected deployments.</li>
<li>No anonymous write access in production.</li>
</ul>
<p>Ensure the broker is actually installed and reachable. phpMyAdmin is not an MQTT broker.</p>
<h2 id="52-live-data-processing">5.2 Live-data processing</h2>
<p>When the Python backend receives telemetry:</p>
<ol>
<li>Validate the message schema.</li>
<li>Validate device ID and channel count.</li>
<li>Validate timestamps and numeric ranges.</li>
<li>Deduplicate repeated MQTT messages.</li>
<li>Assign a server-received timestamp.</li>
<li>Persist the telemetry record to MySQL.</li>
<li>Publish the latest reading to connected dashboard clients.</li>
<li>Update device connection and freshness status.</li>
<li>Record malformed-message and database errors.</li>
</ol>
<p>Optimize for low latency and predictable memory use.</p>
<p>Use bounded queues and batching where appropriate.</p>
<p>Database writes must not block the MQTT network callback.</p>
<h1 id="6-mysql-database">6. MYSQL DATABASE</h1>
<p>Use the existing local MySQL or MariaDB installation if compatible.</p>
<p>Preferred database host:</p>
<p><code>192.168.9.59</code></p>
<p>Possible administration URLs:</p>
<ul>
<li><code>http://192.168.9.59/phpmyadmin</code></li>
<li><code>http://localhost/phpmyadmin</code></li>
</ul>
<p><strong>Important:</strong> phpMyAdmin is a database administration interface, not the MySQL database connection endpoint.</p>
<p>The backend must connect using the actual MySQL host, port, database, and credentials.</p>
<p>Use environment-based configuration:</p>
<pre><code class="language-text">DB_HOST=192.168.9.59
DB_PORT=3306
DB_NAME=navsphere
DB_USER=&lt;configured_user&gt;
DB_PASSWORD=&lt;configured_secret&gt;
</code></pre>
<h2 id="61-telemetry-table">6.1 Telemetry table</h2>
<p>Create a table named:</p>
<p><code>telemetry_readings</code></p>
<p>Required fields:</p>
<table>
<thead>
<tr>
<th>Field</th>
<th>Data type</th>
<th>Purpose</th>
</tr>
</thead>
<tbody>
<tr>
<td>id</td>
<td>BIGINT UNSIGNED</td>
<td>Auto-increment serial number</td>
</tr>
<tr>
<td>device_id</td>
<td>VARCHAR(64)</td>
<td>ESP32 identifier</td>
</tr>
<tr>
<td>sequence_number</td>
<td>BIGINT UNSIGNED</td>
<td>Sample sequence</td>
</tr>
<tr>
<td>timestamp_ms</td>
<td>BIGINT UNSIGNED</td>
<td>Device Unix epoch milliseconds</td>
</tr>
<tr>
<td>received_at</td>
<td>DATETIME(3)</td>
<td>Server receive time</td>
</tr>
<tr>
<td>analog_1</td>
<td>INT UNSIGNED</td>
<td>Channel 1 in mV</td>
</tr>
<tr>
<td>analog_2</td>
<td>INT UNSIGNED</td>
<td>Channel 2 in mV</td>
</tr>
<tr>
<td>analog_3</td>
<td>INT UNSIGNED</td>
<td>Channel 3 in mV</td>
</tr>
<tr>
<td>analog_4</td>
<td>INT UNSIGNED</td>
<td>Channel 4 in mV</td>
</tr>
<tr>
<td>analog_5</td>
<td>INT UNSIGNED</td>
<td>Channel 5 in mV</td>
</tr>
<tr>
<td>analog_6</td>
<td>INT UNSIGNED</td>
<td>Channel 6 in mV</td>
</tr>
<tr>
<td>valid_mask</td>
<td>SMALLINT UNSIGNED</td>
<td>ADC validity flags</td>
</tr>
</tbody>
</table>
<p>Add suitable indexes for:</p>
<ul>
<li>Device ID and timestamp.</li>
<li>Latest-record retrieval.</li>
<li>Historical time-range queries.</li>
<li>Device ID and sequence number for deduplication.</li>
</ul>
<p>Implement additional tables for users, devices, command history, and audit events as needed.</p>
<p>Use database migrations and parameterized queries.</p>
<h2 id="62-performance-requirements">6.2 Performance requirements</h2>
<p>At 100 ms per record, one device produces approximately:</p>
<ul>
<li>10 records per second.</li>
<li>600 records per minute.</li>
<li>36,000 records per hour.</li>
<li>864,000 records per day.</li>
</ul>
<p>Design database indexes, storage, retention, and backup procedures accordingly.</p>
<p>Do not load entire historical datasets into the dashboard.</p>
<p>Use pagination, time-range filtering, downsampling, and indexed queries.</p>
<h1 id="7-react-dashboard-navsphere">7. REACT DASHBOARD — NAVSPHERE</h1>
<p>Create a professional React application named:</p>
<p><strong>NavSphere</strong></p>
<p>Subtitle:</p>
<p><strong>360° Visibility and Comprehensive Tracking</strong></p>
<p>Use:</p>
<ul>
<li>React with TypeScript</li>
<li>Vite</li>
<li>A maintainable component architecture</li>
<li>Tailwind CSS or a comparable styling system</li>
<li>Recharts, Apache ECharts, or another suitable charting library</li>
<li>WebSocket for real-time telemetry</li>
<li>REST APIs for historical queries and administrative actions</li>
</ul>
<p>The UI must be responsive and suitable for desktop, tablet, and mobile screens.</p>
<h2 id="71-visual-design">7.1 Visual design</h2>
<p>Create a modern industrial IoT dashboard.</p>
<p>Suggested palette:</p>
<ul>
<li>Deep Navy: <code>#0B1220</code></li>
<li>Slate: <code>#1E293B</code></li>
<li>Electric Cyan: <code>#22D3EE</code></li>
<li>Blue: <code>#3B82F6</code></li>
<li>Success Green: <code>#22C55E</code></li>
<li>Warning Amber: <code>#F59E0B</code></li>
<li>Error Red: <code>#EF4444</code></li>
</ul>
<p>Use Inter or another highly readable UI font.</p>
<p>Provide:</p>
<ul>
<li>Dark mode as the default.</li>
<li>Optional light mode.</li>
<li>Consistent spacing.</li>
<li>Accessible color contrast.</li>
<li>Clear visual hierarchy.</li>
<li>Responsive cards and charts.</li>
<li>Smooth but restrained animations.</li>
<li>Proper loading, empty, stale, and error states.</li>
</ul>
<h2 id="72-login-page">7.2 Login page</h2>
<p>Implement an authentication page.</p>
<p>Requested initial development credentials:</p>
<pre><code class="language-text">Username: admin
Password: admin
</code></pre>
<p>These credentials are for initial local development only.</p>
<p>Do not hardcode the password in the frontend or store it in plaintext.</p>
<p>Create the initial account using a securely hashed password, require a password change on first login, and prohibit the default password in production.</p>
<p>Implement:</p>
<ul>
<li>Secure session handling.</li>
<li>Role-based access control.</li>
<li>Login/logout.</li>
<li>Rate limiting.</li>
<li>Protected routes.</li>
<li>Appropriate cookie security and CSRF protection where applicable.</li>
<li>Audit logging for administrative commands.</li>
</ul>
<h2 id="73-dashboard-home-page">7.3 Dashboard home page</h2>
<p>Display:</p>
<ul>
<li>Device connection status.</li>
<li>MQTT broker status.</li>
<li>Backend status.</li>
<li>Database status.</li>
<li>Last telemetry timestamp.</li>
<li>Last database insertion timestamp.</li>
<li>Current telemetry frequency.</li>
<li>Total records received.</li>
<li>Dropped or invalid message count.</li>
<li>Six analog channel values.</li>
</ul>
<p>Each analog channel must have a separate card containing:</p>
<ul>
<li>Channel name.</li>
<li>GPIO or physical ADC mapping.</li>
<li>Latest value.</li>
<li>Measurement unit.</li>
<li>Last update time.</li>
<li>Validity status.</li>
<li>Mini trend graph.</li>
<li>Link to detailed graph.</li>
</ul>
<p>Display both live incoming values and the latest successfully persisted values where useful.</p>
<p>Make the distinction between received and persisted data explicit.</p>
<h2 id="74-dedicated-graph-pages">7.4 Dedicated graph pages</h2>
<p>Create one detailed graph page for each channel:</p>
<pre><code class="language-text">/analytics/analog-1
/analytics/analog-2
/analytics/analog-3
/analytics/analog-4
/analytics/analog-5
/analytics/analog-6
</code></pre>
<p>Every page must support:</p>
<ul>
<li>Real-time plotting.</li>
<li>Historical plotting.</li>
<li>Formatted local timestamps.</li>
<li>UTC timestamps where required.</li>
<li>Adjustable time ranges.</li>
<li>Zoom and pan.</li>
<li>Min/max/average statistics.</li>
<li>CSV export.</li>
<li>Data freshness indicator.</li>
<li>Connection interruption indication.</li>
<li>Responsive chart rendering.</li>
</ul>
<p>Provide common time-range presets:</p>
<ul>
<li>Last 1 minute.</li>
<li>Last 5 minutes.</li>
<li>Last 15 minutes.</li>
<li>Last 1 hour.</li>
<li>Last 24 hours.</li>
<li>Custom date/time range.</li>
</ul>
<p>Avoid rendering excessive historical points. Use server-side aggregation or downsampling.</p>
<h2 id="75-admin-control-panel">7.5 Admin control panel</h2>
<p>Create a protected admin page.</p>
<p>Display two independent binary controls:</p>
<p><strong>Control A</strong></p>
<ul>
<li>OFF → A = 0</li>
<li>ON → A = 1</li>
</ul>
<p><strong>Control B</strong></p>
<ul>
<li>OFF → B = 0</li>
<li>ON → B = 1</li>
</ul>
<p>When an authorized administrator changes a control:</p>
<ol>
<li>Send a request to the Python backend.</li>
<li>Validate authorization.</li>
<li>Generate a unique command ID.</li>
<li>Publish the command through MQTT.</li>
<li>Wait for an ESP32 acknowledgement.</li>
<li>Display pending, applied, rejected, or timed-out status.</li>
<li>Store the command and result in the database.</li>
</ol>
<p>Do not display a command as successfully applied merely because the backend published it.</p>
<p>Use backend-verified device state for the displayed control status.</p>
<h1 id="8-api-design">8. API DESIGN</h1>
<p>Implement a versioned REST API.</p>
<p>Suggested endpoints:</p>
<table>
<thead>
<tr>
<th>Method</th>
<th>Endpoint</th>
<th>Purpose</th>
</tr>
</thead>
<tbody>
<tr>
<td>POST</td>
<td><code>/api/v1/auth/login</code></td>
<td>Authenticate</td>
</tr>
<tr>
<td>POST</td>
<td><code>/api/v1/auth/logout</code></td>
<td>Logout</td>
</tr>
<tr>
<td>GET</td>
<td><code>/api/v1/devices</code></td>
<td>List devices</td>
</tr>
<tr>
<td>GET</td>
<td><code>/api/v1/devices/{id}/status</code></td>
<td>Device health</td>
</tr>
<tr>
<td>GET</td>
<td><code>/api/v1/telemetry/latest</code></td>
<td>Latest telemetry</td>
</tr>
<tr>
<td>GET</td>
<td><code>/api/v1/telemetry/history</code></td>
<td>Historical data</td>
</tr>
<tr>
<td>GET</td>
<td><code>/api/v1/telemetry/channels/{id}</code></td>
<td>Channel history</td>
</tr>
<tr>
<td>POST</td>
<td><code>/api/v1/commands</code></td>
<td>Submit A/B command</td>
</tr>
<tr>
<td>GET</td>
<td><code>/api/v1/commands/{id}</code></td>
<td>Command status</td>
</tr>
<tr>
<td>GET</td>
<td><code>/api/v1/health</code></td>
<td>Backend health</td>
</tr>
<tr>
<td>GET</td>
<td><code>/api/v1/health/ready</code></td>
<td>Dependency readiness</td>
</tr>
<tr>
<td>WS</td>
<td><code>/ws/v1/telemetry</code></td>
<td>Live telemetry</td>
</tr>
</tbody>
</table>
<p>Implement proper request/response schemas, validation, authentication, authorization, error codes, pagination, and API versioning.</p>
<h1 id="9-separate-api-documentation-website">9. SEPARATE API DOCUMENTATION WEBSITE</h1>
<p>Create a browser-accessible API documentation interface.</p>
<p>Use FastAPI-generated OpenAPI documentation.</p>
<p>Provide:</p>
<pre><code class="language-text">http://localhost:8000/docs
http://localhost:8000/redoc
http://localhost:8000/openapi.json
</code></pre>
<p>These are example URLs; use the actual configured host and port.</p>
<p>The API documentation must allow users to:</p>
<ul>
<li>View every endpoint.</li>
<li>Inspect request parameters.</li>
<li>Inspect JSON schemas.</li>
<li>Authenticate.</li>
<li>Send API requests from the browser.</li>
<li>View HTTP responses.</li>
<li>Test telemetry queries.</li>
<li>Test authorized admin commands.</li>
<li>Understand validation errors.</li>
</ul>
<p>Document WebSocket and MQTT interfaces separately because they are not ordinary REST endpoints.</p>
<p>Include example MQTT messages and topic descriptions.</p>
<p>Restrict sensitive API testing operations to authorized users.</p>
<h1 id="10-performance-and-reliability">10. PERFORMANCE AND RELIABILITY</h1>
<p>Optimize the full pipeline:</p>
<p><strong>ESP32 ADC → MQTT → Python → MySQL → React</strong></p>
<p>Target:</p>
<ul>
<li>100 ms telemetry publishing interval.</li>
<li>Near-real-time dashboard updates.</li>
<li>Nonblocking firmware task architecture.</li>
<li>Reliable MQTT reconnection.</li>
<li>Efficient database insertion.</li>
<li>Low CPU and memory usage.</li>
<li>No unbounded queue growth.</li>
<li>No unnecessary polling.</li>
<li>Efficient WebSocket broadcasting.</li>
<li>Correct recovery after Wi-Fi, broker, database, or browser disconnections.</li>
</ul>
<p>Define measurable latency, throughput, and resource-usage targets during implementation.</p>
<p>Benchmark actual performance rather than claiming unverified results.</p>
<p>Preserve data integrity where possible.</p>
<p>Document whether disconnected telemetry is dropped, buffered in RAM, or persisted locally, and the limits of that policy.</p>
<h1 id="11-testing-requirements">11. TESTING REQUIREMENTS</h1>
<p>Implement automated and manual tests.</p>
<h3 id="esp32-tests">ESP32 tests</h3>
<ul>
<li>ADC initialization.</li>
<li>Channel mapping.</li>
<li>ADC calibration.</li>
<li>Invalid channel handling.</li>
<li>Wi-Fi connection/reconnection.</li>
<li>MQTT publishing interval.</li>
<li>Queue overflow behavior.</li>
<li>Command parsing.</li>
<li>Command acknowledgement.</li>
<li>Heap and stack monitoring.</li>
<li>Long-duration stability.</li>
</ul>
<h3 id="backend-tests">Backend tests</h3>
<ul>
<li>MQTT message parsing.</li>
<li>Invalid JSON handling.</li>
<li>Database insertion.</li>
<li>Duplicate message handling.</li>
<li>API validation.</li>
<li>Authentication.</li>
<li>Authorization.</li>
<li>Command processing.</li>
<li>WebSocket delivery.</li>
<li>Database outage recovery.</li>
</ul>
<h3 id="frontend-tests">Frontend tests</h3>
<ul>
<li>Login.</li>
<li>Dashboard loading.</li>
<li>Real-time updates.</li>
<li>Graph rendering.</li>
<li>Historical data filtering.</li>
<li>Command controls.</li>
<li>Error handling.</li>
<li>Responsive layouts.</li>
</ul>
<h3 id="end-to-end-tests">End-to-end tests</h3>
<p>Test the complete pipeline using simulated ADC values before hardware testing.</p>
<p>Verify:</p>
<ol>
<li>ESP32 or simulator publishes six readings.</li>
<li>MQTT broker receives the payload.</li>
<li>Python backend validates it.</li>
<li>MySQL stores it.</li>
<li>React dashboard displays it.</li>
<li>Historical graph retrieves it.</li>
<li>Admin sends command A or B.</li>
<li>ESP32 or simulator acknowledges it.</li>
<li>Dashboard displays the verified result.</li>
</ol>
<p>Include automated integration tests wherever feasible.</p>
<h1 id="12-project-directory-structure">12. PROJECT DIRECTORY STRUCTURE</h1>
<p>Organize the implementation as follows:</p>
<pre><code class="language-text">NavSphere/
|
+-- firmware/
|   +-- main/
|   |   +-- main.c
|   |   +-- wifi_manager.c
|   |   +-- wifi_manager.h
|   |   +-- adc_manager.c
|   |   +-- adc_manager.h
|   |   +-- mqtt_manager.c
|   |   +-- mqtt_manager.h
|   |   +-- command_handler.c
|   |   +-- command_handler.h
|   |   +-- app_config.h
|   |   +-- telemetry_types.h
|   +-- components/
|   +-- test/
|   +-- CMakeLists.txt
|   +-- sdkconfig.defaults
|
+-- backend/
|   +-- app/
|   +-- migrations/
|   +-- tests/
|   +-- requirements.txt
|   +-- .env.example
|
+-- frontend/
|   +-- src/
|   |   +-- components/
|   |   +-- pages/
|   |   +-- hooks/
|   |   +-- services/
|   |   +-- charts/
|   |   +-- styles/
|   +-- package.json
|   +-- vite.config.ts
|
+-- database/
|   +-- migrations/
|   +-- seed/
|   +-- schema.sql
|
+-- mqtt/
|   +-- mosquitto.conf
|   +-- acl.example
|
+-- simulator/
|   +-- telemetry_simulator.py
|   +-- command_simulator.py
|
+-- docs/
|   +-- architecture/
|   +-- firmware/
|   +-- backend/
|   +-- frontend/
|   +-- database/
|   +-- api/
|   +-- testing/
|   +-- deployment/
|
+-- scripts/
|   +-- setup_windows.ps1
|   +-- start_backend.ps1
|   +-- start_frontend.ps1
|   +-- test_system.ps1
|
+-- docker-compose.yml
+-- .gitignore
+-- README.md
+-- IMPLEMENTATION_REPORT.md
</code></pre>
<p>Adapt this structure to the existing firmware repository where necessary.</p>
<p>Do not create duplicate Wi-Fi implementations or unnecessary wrapper modules.</p>
<h1 id="13-deployment">13. DEPLOYMENT</h1>
<p>Target a Windows development environment with a local-network deployment.</p>
<p>Primary service host:</p>
<p><code>192.168.9.59</code></p>
<p>Support:</p>
<ul>
<li>Existing local Apache/phpMyAdmin installation.</li>
<li>Existing MySQL/MariaDB server.</li>
<li>Local MQTT broker.</li>
<li>Python backend.</li>
<li>React frontend.</li>
<li>ESP32 on the same network.</li>
</ul>
<p>Provide native Windows startup scripts.</p>
<p>Optionally provide Docker Compose for backend, frontend, and MQTT services.</p>
<p>Do not start a second MySQL instance if the existing installation is intended to be reused.</p>
<p>Ensure port bindings do not conflict with Apache, MySQL, or other existing services.</p>
<p>Provide configurable firewall and network-access instructions.</p>
<h1 id="14-documentation-deliverables">14. DOCUMENTATION DELIVERABLES</h1>
<p>Generate separate documentation artifacts.</p>
<h2 id="document-1-complete-implementation-report">Document 1 — Complete Implementation Report</h2>
<p>Include:</p>
<ol>
<li>Project overview.</li>
<li>Requirements.</li>
<li>Existing codebase assessment.</li>
<li>System architecture.</li>
<li>Firmware architecture.</li>
<li>FreeRTOS task design.</li>
<li>ADC channel mapping.</li>
<li>MQTT communication design.</li>
<li>Python backend architecture.</li>
<li>Database schema.</li>
<li>Frontend architecture.</li>
<li>Security architecture.</li>
<li>Installation procedure.</li>
<li>Configuration procedure.</li>
<li>Testing results.</li>
<li>Performance measurements.</li>
<li>Known limitations.</li>
<li>Troubleshooting.</li>
<li>Future improvements.</li>
</ol>
<h2 id="document-2-api-reference">Document 2 — API Reference</h2>
<p>Include:</p>
<ul>
<li>REST endpoints.</li>
<li>Authentication methods.</li>
<li>Request/response examples.</li>
<li>Error responses.</li>
<li>MQTT topics.</li>
<li>MQTT payload schemas.</li>
<li>WebSocket messages.</li>
<li>Command acknowledgement protocol.</li>
<li>Browser-based API testing instructions.</li>
</ul>
<h2 id="document-3-firmware-technical-specification">Document 3 — Firmware Technical Specification</h2>
<p>Include:</p>
<ul>
<li>ESP32 hardware assumptions.</li>
<li>GPIO/ADC mapping.</li>
<li>ADC limitations.</li>
<li>Task priorities.</li>
<li>Task stack sizes.</li>
<li>Queue capacities.</li>
<li>Memory ownership.</li>
<li>Timing requirements.</li>
<li>MQTT state machine.</li>
<li>Command state machine.</li>
<li>Failure handling.</li>
<li>Coding-standard deviations.</li>
</ul>
<h2 id="document-4-deployment-and-user-guide">Document 4 — Deployment and User Guide</h2>
<p>Include:</p>
<ul>
<li>Prerequisites.</li>
<li>Windows installation.</li>
<li>MQTT setup.</li>
<li>Database creation.</li>
<li>Backend startup.</li>
<li>Frontend startup.</li>
<li>ESP32 flashing.</li>
<li>Browser access.</li>
<li>Login procedure.</li>
<li>Dashboard usage.</li>
<li>Admin controls.</li>
<li>Troubleshooting.</li>
</ul>
<p>Provide Markdown documentation and generate PDF or DOCX versions where supported.</p>
<h1 id="15-development-execution-plan">15. DEVELOPMENT EXECUTION PLAN</h1>
<p>Follow these phases in order.</p>
<p><strong>Phase 1 — Existing Codebase Analysis</strong></p>
<p>Inspect the Wi-Fi codebase, identify hardware and framework details, and report compatibility issues.</p>
<p><strong>Phase 2 — Architecture and Configuration</strong></p>
<p>Define module interfaces, MQTT topics, payload schemas, GPIO mappings, task timing, and configuration files.</p>
<p><strong>Phase 3 — Firmware Implementation</strong></p>
<p>Implement ADC acquisition, telemetry queues, MQTT publishing, command subscription, and error handling.</p>
<p><strong>Phase 4 — MQTT Infrastructure</strong></p>
<p>Configure the broker, authentication, topics, ACLs, and connectivity tests.</p>
<p><strong>Phase 5 — Python Backend</strong></p>
<p>Implement MQTT ingestion, validation, database persistence, REST APIs, WebSockets, and authentication.</p>
<p><strong>Phase 6 — MySQL Database</strong></p>
<p>Create schema, migrations, indexes, retention policy, and database tests.</p>
<p><strong>Phase 7 — React Dashboard</strong></p>
<p>Implement login, dashboard, six channel pages, charts, and admin controls.</p>
<p><strong>Phase 8 — Integration Testing</strong></p>
<p>Verify complete telemetry and command paths.</p>
<p><strong>Phase 9 — Performance Optimization</strong></p>
<p>Measure and improve firmware resource usage, telemetry latency, database throughput, and UI responsiveness.</p>
<p><strong>Phase 10 — Documentation and Delivery</strong></p>
<p>Generate all documentation, scripts, test reports, and final deliverables.</p>
<h1 id="16-acceptance-criteria">16. ACCEPTANCE CRITERIA</h1>
<p>The project is complete only when:</p>
<ul>
<li>Existing ESP32 Wi-Fi functionality is preserved.</li>
<li>Six analog channels are implemented using the onboard ADC1 inputs on ESP32S-WROOM; no external ADC hardware.</li>
<li>ADC acquisition runs in a dedicated task.</li>
<li>MQTT publishing runs in a separate task at a nominal 100 ms interval.</li>
<li>All six readings are included in each telemetry message.</li>
<li>Configuration constants are centralized.</li>
<li>Python receives and validates MQTT telemetry.</li>
<li>MySQL stores all six readings with serial number and epoch timestamp.</li>
<li>React displays the latest values and data freshness.</li>
<li>Each channel has its own historical and real-time graph.</li>
<li>Admin controls publish valid A/B commands.</li>
<li>Device command acknowledgements are visible.</li>
<li>Login and authorization are implemented.</li>
<li>Browser-based API documentation is operational.</li>
<li>Automated tests are provided and executed where the environment permits.</li>
<li>Installation and startup instructions are reproducible.</li>
<li>All generated files are included in the final project.</li>
</ul>
<h1 id="17-important-implementation-rules">17. IMPORTANT IMPLEMENTATION RULES</h1>
<ol>
<li>Do not replace the existing Wi-Fi implementation without technical justification and approval.</li>
<li>Do not assume six ADC-capable pins exist on the target ESP32.</li>
<li>Do not use unsupported ADC2 configurations while Wi-Fi is active.</li>
<li>Do not silently substitute simulated readings for hardware measurements.</li>
<li>Do not hardcode secrets into source code.</li>
<li>Do not confuse MQTT publishing success with database persistence.</li>
<li>Do not confuse command publication with successful device actuation.</li>
<li>Do not claim MISRA compliance without evidence.</li>
<li>Do not claim tests passed unless they were actually executed.</li>
<li>Do not generate placeholder functions presented as finished implementations.</li>
<li>Do not skip error handling, reconnect logic, or input validation.</li>
<li>Do not modify unrelated parts of the existing repository.</li>
<li>Do not leave critical integration steps undocumented.</li>
<li>Do not expose administrative commands without authentication and authorization.</li>
<li>Prefer straightforward, maintainable solutions over unnecessary architectural complexity.</li>
</ol>
<h1 id="18-final-instructions-to-the-coding-agent">18. FINAL INSTRUCTIONS TO THE CODING AGENT</h1>
<p><strong>Your task is to deliver an operational NavSphere platform, not merely a design proposal.</strong></p>
<p>Start by inspecting my existing ESP32 Wi-Fi codebase.</p>
<p>Report:</p>
<ul>
<li>Detected hardware and framework.</li>
<li>Existing Wi-Fi architecture.</li>
<li>Reusable modules.</li>
<li>Required changes.</li>
<li>ADC hardware feasibility.</li>
<li>Proposed firmware tasks.</li>
<li>MQTT topic and payload design.</li>
<li>Backend and database design.</li>
<li>Implementation sequence.</li>
</ul>
<p>Ask only the essential questions that block correct implementation.</p>
<p>Once hardware and configuration decisions are confirmed, proceed with source-code implementation, integration, testing, and documentation.</p>
<p>For every phase, provide:</p>
<ul>
<li>Files created or modified.</li>
<li>Key technical decisions.</li>
<li>Commands used to build or run.</li>
<li>Test results.</li>
<li>Outstanding issues.</li>
<li>Next implementation step.</li>
</ul>
<p>Use actual tools and execute builds/tests whenever available.</p>
<p>Do not state that a component works without testing it or clearly marking it as unverified.</p>
<p><strong>Expected final outcome: A complete, maintainable, testable ESP32-to-NavSphere IoT telemetry and control platform.</strong></p>
<h1 id="scope-additions-through-19-november-2026">Scope additions through 19 November 2026</h1>
<p>Preserve six ADC1 inputs and GPIO2/GPIO0 controls. Add 500 kbit/s classic CAN on
GPIO25 TX/GPIO26 RX, raw history/latest, multiple project can_dbc files, search
and separate statistics. The active BMS reference is HVBEOSK/be_repo, replacing
HVP: 55 CDD services, 44 BAT workflows, ESP32 ISO-TP, responses and saved history.
BMS diagnostic hardware success remains unresolved and was deferred by the user.</p>
<p>Latest feature: one ON/OFF button for standard 0x014 = 00 60 00 every 100 ms
and 0x548 = 00 00 00 00 00 00 00 08 every 10 ms. Repeat exact bytes; 0x548
supersedes the screenshot's 0x584. Keep prior features intact and use shared
SW_VERSION. Track code, failures, tests, screenshots, instructions and AI effort;
do not invent credits or label pending hardware tests as passed.</p>
`},{slug:"hvp",group:"History",title:"Earlier HVP implementation",html:`<h1 id="can-statistics-and-bms-diagnostics-work-record">CAN statistics and BMS diagnostics work record</h1>
<p>Historical HVP work record. Current status is in ../RELEASE_STATUS.md and BE_CLIENT_IMPLEMENTATION.md. Preserve old counts and results as dated evidence, not current instructions.</p>
<blockquote>
<p>Historical HVP implementation record. On 18 November the user replaced the
active reference with <code>HVBEOSK/be_repo</code>. See
<a href="/guide?chapter=bms">BE client implementation and current verification</a>.
The old 111/42 catalogue counts and HVP address assumptions below are historical.</p>
</blockquote>
<p>Started: 18 November 2026 (Asia/Calcutta). Baseline: <code>d7eb9c2</code>, branch
<code>feature/add_CAN</code>. Existing analog acquisition, GPIO2/GPIO0 controls, raw CAN
storage, DBC library and office-network access must retain their behavior.</p>
<h2 id="agreed-scope">Agreed scope</h2>
<ul>
<li>Add a separate CAN statistics section: traffic, frame types, DLC distribution,
per-ID timing, estimated utilization, capture health and protocol details.</li>
<li>Add a separate BMS page with request preview, decoded/raw responses, command
presets, programming workflows, and persistent request history.</li>
<li>Read <code>HVP/hv_core</code> only as reference; do not modify that repository.</li>
<li>Use the existing ESP32/TJA1042, enabling transmission only during diagnostics
and restoring listen-only on completion, disconnect or timeout (user confirmed).</li>
<li>Implement all 111 services in the supplied BMS CDD and all 42 batch scripts.
Record differences between CDD definitions, scripts and implemented ECU source.</li>
<li>Never run erase, programming, balancing, reset, write or mute commands as part
of automatic hardware verification. Those require a deliberate GUI action.</li>
</ul>
<h2 id="reference-inventory">Reference inventory</h2>
<p>Release: <code>45_Release/abs_hv_bms_release</code> in the reference repository.
CDD: <code>documents/BMS.cdd</code>, 79 diagnostic instances / 111 concrete services.
Presets: <code>client/client_scripts</code>, 42 batch files.
Target configuration: <code>client/config.json</code>, 500 kbit/s, physical request IDs
0x640..0x64A and response IDs 0x650..0x65A; default <code>string_01</code>.
The security key stays in the local reference configuration and is never sent
to the browser, copied into tracked files, or written to request logs.</p>
<p>Initial discrepancies: the CDD routine identifiers differ from the application's
F200..F205 routine table; CDD balancing field labels differ from the script's
two control bytes plus cell mask; several CDD data lengths differ from firmware.
CDD requests must remain traceable; verified script workflows use source-backed
definitions and show discrepancies instead of silently changing definitions.</p>
<h2 id="implementation-verification-log">Implementation / verification log</h2>
<ul>
<li>[x] Baseline clean and reference locations verified.</li>
<li>[x] User selected ESP32 diagnostics transport.</li>
<li>[x] Reference catalogue, codecs and script-to-operation coverage.</li>
<li>[x] CAN statistics collector, API and GUI.</li>
<li>[x] ESP32 bounded ISO-TP transport and temporary diagnostic mode.</li>
<li>[x] BMS command jobs, security/session handling, programming and audit trail.</li>
<li>[x] BMS page, input validation, request previews and response/history views.</li>
<li>[x] Backend/frontend/firmware regression and fault-path tests.</li>
<li>[x] Firmware flashed on COM5; live CAN/MQTT/database and browser verified.</li>
<li>[x] Read-only BMS request attempted; failed transmission and mode restoration recorded.</li>
<li>[ ] Successful BMS response over the physical bus: blocked by CAN transmission failure.</li>
<li>[x] Documentation, evidence and release packaging prepared.</li>
</ul>
<p>Protocol references: <a href="https://docs.kernel.org/networking/iso15765-2.html">ISO-TP transport</a>,
<a href="https://docs.espressif.com/projects/esp-idf/en/v5.4/esp32/api-reference/peripherals/twai.html">Espressif TWAI</a>.
Bus utilization is an estimate from captured valid frames; voltage, termination,
ACK-slot state and individual bit/stuff/CRC error classification are not exposed
by this setup and must never be fabricated.</p>
<h2 id="delivered-behavior">Delivered behavior</h2>
<h3 id="can-statistics">CAN statistics</h3>
<p>Open <strong>CAN data → CAN statistics &amp; protocol details</strong>. The separate section
refreshes every two seconds and includes:</p>
<ul>
<li>Hardware capture rate versus server delivery rate, payload throughput, and
estimated bus-utilization bounds over a ten-second window.</li>
<li>Standard/extended/RTR counts, controller mode/state, RX/TX error counters,
bus errors, arbitration losses, successful diagnostic frames and TX failures.</li>
<li>RX overruns/misses, capture/MQTT/UART drops and mode-switch gaps.</li>
<li>Delivered DLC distribution, per-ID frame counts, rate, mean/minimum/maximum
interval, interval jitter, payload changes and age.</li>
<li>Classic-CAN framing, arbitration, identifiers, fault confinement, pinout and
DBC/UDS/ISO-TP reference information.</li>
</ul>
<p>Statistics use bounded memory rather than repeatedly scanning raw history.
They reset on server restart or ESP32 boot as labeled. Per-ID timing is based
on the last 64 delivered intervals, so capture losses affect it. Rates and
estimated utilization are not oscilloscope measurements; error-frame wire time
is excluded. Full-rate lossless recording is not claimed.</p>
<h3 id="bms-diagnostics">BMS diagnostics</h3>
<p>Open <strong>BMS diagnostics</strong> from the navigation, or <code>/bms</code>.</p>
<ol>
<li>Select a script workflow or CDD service; search by command name, group or
request. The library currently contains <strong>42 scripts and 111 CDD services</strong>.</li>
<li>Choose the target instance and fill the generated fields. Instances 0–15
map to request IDs 0x640–0x64F and response IDs 0x650–0x65F. The reference
configuration originally lists instances 0–10. Recovery presets can fix
their target to instance 0.</li>
<li>Preview the exact request, session/security requirements, source notes and
image fingerprint. Selection and preview do not transmit.</li>
<li>Send the request. State-changing operations additionally require typing
<code>CONFIRM</code>. Only an administrator with a changed initial password can send.</li>
<li>Read decoded values, raw response bytes, timing and errors. Job history and
individual exchanges are saved in the database. Cancellation stops between
bounded exchanges; partially programmed memory is not rolled back.</li>
</ol>
<p>Script workflows cover identity/QR/serial-number reads and writes, instance
configuration, event testing, CAN debug controls, balancing, open-wire data,
histograms and their resets, SOC/NVM operations, communication mute/unmute,
application erasure and the supplied image-programming procedures. CDD services
remain available individually with their declared request/response fields.</p>
<p>Programming validates Intel HEX checksums, address overlap, component address
ranges and 8-byte alignment before any request is sent. The workflow checks
BMS mode, enters the requested session, unlocks once, erases, downloads with
negotiated block size, exits transfer, and checks integrity/compatibility.
It stops on failure, never automatically retries writes, and sends no automatic
ECU reset. The supplied source does not support every security level in every
mode; a rejected unlock stops before erase.</p>
<h2 id="reference-locations-and-differences">Reference locations and differences</h2>
<p>Default reference root on this laptop:
<code>C:\\Users\\charanpreet\\Documents\\ChatGPT\\HVP\\hv_core</code>.
Set <code>BMS_REFERENCE_ROOT</code> in <code>backend/.env</code> to use a different local root, then
restart the backend. The reference project is read only and is not bundled in
the source release. If absent, only the BMS reference catalogue becomes
unavailable; existing telemetry/CAN pages continue working.</p>
<p>CDD SHA-256:
<code>5fc254d6f8240ad3e4cbf85b8473cf8eee29d6ed71f82f1f1d0dc3f76ab0d463</code>.
The catalogue counts actual instances and service references, excluding unused
generic templates. Source analysis records 60 DID contracts. Full command and
image inventory: <a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/bms-command-coverage.json">bms-command-coverage.json</a>.</p>
<table>
<thead>
<tr>
<th>Reference discrepancy</th>
<th>Implemented handling</th>
</tr>
</thead>
<tbody>
<tr>
<td>CDD routine IDs differ from application F200–F205</td>
<td>CDD sends its exact definition; script workflows use the verified source routine table and show notes.</td>
</tr>
<tr>
<td>F013 instance is two-byte big-endian; application learns ADC straps and ignores written value</td>
<td>Source size/session/security are used; GUI warns and the write workflow verifies readback at the requested target. An acknowledgement alone is not reported as a verified change.</td>
</tr>
<tr>
<td>FD20 handler is a placeholder</td>
<td>Encode the source's 32-byte format, including reversed unpacked BCD groups; warn that reference reads are examples and writes do not persist.</td>
</tr>
<tr>
<td>FD06 balancing labels differ</td>
<td>Presets use two control flags and 23 mask bytes; CDD fields remain independently accessible.</td>
</tr>
<tr>
<td>FD07 has 180 voltage/validity records</td>
<td>Decode the 540-byte source format.</td>
</tr>
<tr>
<td>Histogram dimensions/lengths differ</td>
<td>Decode big-endian uint32 bins using source dimensions 6, 6×6 or 6×8.</td>
</tr>
<tr>
<td>D002/D003/D004 and E000 lengths differ from CDD</td>
<td>Preserve raw data and display decoding warnings/source notes.</td>
</tr>
<tr>
<td>Communication control is custom AMP behavior</td>
<td>Use two-byte <code>28 01</code> / <code>28 00</code> for the selected BMS; the script's “all” is not a broadcast to all instances.</td>
</tr>
<tr>
<td>Application supports security level 03; programming requires 05</td>
<td>Select source-backed access conditions, perform one unlock attempt, and stop if rejected.</td>
</tr>
<tr>
<td>F204/F205 compatibility routines return status in start response</td>
<td>Validate that response without sending an unsupported results query.</td>
</tr>
<tr>
<td>Bootloader script omits <code>v</code> in image filename</td>
<td>Resolve the actual supplied <code>abs_hv_bootloader_v0_5_0.hex</code> and show a note.</td>
</tr>
<tr>
<td><code>abs_hv_boot_updater_ff_4_0.hex</code> is missing</td>
<td>Keep its workflow visible but block preview until a valid replacement is provided.</td>
</tr>
</tbody>
</table>
<p>Seven supplied images passed local parsing/range checks; one named image is
missing. For a replacement, place the file in the project's <strong>bms_images</strong>
folder and enter its filename in the selected programming workflow. Images
remain local and excluded from Git. Existing DBC files remain in <strong>can_dbc</strong>.</p>
<h2 id="transport-storage-and-preservation">Transport, storage and preservation</h2>
<ul>
<li>ESP32 retains classic CAN at 500 kbit/s, GPIO25 TX and GPIO26 RX. It boots in
listen-only mode and enters normal mode only for a diagnostic job. Normal
mode also acknowledges other valid CAN frames.</li>
<li>Bounded ISO-TP supports payloads up to 4,095 bytes, sequence/block handling,
flow control, separation times, response-pending and absolute timeouts.
Successful TX means a controller TX-success alert, not just an enqueue.</li>
<li>Requests are bound to device boot, unique request/job IDs and short expiry;
retained/replayed requests are rejected. One job per device runs at a time.</li>
<li>Completion/error/disconnect restores listen-only. A 15-second idle watchdog
covers lost close messages. Mode changes briefly interrupt capture; discarded
queued frames are counted. Diagnostic responses reserve MQTT outbox space;
any resulting CAN publish drops are counted.</li>
<li>New <code>bms_jobs</code> and <code>bms_exchanges</code> tables are added by migration <strong>0004</strong>.
Existing telemetry and CAN tables are preserved. Startup marks interrupted
jobs instead of replaying them.</li>
<li>Security seed/key exchanges and key writes are redacted in previews/history.
The local AES-CMAC key is neither sent to the browser nor copied into this repo.</li>
<li>Existing ADC channels, GPIO2/GPIO0 control handlers, DBC ingestion and raw CAN
history remain in place. Existing regression tests passed. Physical control
outputs were not toggled during this task.</li>
</ul>
<p>Before migration, the live database was backed up to the ignored local file
<code>.runtime/backups/navsphere_20261118T095813_830597Z.sql</code>
(2,039,631,109 bytes). No existing database records were deleted.</p>
<p>The Ethernet address 192.168.9.253 was absent during this session. The active
Wi-Fi address was <strong>192.168.9.59</strong>. The broker was restarted on loopback and that
active address; ESP32 NVS broker URI was updated to match. Wi-Fi credentials
were preserved. Full prior NVS is backed up under
<code>firmware/.local/nvs-before-bms-20261118.bin</code>; the adjusted private image is
<code>firmware/.local/nvs-bms-wifi.bin</code>. Neither is included in Git/release archives.
DHCP addresses can change; check the active interface before future provisioning.</p>
<h2 id="verification-and-outstanding-hardware-work">Verification and outstanding hardware work</h2>
<p>Verification on 18 November 2026:</p>
<table>
<thead>
<tr>
<th>Check</th>
<th>Result and scope</th>
</tr>
</thead>
<tbody>
<tr>
<td>Backend</td>
<td><strong>58 passed</strong>, including existing regression tests, CDD codecs, source contracts, image validation, mocked programming/cancellation, replay/CSRF/roles, response binding, history, statistics and security redaction.</td>
</tr>
<tr>
<td>Backend lint</td>
<td>Ruff passed for app, tests and migrations.</td>
</tr>
<tr>
<td>Frontend</td>
<td><strong>25 passed</strong>, including preview without transmission, typed confirmation, stale-preview invalidation and unavailable-device behavior.</td>
</tr>
<tr>
<td>Production frontend build</td>
<td>TypeScript/Vite passed; final CSS correction was rebuilt.</td>
</tr>
<tr>
<td>Firmware host tests</td>
<td>Existing command-rule/parser/watchdog tests and new ISO-TP transfer, timeout and malformed-frame tests passed.</td>
</tr>
<tr>
<td>ESP-IDF build and COM5 flash</td>
<td>ESP-IDF 6.0.2; <strong>1,007,952 bytes</strong>; flash hash verified at 115200 baud.</td>
</tr>
<tr>
<td>Live services</td>
<td>MQTT/database healthy; physical CAN frames and analog telemetry persisted after flashing.</td>
</tr>
<tr>
<td>Browser</td>
<td>Both new sections inspected; response history and restored listen-only status visible; new statistics width corrected for narrow screens; no browser console errors observed.</td>
</tr>
<tr>
<td>BMS hardware request</td>
<td>Read-only <code>22 F1 86</code> at instance 0 failed with a physical CAN TX failure; close acknowledged and listen-only restored. Earlier F010 reads also failed.</td>
</tr>
<tr>
<td>Destructive hardware operations</td>
<td>Not run. Programming, erasure, resets, balancing and writes were exercised with software fixtures only.</td>
</tr>
</tbody>
</table>
<p>The post-flash check at 10:22:48 UTC (15:52:48 IST) found fresh analog and CAN
records from the same new ESP32 boot, an observed analog rate of 10.04 Hz,
zero backend database errors and no backend ingest drops. ESP32-side analog
dropped-sample and CAN-drop counters were nonzero under the heavy bus load;
the short check is not a lossless or endurance benchmark. Both <code>/can</code> and <code>/bms</code>
returned HTTP 200 through 192.168.9.59:5173 from this laptop. A separate remote PC
was not retested during this feature task.</p>
<p>Final flashed application SHA-256:
<code>5c8e29e622356d3a69a6891b62e12e27528ed0f0acce7a7d0e68a26942d95957</code>.
The recorded diagnostic attempt used the immediately preceding TX-confirming
build (hash retained in its evidence file). The final build adds response-outbox
reservation and rejects premature ISO-TP positive responses; it was flashed,
and its receive/data path was checked without repeating CAN requests blindly.</p>
<p>At the diagnostic attempt, the controller reported one failed TX and no
arbitration loss; mode changes were recorded and listen-only restoration was
acknowledged. Traffic repeatedly contained ID <strong>0x06E</strong> at roughly 3,600–3,700
captured frames/s, with substantial queue/MQTT/UART drops and bus errors.
The counters distinguish those losses from successfully stored frames. Possible
TX-path, transceiver or acknowledgement issues need electrical verification;
the software cannot identify the physical cause conclusively.</p>
<p>Outstanding: verify GPIO25→TXD, GPIO26←RXD, TJA1042 STB LOW, transceiver supply,
common ground, bus termination and a normal-mode node capable of acknowledging.
Then repeat one read-only request and a multi-frame read. A successful live BMS
response and physical programming validation are <strong>not yet demonstrated</strong>.</p>
<p>Evidence:</p>
<ul>
<li><a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/bms-live-verification.json">Live diagnostic attempt</a></li>
<li><a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/bms-post-flash-verification.json">Post-flash service checks</a></li>
<li><a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/bms/bms-diagnostics.jpg">BMS page screenshot</a></li>
<li><a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/testing/bms/can-statistics.jpg">CAN statistics screenshot</a></li>
<li><a href="https://github.com/Charanmakkar/esp32_telematics-compelete_solution/blob/feature/add_CAN/output/firmware/manifest.json">Firmware manifest</a></li>
</ul>
<h2 id="ai-work-and-reproducibility">AI work and reproducibility</h2>
<h3 id="follow-up-original-windows-client-inspection">Follow-up: original Windows client inspection</h3>
<p>After the user's question about the executable, its bundled contents were
inspected statically, without running the executable or transmitting CAN data.
The batch files invoke
<code>45_Release/abs_hv_bms_release/client/amp_uds_client.exe</code>.
It is a 15,874,413-byte PyInstaller package containing Python 3.10,
<code>amp-uds-client</code> version 13.0.4, <code>PCANBasic.dll</code>, <code>PCAN-ISO-TP.dll</code>, and a readable
91,785-byte <code>amp.py</code> module. Executable SHA-256:
<code>83a99276c52d77e9a286ce5823a1d2afe58f8b5a101ac0212061edba1c9d5af5</code>.</p>
<p>The module implements DID codecs/reads/writes, AES-CMAC security, PCAN ISO-TP,
erase/download/integrity/compatibility procedures, bootloader trapping,
tester-present, communication control and ECU reset. The batch <code>--port</code> selects
the PCAN channel; it does not refer to the ESP32 flashing port COM5.</p>
<p><strong>Validation correction:</strong> the earlier implementation examined batch arguments,
CDD and ECU source, but did not inspect the executable internals. The 42-script
and 111-service counts establish catalogue coverage, not complete behavioral
equivalence to this client. The new web application does not launch this EXE;
it implements requests through the selected ESP32 transport.</p>
<p>Initial client/source differences needing reconciliation before full parity is
claimed include:</p>
<ul>
<li>Embedded <code>prepare_download</code> selects programming session and security level 1;
the current web programming workflow selects level 5 based on ECU source.
Bootloader authentication is a separate conditional client operation.</li>
<li>Embedded programming supports bootloader trapping, optional CRC insertion,
transfer-size compatibility options and a final hard reset by default. The
web workflow currently checks mode and does not reset automatically.</li>
<li>Embedded mute/unmute performs session/security setup and sends <code>28 81</code> /
<code>28 80</code> with positive response suppressed. The web implementation uses
response-requesting <code>28 01</code> / <code>28 00</code> based on the server's custom service.</li>
</ul>
<p>These are findings, not newly validated changes. CLI dispatch/defaults and
each affected workflow still need comparison with the embedded implementation
and actual target bootloader. No firmware or command behavior was changed
during this follow-up inspection. Previous passing tests remain valid for the
implemented behavior; they do not establish original-client parity.</p>
<p>Receiving valid CAN frames confirms the receive path only. The recorded
diagnostic attempt had one TX failure and zero arbitration losses; it does
not prove a broken TX wire or distinguish missing acknowledgement from other
transmit/bus faults. Listen-only nodes do not acknowledge frames. A protocol
response failure and a CAN transmission failure are different observations.</p>
<h3 id="work-attribution">Work attribution</h3>
<p>AI work covered reference/source analysis, catalogue and codecs, firmware
transport, backend/API/database changes, GUI implementation, regression and
fault-path tests, live service recovery, COM5 flashing, browser verification,
screenshots and this work record. User input selected the existing ESP32
transport and confirmed USB connection; physical wiring remains user-operated.
No reference repository changes or Git push were made for this feature task.</p>
<p>This record's initial creation was 09:30:47 UTC (15:00:47 IST). Test evidence
and the release manifest contain later timestamps. These are workflow
milestones, not a measurement of continuous human/AI attention. Exact model
token consumption, interaction duration and account credits are not exposed
by the project or build tools and are not inferred from elapsed wall time.</p>
<p>Reproduce software checks from the project root:</p>
<pre><code class="language-powershell">Push-Location backend
./.venv/Scripts/python.exe -m pytest -q
./.venv/Scripts/python.exe -m ruff check app tests migrations
Pop-Location
Push-Location frontend
. ../scripts/common.ps1
npm test -- --run
npm run build
Pop-Location
powershell -NoProfile -ExecutionPolicy Bypass -File firmware/tools/test_host.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File firmware/tools/build.ps1 -ProjectDirectory .
backend/.venv/Scripts/python.exe scripts/package_release.py --build-directory build
</code></pre>
<p>Use a configured compiler for the host C tests. Install updated backend
requirements and run <code>alembic upgrade head</code> before restarting the stack on
another machine. Do not run the old same-device simulator integration script
against this connected live ESP32.</p>
`},{slug:"report",group:"History",title:"Project and AI usage",html:`<h1 id="navsphere-project-and-ai-work-report">NavSphere project and AI work report</h1>
<p>Release notes updated 2 December 2026 for <strong>v1.1.25 / 790080df836e</strong>. Control A
uses GPIO2 and Control B uses GPIO4. The figures below cover the original
19 November interaction audit. See the <a href="/guide?chapter=release">release record</a>
for hardware verification and the <a href="/guide-assets/navsphere-circuit.svg">circuit drawing</a>
for current wiring.</p>
<h2 id="time-interaction-and-effort">Time, interaction and effort</h2>
<table>
<thead>
<tr>
<th>Measure</th>
<th>Recorded result</th>
</tr>
</thead>
<tbody>
<tr>
<td>Completed work-session duration</td>
<td>6 hours 21 minutes 22 seconds (22,882,384 ms)</td>
</tr>
<tr>
<td>Completed timed turns</td>
<td>44 across the two project chats</td>
</tr>
<tr>
<td>Initial development/build fixes</td>
<td>1 hour 8 minutes 6 seconds; 4 completed turns</td>
</tr>
<tr>
<td>Recovery, integration, CAN/BMS, reports and Git work</td>
<td>5 hours 13 minutes 16 seconds; 40 completed turns</td>
</tr>
<tr>
<td>Calendar span between first start and last completion</td>
<td>8 days 4 hours 59 minutes 27 seconds; includes gaps</td>
</tr>
<tr>
<td>19 November documentation turn</td>
<td>Excluded from completed time because it was still in progress at the audit</td>
</tr>
<tr>
<td>Human hands-on labor / AI compute time</td>
<td>Not separately measured</td>
</tr>
<tr>
<td>Time saved against manual development</td>
<td>No baseline; no percentage claimed</td>
</tr>
</tbody>
</table>
<p>Source: <code>output/reports/interaction-time.json</code>, refreshed from complete paginated
turn records for <strong>Build NavSphere telemetry platform</strong> and <strong>Recover missing
project files</strong>. The sum includes tool execution and waits within completed turns,
but excludes gaps, interrupted turns and the documentation turn in progress at
that audit. It is measured interaction-session time, not an invoice or engineering
labor estimate. The earlier 1h 46m 40s covered only nine completed turns through
November 12 and is superseded for the expanded audited scope.</p>
<h2 id="prompt-count-size-and-credits">Prompt count, size and credits</h2>
<table>
<thead>
<tr>
<th>Measure</th>
<th>Audit result</th>
</tr>
</thead>
<tbody>
<tr>
<td>User message records</td>
<td>74 across two chats: 9 initial development, 65 recovery/follow-up</td>
</tr>
<tr>
<td>19 November documentation requests</td>
<td>Included in the message count and excluded from completed time</td>
</tr>
<tr>
<td>Exported message text</td>
<td>1,313 whitespace-separated words; 7,791 Unicode characters</td>
</tr>
<tr>
<td>Original master prompt attachment</td>
<td>Historical audit: 4,338 words, 32,235 characters, 32,289 file bytes</td>
</tr>
<tr>
<td>Exact billed/model tokens</td>
<td>Unavailable</td>
</tr>
<tr>
<td>Total project credits used</td>
<td>Unavailable, not zero</td>
</tr>
</tbody>
</table>
<p>One user-message record counts as one input, including clarification answers or
image-bearing inputs; multi-answer replies remain one record. Text sizes use the
app-exported text and clarification answer text, with space entities normalized.
Any file-label text in the export is included; image pixels are not converted to
words. Attachment contents are excluded from message totals; the original master
attachment is reported separately from the historical audit. The edited current
repository prompt is not counted again as a user input. Counts of user messages,
completed turns and model-internal prompts are different measures.</p>
<p>No project billing ledger or reliable billed-token total is available. The old
account-wide 4% weekly-allowance snapshot is historical and cannot establish
project cost. This report does not extrapolate credits, rates or monetary savings.
Stored metric records contain counts and durations, not passwords or transcript text.</p>
<h2 id="implemented-capability-inventory">Implemented capability inventory</h2>
<table>
<thead>
<tr>
<th>Area</th>
<th>Delivered behavior</th>
</tr>
</thead>
<tbody>
<tr>
<td>Firmware</td>
<td>Native ESP-IDF 6.0.2/C/FreeRTOS, root and standalone build support, shared version macros</td>
</tr>
<tr>
<td>Analog</td>
<td>Six ADC1 inputs on GPIO32/33/34/35/36/39, nominal 10 Hz, calibrated mV/raw values and validity mask</td>
</tr>
<tr>
<td>Connectivity</td>
<td>Private NVS provisioning, Wi-Fi/SNTP, authenticated MQTT, reconnect handling, bounded queues and visible loss counters</td>
</tr>
<tr>
<td>Controls</td>
<td>A=GPIO2 and B=GPIO4. Commands have acknowledgements, expiry and replay protection. Outputs go LOW at startup, disconnect and watchdog timeout.</td>
</tr>
<tr>
<td>Backend/database</td>
<td>FastAPI, authenticated REST/WebSocket, MariaDB, Alembic, deduplication, received versus persisted state and audit history</td>
</tr>
<tr>
<td>Dashboard</td>
<td>Live overview, six analytics pages, historical ranges, CSV export, health, roles, account and themes</td>
</tr>
<tr>
<td>CAN receive</td>
<td>500 kbit/s, GPIO25 TX/GPIO26 RX, standard/extended/RTR, raw history/latest values and serial output</td>
</tr>
<tr>
<td>CAN analysis</td>
<td>Multiple local DBC files, decoded signals, conflicts, live search, current-run/all-saved views and statistics</td>
</tr>
<tr>
<td>BMS page</td>
<td>BE reference: 55 CDD services, 44 BAT workflows, five Quick reads, previews, state-change guards and saved responses</td>
</tr>
<tr>
<td>Periodic CAN TX</td>
<td>One ON/OFF control for fixed 0x014 at 100 ms and 0x548 at 10 ms; device-confirmed state and counters</td>
</tr>
<tr>
<td>Operations</td>
<td>Native Windows launch/stop, LAN access, application-only USB flash, authenticated Wi-Fi OTA, source and binary packages, reports and test records</td>
</tr>
</tbody>
</table>
<p>The v1.1.25 USB flash was verified by the running image fingerprint and fresh
telemetry from all six analog channels. On 20 November a read-only BMS hardware
number query received a positive response. A periodic CAN test on v1.1.18 caused
a driver assertion and reset. See the <a href="/guide?chapter=release">release record</a> for
the limitations of those checks.</p>
<h2 id="ai-work-and-user-contributions">AI work and user contributions</h2>
<table>
<thead>
<tr>
<th>Work area</th>
<th>AI contribution</th>
<th>User contribution</th>
</tr>
</thead>
<tbody>
<tr>
<td>Scope and recovery</td>
<td>Inspected files/reference projects, restored required work and mapped implementation</td>
<td>Defined six-channel scope and priorities; supplied original location</td>
</tr>
<tr>
<td>Software</td>
<td>Firmware, database, backend, GUI, DBC, search/statistics and periodic TX implementation</td>
<td>Confirmed GPIOs, IDs/payloads, transport and BE reference</td>
</tr>
<tr>
<td>BMS reference</td>
<td>Analysed BAT/executable behavior; reproduced workflows and documented discrepancies</td>
<td>Selected reference repository and connected BMS/PCAN</td>
</tr>
<tr>
<td>Deployment</td>
<td>Built/flashed earlier firmware, launched services, checked DB/MQTT/LAN and versions</td>
<td>Connected/reconnected adapters, supplied local network access and login</td>
</tr>
<tr>
<td>Hardware diagnosis</td>
<td>Compared PCAN/ESP32 captures, isolated ACK/power/arbitration symptoms</td>
<td>Checked wiring and corrected transceiver supplies</td>
</tr>
<tr>
<td>Verification</td>
<td>Host/component tests, independent bus captures, fault checks and evidence</td>
<td>Confirmed physical bus activity and remote-PC access</td>
</tr>
<tr>
<td>Handoff</td>
<td>Git commits/pushes, offline artifacts, screenshots, instructions and usage audit</td>
<td>Reviewed outcomes and requested additional functionality/documentation</td>
</tr>
</tbody>
</table>
<p>AI work did not physically measure voltages or change wiring. The user performed
those actions. Historical flashing is not evidence that the latest image is
running. No claims of production certification, lossless logging or measured
human-hour savings are made.</p>
<h2 id="tests-recorded-in-the-19-november-audit">Tests recorded in the 19 November audit</h2>
<table>
<thead>
<tr>
<th>Check</th>
<th>Recorded result</th>
</tr>
</thead>
<tbody>
<tr>
<td>Backend software</td>
<td>89-test suite passed; 11 targeted tests passed after clock-readiness handling</td>
</tr>
<tr>
<td>GUI software</td>
<td>38-test suite passed; 14 targeted CAN/control tests passed afterward</td>
</tr>
<tr>
<td>Firmware host checks/builds</td>
<td>Passed, including arbitration retry policy; GUI production build also passed</td>
</tr>
<tr>
<td>Earlier v1.1.4 deployment</td>
<td>Flash, CAN/ADC storage and browser/LAN evidence saved on November 19</td>
</tr>
<tr>
<td>v1.1.7 periodic TX after supply fix</td>
<td>Correct bytes on PCAN; 100 frames of 0x014 and 813 of 0x548 in 10 seconds; no observed PCAN errors</td>
</tr>
<tr>
<td>Timing result</td>
<td>FAILED: 0x014 mean 99.982 ms; 0x548 mean 12.301 ms</td>
</tr>
<tr>
<td>v1.1.8 correction</td>
<td>Bounded arbitration-only retries built; not flashed or wire-tested yet</td>
</tr>
<tr>
<td>BMS live ESP32 response</td>
<td>Unverified and deferred; periodic frames do not prove diagnostic completion</td>
</tr>
</tbody>
</table>
<p>The suite and targeted counts overlap. The later v1.1.25 check verified the
GPIO4 mapping in host tests and the exact firmware on the ESP32. Measure the
physical Control B output with the <a href="/guide?chapter=acceptance">hardware test plan</a>.
CAN timing, calibration and long-duration reliability have separate acceptance
checks in the <a href="/guide?chapter=release">release record</a>.</p>
<h2 id="screenshots-and-evidence">Screenshots and evidence</h2>
<p>The following offline report pages use genuine stored captures. The CAN page
capture on November 19 shows GUI v1.1.8 with the last-seen v1.1.7 device offline;
it proves the displayed controls, not successful current transmission. The
November 19 earlier CAN capture and November 12 overview/analytics/controls
screenshots illustrate features at their recorded dates. None is a synthetic
image or a claim that the device is presently online.</p>
<p>Evidence paths: output/testing/can-tx-awaiting-flash.jpg,
output/testing/bms/redeploy-20261119-gui.jpg, output/reports/telematics-overview.png,
output/reports/telematics-analytics.png, output/reports/telematics-controls.png,
output/testing/can-tx-voltage-corrected-before-arbitration-fix.json and
output/work_snapshot/can_tx_20261119/runtime/. Raw records retain failed outcomes.</p>
`}],s=k.map(o=>({...o,search:(o.title+" "+o.html.replace(/<[^>]*>/g," ")).toLowerCase()})),S=[...new Set(s.map(o=>o.group))];function q(){const[o]=w(),u=y(),{hash:d}=T(),[c,h]=r.useState(""),i=s.find(e=>e.slug===o.get("chapter"))??s[0],l=r.useRef("");r.useEffect(()=>{l.current!==i.slug&&(l.current=i.slug,m("guide_chapter",{page:"/guide",chapter:i.slug}))},[i.slug]);const p=s.filter(e=>e.search.includes(c.trim().toLowerCase()));return r.useEffect(()=>{var t,a;if(!d)return;let e=d.slice(1);try{e=decodeURIComponent(e)}catch{return}(a=(t=document.getElementById(e))==null?void 0:t.scrollIntoView)==null||a.call(t)},[d,i.slug]),n.jsxs("div",{className:"guide-page",children:[n.jsx(g,{title:"Project guide",icon:f,art:"gateway",description:"Operating instructions, engineering references and dated bench results for NavSphere."}),n.jsxs("div",{className:"guide-layout",children:[n.jsxs("aside",{className:"guide-index",children:[n.jsxs("label",{htmlFor:"guide-search",children:[n.jsx(b,{size:16})," Search the guide"]}),n.jsx("input",{id:"guide-search",type:"search",value:c,onChange:e=>h(e.target.value),placeholder:"Search chapters and contents"}),n.jsxs("nav",{"aria-label":"Project guide chapters",children:[S.map(e=>{const t=p.filter(a=>a.group===e);return t.length>0&&n.jsxs("section",{children:[n.jsx("h2",{children:e}),t.map(a=>n.jsxs(A,{to:"/guide?chapter="+a.slug+"#guide-article","aria-current":a===i?"page":void 0,children:[a.title,n.jsx(v,{size:14})]},a.slug))]},e)}),p.length===0&&n.jsx("p",{role:"status",children:"No chapters match this search."})]})]}),n.jsx("article",{id:"guide-article",className:"guide-article","aria-label":i.title,onClick:e=>{if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const t=e.target.closest("a");t&&t.origin===window.location.origin&&t.pathname==="/guide"&&(e.preventDefault(),u(t.pathname+t.search+(t.hash||"#guide-article")))},dangerouslySetInnerHTML:{__html:i.html}})]})]})}export{q as ProjectGuidePage};
