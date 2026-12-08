from test_can import batch, frame

from app.schemas.can import CanBatch
from app.services.bms_analytics import EPOCH, MS

URL = "/api/v1/can/bms-analytics"
BASE = 1_750_000_000_000
DBC = """VERSION ""
NS_ :
BS_:
BU_: ECU
BO_ 261 BATT_packSOC: 1 ECU
 SG_ BATT_packSOC : 0|8@1+ (0.5,0) [0|100] "%" ECU
BO_ 130 BMS_VCU_03: 1 ECU
 SG_ BMS_SoC : 0|8@1+ (1,0) [0|100] "%" ECU
BO_ 262 BATT_packSOX2: 2 ECU
 SG_ BATT_packSOHC : 0|8@1+ (0.5,0) [0|100] "%" ECU
 SG_ BATT_packSOHR : 8|8@1+ (0.5,0) [0|100] "%" ECU
BO_ 432 BMS_VCU_Therm_01: 2 ECU
 SG_ BMS_HvBattCellMinT : 0|8@1- (1,0) [-40|126] "C" ECU
 SG_ BMS_HvBattCellMaxT : 8|8@1- (1,0) [-40|126] "C" ECU
VAL_ 432 BMS_HvBattCellMaxT 100 "Init";
BO_ 294 BATT_cellVoltages: 2 ECU
 SG_ multiplexorcv M : 0|8@1+ (1,0) [0|255] "" ECU
 SG_ BATT_cellVoltage_01 m0 : 8|8@1+ (0.02,0) [0|5.1] "V" ECU
 SG_ BATT_cellVoltage_02 m1 : 8|8@1+ (0.02,0) [0|5.1] "V" ECU
BO_ 300 BATT_Sys_SOC: 2 ECU
 SG_ BATT_Sys_SOC_String_Avg : 0|8@1+ (1,0) [0|100] "%" ECU
 SG_ BATT_Sys_SOC_String_Avg_V : 8|2@1+ (1,0) [0|3] "" ECU
VAL_ 300 BATT_Sys_SOC_String_Avg_V 0 "Valid" 1 "Invalid";
"""


def persist(can, sequence, delta, can_id, payload, boot="boot", device="ESP32_001"):
    raw = dict(frame(sequence), can_id=can_id, dlc=len(payload) // 2, data=payload)
    body = dict(batch([raw]), device_id=device, boot_id=boot)
    can.persist(CanBatch.model_validate(body), EPOCH + (BASE + delta) * MS)


def test_analytics_decodes_per_message_and_per_boot(admin):
    app, client = admin
    can = app.state.runtime.can
    can.save_dbc("ESP32_001", "battery.dbc", DBC)
    persist(can, 1, -100, 261, "10", boot="prior")
    persist(can, 2, 0, 262, "C8BE")  # Slow capacity and resistance health
    persist(can, 3, 10, 261, "78")
    persist(can, 4, 20, 261, "70")
    persist(can, 6, 30, 432, "0C12")
    persist(can, 5, 30, 432, "0E12")  # Out-of-order duplicate time, earlier capture sequence
    persist(can, 7, 1000, 432, "1064")  # DBC Init despite lying inside the physical range
    persist(can, 8, 1010, 294, "00B9")
    persist(can, 9, 1100, 294, "01BE")
    persist(can, 10, 1101, 300, "5001")  # APP scope with Invalid flag
    persist(can, 11, 1102, 262, "0000", device="OTHER")

    result = client.get(
        URL, params={"start_ms": BASE, "end_ms": BASE + 1150, "buckets": 2, "profile": "hva"}
    ).json()
    first, second = result["points"]
    assert result["boot_id"] == "boot" and result["profiles"] == ["system", "hva"]
    assert (first["soc"], first["sohc"], first["sohr"]) == (56, 100, 95)
    assert first["observed"]["soc"] == BASE + 20 and first["observed"]["sohc"] == BASE
    assert first["tempSpread"] == 6 and first["tempMin"] == 12
    assert second["tempMax"] is None and second["tempSpread"] is None and "soc" not in second
    assert result["sources"]["sohc"] == "battery.dbc · BATT_packSOHC"
    assert result["cells"] == [
        {"index": 1, "voltage": 3.7, "time": BASE + 1010},
        {"index": 2, "voltage": 3.8, "time": BASE + 1100},
    ]

    auto = client.get(URL).json()
    assert auto["end_ms"] == BASE + 1101 and auto["profile"] == "system"
    assert auto["points"][0]["soc"] is None and "sohc" not in auto["points"][0]
    previous = client.get(URL, params={"end_ms": BASE - 1}).json()
    assert previous["boot_id"] == "prior" and previous["points"][0]["soc"] == 8
    assert previous["cells"] == []


def test_analytics_empty_boundaries_and_access(application):
    _, client = application
    assert client.get(URL).status_code == 401
    assert client.post(
        "/api/v1/auth/login", json={"username": "admin", "password": "admin"}
    ).is_success
    empty = client.get(URL).json()
    assert empty["profile"] is None and empty["points"] == [] and empty["profiles"] == []
    for params in (
        {"start_ms": 200, "end_ms": 100},
        {"window_ms": 32 * 86400000},
        {"buckets": 8000},
        {"profile": "unknown"},
    ):
        assert client.get(URL, params=params).status_code == 422
    assert client.get(URL, params={"device_id": "OTHER"}).status_code == 404


def test_analytics_prefers_a_valid_source_and_honors_id_conflicts(admin):
    app, client = admin
    can = app.state.runtime.can
    can.dbc_folder.folder.mkdir()
    (can.dbc_folder.folder / "hva.dbc").write_text(DBC)
    persist(can, 1, 0, 261, "FE")  # Outside physical SOC range.
    persist(can, 2, 1, 130, "50")
    persist(can, 3, 2, 300, "5400")
    first = client.get(URL, params={"profile": "hva"}).json()
    assert first["points"][-1]["soc"] == 80
    assert first["sources"]["soc"] == "hva.dbc · BMS_SoC"
    assert client.get(URL, params={"profile": "system"}).json()["points"][-1]["soc"] == 84

    header = DBC[: DBC.index("BO_ 261")]
    vcu_definition = DBC[DBC.index("BO_ 130") : DBC.index("BO_ 262")]
    (can.dbc_folder.folder / "other.dbc").write_text(header + vcu_definition)
    can.dbc_folder.checked = 0
    conflicted = client.get(URL, params={"profile": "hva"}).json()
    assert conflicted["conflicts"] == 1 and conflicted["points"][-1]["soc"] is None


def test_multi_pack_suffixes_and_reported_health_range(admin):
    app, client = admin
    can = app.state.runtime.can
    dbc = (
        DBC[: DBC.index("BO_ 261")]
        + """BO_ 300 HVESP01_Data02_1: 1 ECU
 SG_ HVESP01_fastUpdateSoc_1 : 0|8@1+ (1,0) [0|100] "%" ECU
BO_ 301 HVESP01_Data02_2: 1 ECU
 SG_ HVESP01_fastUpdateSoc_2 : 0|8@1+ (1,0) [0|100] "%" ECU
BO_ 262 BATT_packSOX2: 2 ECU
 SG_ BATT_packSOHR : 0|16@1+ (0.1,0) [0|102.3] "%" ECU
"""
    )
    can.save_dbc("ESP32_001", "multi.dbc", dbc)
    persist(can, 1, 0, 300, "46")
    persist(can, 2, 1, 301, "4B")
    persist(can, 3, 2, 262, "F803")
    newest = client.get(URL).json()
    assert newest["profiles"] == ["hva", "HVESP02", "HVESP01"]
    assert newest["points"][0]["sohr"] == 101.6
    for profile, soc in (("HVESP01", 70), ("HVESP02", 75)):
        reading = client.get(URL, params={"profile": profile}).json()
        assert reading["points"][0]["soc"] == soc and "sohr" not in reading["points"][0]
