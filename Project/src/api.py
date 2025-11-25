from flask import Flask, request, jsonify
import pymysql
import json
import os
from datetime import datetime

app = Flask(__name__)

SESSION_FILE = os.path.join(os.path.expanduser("~"), ".schedule_session")

def load_session():
    if os.path.exists(SESSION_FILE):
        with open(SESSION_FILE) as f:
            return json.load(f)
    return None

def db_connect():
    session = load_session()
    if not session:
        raise Exception("Not logged in.")

    return pymysql.connect(
        host="127.0.0.1",
        port=3307,
        user=session["user"],
        password=session["password"],
        database=session["database"],
        cursorclass=pymysql.cursors.DictCursor
    )

def extract_building(room):
    return room.split()[0] if room else "UNKNOWN"

def weekday_letter(date):
    mapping = {
        0: "M",
        1: "T",
        2: "W",
        3: "Th",
        4: "F",
        5: "Sa",
        6: "Su"
    }
    return mapping[date.weekday()]

@app.route("/travel", methods=["GET"])
def get_travel():
    """Return ordered building-to-building travel list for a given date."""
    
    date_str = request.args.get("date")
    if not date_str:
        return jsonify({"error": "Missing ?date=YYYY-MM-DD"}), 400

    try:
        date_obj = datetime.strptime(date_str, "%Y-%m-%d").date()
    except:
        return jsonify({"error": "Date must be YYYY-MM-DD"}), 400

    day_letter = weekday_letter(date_obj)

    conn = db_connect()
    with conn.cursor() as c:
        c.execute("""
            SELECT room, time 
            FROM ScheduleData
            WHERE %s BETWEEN start_date AND end_date
            AND days LIKE %s
            ORDER BY time
        """, (date_obj, f"%{day_letter}%"))

        rows = c.fetchall()

    buildings = [extract_building(r["room"]) for r in rows]

    travel = []
    for i in range(len(buildings) - 1):
        travel.append({
            "from": buildings[i],
            "to": buildings[i+1]
        })

    return jsonify(travel)

if __name__ == "__main__":
    app.run(debug=True)
