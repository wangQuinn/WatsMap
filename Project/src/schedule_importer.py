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
DEFAULT_HOST = os.getenv("SCHEDULE_DB_HOST", "127.0.0.1")
DEFAULT_PORT = int(os.getenv("SCHEDULE_DB_PORT", "3307"))
DEFAULT_DB = os.getenv("SCHEDULE_DB_NAME", "SE101_Team_29")


def parse_quest_date(value: str):
    for fmt in ("%m/%d/%Y", "%d/%m/%Y"):
        try:
            return datetime.strptime(value, fmt).date()
        except ValueError:
            continue
    raise ValueError(f"time data '{value}' does not match expected Quest formats")

################################################################################
# DB connection (ONLY used for import)
################################################################################

def connect_to_db(host, port, user, password, database):
    try:
        conn = pymysql.connect(
            host=host,
            port=port,
            user=user,
            password=password,
            database=database
        )
        print(f"Connected to database '{database}' as {user}")
        create_table_if_not_exists(conn)
        return conn
    except pymysql.Error as err:
        print(f"Error connecting to database: {err}")
        
        return None

################################################################################
# Create table
################################################################################

def create_table_if_not_exists(conn):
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
    with conn.cursor() as c:
        c.execute(sql)
    conn.commit()


def clear_schedule_table(conn):
    with conn.cursor() as c:
        c.execute("TRUNCATE TABLE ScheduleData")
    conn.commit()

################################################################################
# Session helpers
################################################################################

def save_session(data):
    with open(SESSION_FILE, "w") as f:
        json.dump(data, f)
    print("Session saved.")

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
        print("No active session.")

################################################################################
# Parser
################################################################################

def parse_schedule_text(text):
    entries = []

    term_match = re.search(r"(Winter|Spring|Fall)\s+\d{4}", text)
    term = term_match.group(0) if term_match else "Unknown Term"

    course_blocks = re.split(r"\n(?=[A-Z]{2,4}\s\d{3,4}\s-\s)", text)

    day_token = r"(?:M|T|W|Th|F|Sa|Su)+"
    time_token = r"[\d:AMP ]+-[\d:AMP ]+"
    room_token = r"[A-Za-z0-9\- ]+(?:\s-\s[A-Za-z0-9\- ]+)?"

    pattern = re.compile(
        rf"(?P<class_nbr>\d+)\s+(?P<section>\S+)\s+(?P<component>[A-Z]+)\s+"
        rf"(?P<days>{day_token})\s+(?P<time>{time_token})\s+"
        rf"(?P<room>{room_token})\s+"
        r"(?P<instructor>.+?)\s+"
        r"(?P<start>\d{2}/\d{2}/\d{4})\s*-\s*(?P<end>\d{2}/\d{2}/\d{4})"
    )

    partial_pattern = re.compile(
        rf"(?P<days>{day_token})\s+(?P<time>{time_token})\s+"
        rf"(?P<room>{room_token})\s+"
        r"(?P<instructor>.+?)\s+"
        r"(?P<start>\d{2}/\d{2}/\d{4})\s*-\s*(?P<end>\d{2}/\d{2}/\d{4})"
    )

    for block in course_blocks:
        header_match = re.match(r"([A-Z]{2,4}\s\d{3,4})\s-\s(.+)", block.strip())
        if not header_match:
            continue

        course_code, course_name = header_match.groups()
        seen = set()
        contexts = []

        for m in pattern.finditer(block):
            section = m.group("section")
            component = m.group("component")
            ctx_key = (m.start(), section, component)
            contexts.append(ctx_key)

            key = (
                course_code,
                section,
                component,
                m.group("days"),
                m.group("time"),
                m.group("room").strip(),
                m.group("start"),
                m.group("end"),
            )
            if key in seen:
                continue
            seen.add(key)

            entries.append({
                "term": term,
                "course_code": course_code,
                "course_name": course_name.strip(),
                "section": section,
                "component": component,
                "days": m.group("days"),
                "time": m.group("time"),
                "room": m.group("room").strip(),
                "instructor": m.group("instructor").strip(),
                "start_date": parse_quest_date(m.group("start")),
                "end_date": parse_quest_date(m.group("end")),
            })

        contexts.sort()

        for m in partial_pattern.finditer(block):
            context = None
            for ctx in reversed(contexts):
                if ctx[0] <= m.start():
                    context = ctx
                    break
            if not context:
                continue

            _, section, component = context
            key = (
                course_code,
                section,
                component,
                m.group("days"),
                m.group("time"),
                m.group("room").strip(),
                m.group("start"),
                m.group("end"),
            )
            if key in seen:
                continue
            seen.add(key)

            entries.append({
                "term": term,
                "course_code": course_code,
                "course_name": course_name.strip(),
                "section": section,
                "component": component,
                "days": m.group("days"),
                "time": m.group("time"),
                "room": m.group("room").strip(),
                "instructor": m.group("instructor").strip(),
                "start_date": parse_quest_date(m.group("start")),
                "end_date": parse_quest_date(m.group("end")),
            })

    print(f"Parsed term: {term}")
    return entries

################################################################################
# Insert
################################################################################

def insert_schedule_entries(conn, entries):
    sql = """
    INSERT INTO ScheduleData
    (term, course_code, course_name, section, component, days, time, room, instructor, start_date, end_date)
    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
    """

    with conn.cursor() as c:
        for e in entries:
            c.execute(sql, (
                e["term"], e["course_code"], e["course_name"], e["section"], e["component"],
                e["days"], e["time"], e["room"], e["instructor"],
                e["start_date"], e["end_date"]
            ))
    conn.commit()
    print(f"Inserted {len(entries)} entries.")

################################################################################
# CLI
################################################################################

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["login", "logout", "import"])
    parser.add_argument("-u", "--user")
    parser.add_argument("-p", "--password")
    parser.add_argument("-f", "--file")
    parser.add_argument("--host")
    parser.add_argument("--port")
    parser.add_argument("--database")
    args = parser.parse_args()

    if args.command == "login":
        if not args.user:
            args.user = input("MySQL username: ")
        if not args.password:
            args.password = getpass.getpass("MySQL password: ")
        host = args.host or DEFAULT_HOST
        database = args.database or DEFAULT_DB
        port = int(args.port) if args.port else DEFAULT_PORT
        save_session({
            "user": args.user,
            "password": args.password,
            "database": database,
            "host": host,
            "port": port
        })
        return

    if args.command == "logout":
        clear_session()
        return

    session = load_session()
    if not session:
        print("Not logged in. Run `python schedule_importer.py login` first.")
        return

    host = os.getenv("SCHEDULE_DB_HOST", session.get("host", DEFAULT_HOST))
    port_env = os.getenv("SCHEDULE_DB_PORT")
    port = int(port_env) if port_env else int(session.get("port", DEFAULT_PORT))
    database = os.getenv("SCHEDULE_DB_NAME", session.get("database", DEFAULT_DB))
    conn = connect_to_db(host, port, session["user"], session["password"], database)
    if not conn:
        return

    if args.command == "import":
        if not args.file:
            print("Provide -f/--file with the Quest schedule export.")
            conn.close()
            return
        with open(args.file, "r") as f:
            entries = parse_schedule_text(f.read())
        clear_schedule_table(conn)
        insert_schedule_entries(conn, entries)

    conn.close()

if __name__ == "__main__":
    main()
