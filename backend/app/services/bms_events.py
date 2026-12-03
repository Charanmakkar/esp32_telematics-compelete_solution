"""Operator-facing OTA trace labels for current and previously stored exchanges."""


def ota_event(row, created_at):
    trace = row.details
    request = trace.get("request_hex", "")
    if trace.get("operation") == "close":
        label = "Restore CAN listen-only mode"
    elif trace.get("operation") == "wake_bms":
        label = "Send BMS network wake"
    elif "transfer_bytes" in trace:
        label = f"Transfer block {trace['transfer_block']} · {trace['transfer_bytes']:,} bytes"
    elif request == "[redacted]":
        label = "Bootloader security exchange"
    elif request.startswith("31"):
        routine = {
            "FF00": "application erase",
            "0201": "calibration erase",
            "0210": "application integrity",
            "0212": "calibration integrity",
            "0211": "application compatibility",
            "0213": "calibration compatibility",
        }.get(request[4:8], "BMS routine")
        label = ("Check " if request[2:4] == "03" else "Start ") + routine
    else:
        label = {
            "1101": "Reset BMS",
            "3E80": "Keep diagnostic session active",
            "22F010": "Read BMS run mode",
            "1002": "Enter programming session",
            "22F0FF": "Read application CRC32",
            "22F0FE": "Read calibration CRC32",
            "37": "Finish image transfer",
        }.get(request, "Request image download" if request.startswith("34") else "BMS exchange")
    return dict(
        id=row.id,
        created_at=created_at,
        action=label,
        status=trace.get("status"),
        elapsed_ms=trace.get("elapsed_ms"),
        gateway_elapsed_ms=trace.get("gateway_elapsed_ms"),
        error=trace.get("error"),
    )
