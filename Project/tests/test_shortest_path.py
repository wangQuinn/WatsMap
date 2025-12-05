import pytest

from src import schedule_importer
from src import shortestPath


SAMPLE_ROWS = [
    {
        "term": "Fall 2025",
        "course_code": "MATH 135",
        "course_name": "Algebra for Honours Mathematics",
        "section": "LEC 001",
        "component": "LEC",
        "days": "MTWF",
        "time": "10:30AM-11:20AM",
        "room": "MC 2066",
        "instructor": "Smith, John",
        "start_date": "2025-09-04",
        "end_date": "2025-12-04",
    },
    {
        "term": "Fall 2025",
        "course_code": "MATH 135",
        "course_name": "Algebra for Honours Mathematics",
        "section": "TUT 101",
        "component": "TUT",
        "days": "T",
        "time": "12:30PM-1:20PM",
        "room": "RCH 101",
        "instructor": "Doe, Jane",
        "start_date": "2025-09-11",
        "end_date": "2025-12-04",
    },
]


@pytest.fixture(autouse=True)
def reset_data_store(tmp_path, monkeypatch):
    data_store = tmp_path / "schedule.json"
    raw_store = tmp_path / "raw.txt"
    monkeypatch.setattr(schedule_importer, "DATA_STORE", data_store)
    monkeypatch.setattr(schedule_importer, "RAW_TEXT_STORE", raw_store)
    monkeypatch.setattr(shortestPath, "DATA_STORE", data_store, raising=False)
    monkeypatch.setattr(shortestPath, "RAW_TEXT_STORE", raw_store, raising=False)


def test_format_distance_formats_kilometers():
    assert shortestPath.format_distance(1500) == "1.50 km"
    assert shortestPath.format_distance(250) == "250 m"


def test_build_travel_response_includes_previous_location():
    legs = shortestPath.build_travel_response(SAMPLE_ROWS)
    assert legs[0]["from"] is None
    assert legs[0]["to"] == "MC"
    assert legs[1]["from"] == "MC"
    assert legs[1]["to"] == "RCH"
    assert legs[1]["previousLocation"] == "MC 2066"


def test_schedule_travel_endpoint(monkeypatch):
    monkeypatch.setattr(shortestPath, "load_schedule_entries", lambda: SAMPLE_ROWS)

    client = shortestPath.app.test_client()
    response = client.get("/api/schedule/travel?date=2025-09-16")
    assert response.status_code == 200

    data = response.get_json()
    assert len(data) == 2
    assert data[0]["to"] == "MC"
    assert data[1]["from"] == "MC"


@pytest.mark.parametrize(
    "payload,status",
    [({"from": "MC", "to": "DC"}, 200), ({"from": "", "to": ""}, 400), ({"from": "MC", "to": "ZZ"}, 404)],
)
def test_path_endpoint_handles_inputs(payload, status):
    response = shortestPath.app.test_client().post("/api/path", json=payload)
    assert response.status_code == status
    if status == 200:
        data = response.get_json()
        assert data["from"]["code"] == payload["from"].upper()
        assert data["to"]["code"] == payload["to"].upper()


def test_handle_schedule_request_requires_date():
    response = shortestPath.app.test_client().get("/api/schedule/travel")
    assert response.status_code == 400


def test_import_schedule_text_success(monkeypatch):
    captured = {}

    def fake_parse(text):
        captured["text"] = text
        return SAMPLE_ROWS

    monkeypatch.setattr(shortestPath, "parse_schedule_text", fake_parse)
    monkeypatch.setattr(shortestPath, "persist_raw_schedule", lambda text: None)
    monkeypatch.setattr(shortestPath, "save_schedule_entries", lambda entries: captured.setdefault("entries", entries))

    client = shortestPath.app.test_client()
    response = client.post("/api/schedule/import", json={"text": "raw"})

    assert response.status_code == 200
    assert response.get_json()["imported"] == len(SAMPLE_ROWS)
    assert captured["text"] == "raw"
    assert len(captured["entries"]) == len(SAMPLE_ROWS)


def test_import_schedule_text_handles_parse_errors(monkeypatch):

    def boom(_text):
        raise ValueError("boom")

    monkeypatch.setattr(shortestPath, "parse_schedule_text", boom)

    response = shortestPath.app.test_client().post("/api/schedule/import", json={"text": "bad"})
    assert response.status_code == 400


def test_import_schedule_text_rejects_empty_payload(monkeypatch):
    response = shortestPath.app.test_client().post("/api/schedule/import", json={})
    assert response.status_code == 400

    monkeypatch.setattr(shortestPath, "parse_schedule_text", lambda text: [])
    response = shortestPath.app.test_client().post("/api/schedule/import", json={"text": "   "})
    assert response.status_code == 400
