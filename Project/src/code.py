################################################################################
# Quest Schedule Parser + MySQL Importer (for SE101_Team_29 database)
################################################################################

import re
import pymysql
import getpass
from datetime import datetime
import os
import json
import argparse

SESSION_FILE = os.path.join(os.path.expanduser("~"), ".schedule_session")

################################################################################
# DB connection
################################################################################

def connect_to_db(host, user, password, database):
    try:
        conn = pymysql.connect(
            host=host,
            user=user,
            password=password,
            database=database
        )
        print(f"✅ Connected to database '{database}' as {user}")
        create_table_if_not_exists(conn)
        return conn
    except pymysql.Error as err:
        print(f"❌ Error connecting to database: {err}")
        return None

################################################################################
# Create table automatically
################################################################################

def create_table_if_not_exists(conn):
    """Create ScheduleData table if it doesn't already exist."""
    sql = """
    CREATE TABLE IF NOT EXISTS ScheduleData (
        id INT AUTO_INCREMENT PRIMARY KEY,
        term VARCHAR(50),
        course_code VARCHAR(50),
        course_name VARCHAR(255),
        section VARCHAR(50),
        component VARCHAR(50),
        days VARCHAR(20),
        time VARCHAR(50),
        room VARCHAR(100),
        instructor VARCHAR(255),
        start_date DATE,
        end_date DATE
    );
    """
    try:
        with conn.cursor() as cursor:
            cursor.execute(sql)
        conn.commit()
        print("🗂️ Verified ScheduleData table exists.")
    except pymysql.Error as err:
        print(f"❌ Error creating table: {err}")

################################################################################
# Session management
################################################################################

def save_session(data):
    with open(SESSION_FILE, "w") as f:
        json.dump(data, f)
    print("🔐 Session saved.")

def load_session():
    if os.path.exists(SESSION_FILE):
        with open(SESSION_FILE, "r") as f:
            return json.load(f)
    return None

def clear_session():
    if os.path.exists(SESSION_FILE):
        os.remove(SESSION_FILE)
        print("Session cleared.")
    else:
        print("No active session found.")

################################################################################
# Parser Logic
################################################################################

def parse_schedule_text(text):
    """Parse Quest schedule text into structured entries."""
    entries = []

    # Detect the term (e.g., 'Fall 2025 | Undergraduate | University of Waterloo')
    term_match = re.search(r"(Winter|Spring|Fall)\s+\d{4}", text)
    term = term_match.group(0) if term_match else "Unknown Term"

    # Split by course header like "CS 137 - Programming Principles"
    course_blocks = re.split(r"\n(?=[A-Z]{2,4}\s\d{3,4}\s-\s)", text)
    for block in course_blocks:
        header_match = re.match(r"([A-Z]{2,4}\s\d{3,4})\s-\s(.+)", block.strip())
        if not header_match:
            continue

        course_code, course_name = header_match.groups()

        # Each component block (LEC, LAB, TUT)
        pattern = re.compile(
            r"(?P<class_nbr>\d+)\s+(?P<section>\S+)\s+(?P<component>[A-Z]+)\s+"
            r"(?P<days>[MTWThFSaSu]+)\s(?P<time>[\d:AMP -]+)\s+"
            r"(?P<room>[A-Z0-9 ]+)\s+"
            r"(?P<instructor>.+?)\s+"
            r"(?P<start>\d{2}/\d{2}/\d{4})\s*-\s*(?P<end>\d{2}/\d{2}/\d{4})"
        )

        for m in pattern.finditer(block):
            entry = {
                "term": term,
                "course_code": course_code,
                "course_name": course_name.strip(),
                "section": m.group("section"),
                "component": m.group("component"),
                "days": m.group("days"),
                "time": m.group("time"),
                "room": m.group("room").strip(),
                "instructor": m.group("instructor").strip(),
                "start_date": datetime.strptime(m.group("start"), "%m/%d/%Y").date(),
                "end_date": datetime.strptime(m.group("end"), "%m/%d/%Y").date(),
            }
            entries.append(entry)

    print(f"📅 Detected term: {term}")
    return entries

################################################################################
# Database insertion
################################################################################

def insert_schedule_entries(conn, entries):
    if not entries:
        print("⚠️ No valid class entries found.")
        return

    sql = """
    INSERT INTO ScheduleData
    (term, course_code, course_name, section, component, days, time, room, instructor, start_date, end_date)
    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
    """

    try:
        with conn.cursor() as cursor:
            for e in entries:
                cursor.execute(sql, (
                    e["term"], e["course_code"], e["course_name"], e["section"], e["component"],
                    e["days"], e["time"], e["room"], e["instructor"],
                    e["start_date"], e["end_date"]
                ))
        conn.commit()
        print(f"✅ Inserted {len(entries)} entries into ScheduleData.")
    except pymysql.Error as err:
        print(f"❌ Error inserting entries: {err}")
        conn.rollback()

################################################################################
# Command-line interface
################################################################################

def main():
    parser = argparse.ArgumentParser(description="Quest Schedule Importer for SE101_Team_29")
    parser.add_argument("command", choices=["login", "logout", "import"], help="Action to perform")
    parser.add_argument("-H", "--host", default="riku.shoshin.uwaterloo.ca")
    parser.add_argument("-d", "--database", default="SE101_Team_29")
    parser.add_argument("-u", "--user")
    parser.add_argument("-p", "--password")
    parser.add_argument("-f", "--file", help="Path to schedule text file")
    args = parser.parse_args()

    # LOGIN
    if args.command == "login":
        if not args.user:
            args.user = input("MySQL username: ")
        if not args.password:
            args.password = getpass.getpass("MySQL password: ")
        data = {"host": args.host, "user": args.user, "password": args.password, "database": args.database}
        save_session(data)
        return

    # LOGOUT
    if args.command == "logout":
        clear_session()
        return

    # IMPORT
    session = load_session()
    if not session:
        print("❌ Not logged in. Run `python code.py login -u <username> -p` first.")
        return

    conn = connect_to_db(session["host"], session["user"], session["password"], session["database"])
    if not conn:
        return

    if args.command == "import":
        if not args.file or not os.path.exists(args.file):
            print("❌ Please provide a valid text file path using -f.")
            return
        with open(args.file, "r", encoding="utf-8") as f:
            text = f.read()
        entries = parse_schedule_text(text)
        insert_schedule_entries(conn, entries)

    conn.close()

if __name__ == "__main__":
    main()
