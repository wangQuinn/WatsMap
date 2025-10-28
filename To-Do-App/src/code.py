################################################################################
#
# To-Do App with PyMySQL
# To log in to mysql: mysql -u <userid> -p -h riku.shoshin.uwaterloo.ca

"""
HOW TO SET UP THE SQL: 
USE SE101_Team_29;
CREATE TABLE IF NOT EXISTS ToDoData (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item VARCHAR(255) NOT NULL,
    type VARCHAR(100),
    started DATETIME,
    due DATETIME,
    done BOOLEAN DEFAULT NULL
);
"""

#
################################################################################

import pymysql
import getpass
import argparse
import logging
import os
import sys
from datetime import datetime

## login thing


SESSION_FILE = os.path.join(os.path.expanduser("~"), ".todo_session")


### Logging setup

LOG_DIR = os.path.join(os.path.dirname(__file__), "..", "logs")
os.makedirs(LOG_DIR, exist_ok=True)

logging.basicConfig(
    filename=os.path.join(LOG_DIR, "todo.log"),
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s"
)
logger = logging.getLogger("todo")

################################################################################
# Optional password parser
################################################################################

class OptionalPassword(argparse.Action):
    def __call__(self, parser, namespace, values, option_string=None):
        if values is None:
            setattr(namespace, self.dest, True)
        else:
            setattr(namespace, self.dest, values)

################################################################################
# Argument parsing
################################################################################

def parseInput(defaultHost="riku.shoshin.uwaterloo.ca", defaultDatabase="SE101_Team_29", defaultUser= None, defaultPassword=None):
    
    parser = argparse.ArgumentParser(description="To-Do App with MySQL")

    parser.add_argument('-H', '--hostname', default=defaultHost, help="Hostname")
    parser.add_argument('-d', '--database', default=defaultDatabase, help="Database")
    parser.add_argument('-u', '--username', default=defaultUser, help="Username")

    parser.add_argument("command", choices=["add", "update", "next", "delete", "login", "logout"], help="Command to execute")

    # args for add()
    parser.add_argument("-i", "--item", help="Task description")
    parser.add_argument("-t", "--type", help="Task type/category")
    parser.add_argument("-S", "--started", help="Start time (YYYY-MM-DD HH:MM:SS)")
    parser.add_argument("-D", "--due", help="Due time (YYYY-MM-DD HH:MM:SS)")
    parser.add_argument("--done", action="store_true", help="Mark task as done (update only)")

    # args for delete()
    parser.add_argument("--id", dest="id_", type=int, help="Id of the task to delete")

    parser.add_argument('-p', '--password', nargs='?', action=OptionalPassword, help="Password (optional)")
    
    args = parser.parse_args()


    #prompt for password if flag is used without value

    if args.password is None:
        args.password = defaultPassword
    elif args.password is True:
        args.password = getpass.getpass(
            prompt=f"Enter MySQL password for user '{args.username}' on host '{args.hostname}': "
        )

    return args

################################################################################
# DB connection
################################################################################

def connect2DB(args):
    try:
        connection = pymysql.connect(
            host     = args.hostname,
            user     = args.username,
            database = args.database,
            password = args.password
        )
        if not connection:
            return None

        with connection.cursor() as cursor:
            cursor.execute("SELECT USER();")
            current_user = cursor.fetchone()[0]

        print(f" Connected to MySQL as {current_user}")
        return connection
    
        
    except pymysql.Error as err:
        print(f"Error: {err}")
        return None

import json

def save_session(args):
    """Save login credentials to a local session file."""
    data = {
        "hostname": args.hostname,
        "database": args.database,
        "username": args.username,
        "password": args.password,
    }
    with open(SESSION_FILE, "w") as f:
        json.dump(data, f)
    print(f"Session saved. You’re now logged in as {args.username}.")

def load_session():
    """Load login credentials from session file if available."""
    if os.path.exists(SESSION_FILE):
        with open(SESSION_FILE, "r") as f:
            data = json.load(f)
        return argparse.Namespace(**data)
    return None

def clear_session():
    """Delete the saved session."""
    if os.path.exists(SESSION_FILE):
        os.remove(SESSION_FILE)
        print("Session cleared — you are now logged out.")
    else:
        print("No session found.")

################################################################################
# Core functions
################################################################################

################################################################################

#HOW TO LOG IN: 
# make sure you are in the src folder project_team_29/To-Do-App/src:
# RUN:
# python code.py login -u your_mysql_username -p


#HOW TO RUN FUNCTIONS: 
# python code.py add

#HOW TO SEE THE UPDATES IN THE TABLE 
# login to sql:
# mysql -u <userid> -p -h riku.shoshin.uwaterloo.ca
#show databases;
# use SE101_Team_29
# show tables;
# select * from Grades;

#HOW TO LOGOUT
# python code.py logout
################################################################################

def add(conn, item = None, type_ = None, started = None, due =None):
    print(" Add a New Task")
    logger.info(f"add() called with item={item}, type={type_}, started={started}, due={due}")
    
    if not item:
        item = input("Task description: ")
    if not type_:
        type_ = input("Task type/catergory: ")
    if not started:
        started = input("Start time (YYYY-MM-DD HH:MM:SS) [optional]: ") or None
    if not due:
        due = input("End time (YYYY-MM-DD HH:MM:SS) [optional]: ") or None

    for label, val in [("started", started), ("due", due)]:
        if val:
            try:
                datetime.strptime(val, "%Y-%m-%d %H:%M:%S")
            except ValueError:
                print(f" Invalid {label} format. Expected 'YYYY-MM-DD HH:MM:SS'.")
                return
    try:
        with conn.cursor() as cursor:
            
            sql = """
            INSERT INTO ToDoData (item, type, started, due, done)
            VALUES (%s, %s, %s, %s, NULL)
            """
            cursor.execute(sql, (item, type_, started, due))
        conn.commit()
        logger.info("Item added successfully")
        print("\n Item added successfully")
    except pymysql.Error as err:
        logger.error(f"Error adding item: {err}")
        print("Error adding item")
        raise

################################################################################

def delete(conn, id_ = None):
    print(" Delete an Existing Task")
    logger.info(f"delete() called with id={id_}")

    if not id_:
        try:
            id_ = int(input("Id of the task to delete: "))
        except ValueError:
            print(" Invalid id. Please enter a number")
            return

    try:
        with conn.cursor() as cursor:
            sql = """SELECT item FROM ToDoData WHERE id = %s"""
            cursor.execute(sql, (id_,))
            row = cursor.fetchone()
        
        if not row: 
            print(f" No task found with id {id_}")
            return
        
        print(f'\n deleting task "{row[0]}"')
        
        with conn.cursor() as cursor:
            sql = """DELETE FROM ToDoData WHERE id = %s"""
            cursor.execute(sql, (id_,))
        conn.commit()

        logger.info("Item deleted successfully")
        print("\n Item deleted successfully")
    
    except pymysql.Error as err:
        logger.error(f"Error deleting item: {err}")
        print("Error deleting item")
        raise


if __name__ == "__main__":
    args = parseInput()

    # LOGIN command
    if args.command == "login":
        if not args.username:
            args.username = input("MySQL username: ")
        if not args.password:
            args.password = getpass.getpass(f"MySQL password for {args.username}: ")
        conn = connect2DB(args)
        if conn:
            save_session(args)
            conn.close()
        sys.exit(0)

    # LOGOUT command
    elif args.command == "logout":
        clear_session()
        sys.exit(0)

    # Load session if exists
    session_args = load_session()
    if session_args and not args.username:
        args.username = session_args.username
        args.password = session_args.password
        args.hostname = session_args.hostname
        args.database = session_args.database
    elif not session_args and args.command != "login":
        print("Not logged in. Run `python code.py login` first.")
        sys.exit(1)

    conn = connect2DB(args)
    if not conn:
        sys.exit(1)


    ## New commands get added here :

    if args.command == "add":
        add(conn, args.item, args.type, args.started, args.due)
    elif args.command == "delete":
        delete(conn, args.id_)
    else:
        print(f" Command '{args.command}' not found yet.")

    conn.close()
