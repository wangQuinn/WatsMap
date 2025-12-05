import json
from datetime import datetime

import pytest

from src import schedule_importer


SAMPLE_SCHEDULE = """Fall 2025\n\nMATH 135 - Algebra for Honours Mathematics\n12345 001 LEC MTWF 10:30AM-11:20AM MC 2066 Smith, John 09/04/2025 - 12/04/2025\n67890 101 TUT T 12:30PM-1:20PM MC 2069 Doe, Jane 09/11/2025 - 12/04/2025\n"""


def test_parse_schedule_text_extracts_entries():
    entries = schedule_importer.parse_schedule_text(SAMPLE_SCHEDULE)
    assert len(entries) == 2

    first = entries[0]
    assert first["course_code"] == "MATH 135"
    assert first["course_name"] == "Algebra for Honours Mathematics"
    assert first["component"] == "LEC"
    assert first["start_date"] == "2025-09-04"
    assert first["end_date"] == "2025-12-04"

    second = entries[1]
    assert second["component"] == "TUT"
    assert second["days"] == "T"
    assert second["room"] == "MC 2069"


def test_parse_quest_date_prefers_term_month():
    # Ambiguous date that can be parsed as either March 11 or November 3
    value = "03/11/2025"
    chosen = schedule_importer.parse_quest_date(value, term="Fall 2025")
    assert isinstance(chosen, datetime)
    assert chosen.month == 11
    assert chosen.day == 3


def test_save_and_load_round_trip(tmp_path, monkeypatch):
    data_store = tmp_path / "schedule.json"
    raw_store = tmp_path / "raw.txt"
    monkeypatch.setattr(schedule_importer, "DATA_STORE", data_store)
    monkeypatch.setattr(schedule_importer, "RAW_TEXT_STORE", raw_store)

    sample_entries = schedule_importer.parse_schedule_text(SAMPLE_SCHEDULE)

    schedule_importer.save_schedule_entries(sample_entries)
    loaded = schedule_importer.load_schedule_entries()
    assert loaded == json.loads(data_store.read_text())
    assert loaded[0]["course_code"] == "MATH 135"

    schedule_importer.persist_raw_schedule("raw schedule text")
    assert raw_store.read_text().strip() == "raw schedule text"
