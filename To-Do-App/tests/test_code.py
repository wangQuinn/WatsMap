import unittest
from unittest.mock import patch, MagicMock
from datetime import datetime
import pymysql
import sys
import os

# Add the parent directory to the Python path to import the code module
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from src import code

class TestAddFunction(unittest.TestCase):
    def setUp(self):
        """Set up test fixtures before each test method."""
        self.conn = MagicMock()
        self.cursor = MagicMock()
        self.conn.cursor.return_value = self.cursor
        self.conn.cursor.return_value.__enter__.return_value = self.cursor

    def test_add_task_with_all_parameters(self):
        """Test adding a task with all parameters provided."""
        # Test data
        test_item = "Complete project"
        test_type = "work"
        test_started = "2025-01-01 09:00:00"
        test_due = "2025-01-15 17:00:00"
        
        # Call the function
        result = code.add(self.conn, test_item, test_type, test_started, test_due)
        
        # Assert the SQL query was called with correct parameters
        self.cursor.execute.assert_called_once()
        args, kwargs = self.cursor.execute.call_args
        self.assertIn("INSERT INTO ToDoData", args[0])
        self.assertIn("(%s, %s, %s, %s)", args[0])
        
        # Verify the parameters were passed correctly
        self.assertEqual(args[1], (test_item, test_type, test_started, test_due))
        self.conn.commit.assert_called_once()
        self.assertTrue(result)

    def test_add_task_with_required_parameters_only(self):
        """Test adding a task with only required parameters."""
        # Test data
        test_item = "Buy groceries"
        
        # Call the function
        with patch('builtins.input', side_effect=[test_item, ""]):
            result = code.add(self.conn)
        
        # Assert the SQL query was called with correct parameters
        self.cursor.execute.assert_called_once()
        args, kwargs = self.cursor.execute.call_args
        self.assertIn("INSERT INTO ToDoData", args[0])
        
        # Verify the parameters were passed correctly (type should be None)
        self.assertIn("(%s, NULL, NULL, NULL)", args[0])
        self.assertIn(test_item, args[1])
        self.conn.commit.assert_called_once()
        self.assertTrue(result)

    def test_add_task_with_invalid_datetime_format(self):
        """Test adding a task with invalid datetime format."""
        # Test data with invalid datetime format
        test_item = "Invalid datetime task"
        test_type = "test"
        invalid_datetime = "2025-13-45 25:61:61"  # Invalid datetime
        
        # Call the function with invalid datetime
        with patch('builtins.input', side_effect=[test_item, test_type, invalid_datetime, ""]):
            result = code.add(self.conn)
        
        # The function should still execute the query but with NULL for the invalid datetime
        self.cursor.execute.assert_called_once()
        args, kwargs = self.cursor.execute.call_args
        self.assertIn("INSERT INTO ToDoData", args[0])
        
        # The invalid datetime should be replaced with None
        self.assertIn("(%s, %s, NULL, NULL)", args[0])
        self.conn.commit.assert_called_once()
        self.assertTrue(result)

    def test_add_task_with_database_error(self):
        """Test handling of database errors during task addition."""
        # Mock a database error
        self.cursor.execute.side_effect = pymysql.Error("Database error")
        
        # Call the function
        result = code.add(self.conn, "Test task")
        
        # Verify the error was handled and the function returned False
        self.assertFalse(result)
        self.conn.rollback.assert_called_once()

    def test_add_task_with_commit_error(self):
        """Test handling of commit errors after successful query execution."""
        # Mock a commit error
        self.conn.commit.side_effect = pymysql.Error("Commit failed")
        
        # Call the function
        result = code.add(self.conn, "Test task")
        
        # Verify the error was handled and the function returned False
        self.assertFalse(result)
        self.conn.rollback.assert_called_once()

class TestDeleteFunction(unittest.TestCase):
    def setUp(self):
        """Set up mock connection and cursor before each test."""
        self.conn = MagicMock()
        self.cursor = MagicMock()
        self.conn.cursor.return_value = self.cursor
        self.conn.cursor.return_value.__enter__.return_value = self.cursor

    def test_delete_existing_task(self):
        """Test deleting a valid task that exists."""
        # Mock database to return a row for the given ID
        self.cursor.fetchone.return_value = ("Complete project",)

        result = code.delete(self.conn, 1)

        # Verify select and delete queries were executed correctly
        self.assertEqual(self.cursor.execute.call_count, 2)
        first_query, first_args = self.cursor.execute.call_args_list[0][0]
        second_query, second_args = self.cursor.execute.call_args_list[1][0]
        self.assertIn("SELECT item FROM ToDoData", first_query)
        self.assertIn("DELETE FROM ToDoData", second_query)
        self.assertEqual(first_args[1], (1,))
        self.assertEqual(second_args[1], (1,))

        # Commit should be called once
        self.conn.commit.assert_called_once()

    def test_delete_nonexistent_task(self):
        """Test attempting to delete a task with an ID that doesn’t exist."""
        # Mock database returning no row
        self.cursor.fetchone.return_value = Nonegi

        with patch("builtins.print") as mock_print:
            code.delete(self.conn, 999)

            # Verify message printed
            mock_print.assert_any_call(" No task found with id 999")

        # Ensure only SELECT query ran
        self.cursor.execute.assert_called_once()
        self.conn.commit.assert_not_called()

    def test_delete_invalid_id_input(self):
        """Test invalid (non-integer) ID input."""
        with patch("builtins.input", return_value="abc"), \
             patch("builtins.print") as mock_print:
            code.delete(self.conn)

            mock_print.assert_any_call(" Invalid id. Please enter a number")
        self.cursor.execute.assert_not_called()
        self.conn.commit.assert_not_called()

    def test_delete_database_error_on_select(self):
        """Test database error raised during the SELECT query."""
        self.cursor.execute.side_effect = [pymysql.Error("DB Error")]

        with self.assertRaises(pymysql.Error):
            code.delete(self.conn, 2)
        self.conn.rollback.assert_not_called()  # delete() raises immediately

    def test_delete_database_error_on_delete(self):
        """Test database error raised during the DELETE query."""
        # First query (SELECT) returns a valid row
        self.cursor.fetchone.return_value = ("Task X",)
        # Second query (DELETE) raises an error
        self.cursor.execute.side_effect = [None, pymysql.Error("DB Error")]

        with self.assertRaises(pymysql.Error):
            code.delete(self.conn, 3)

        # Commit shouldn’t happen if delete fails
        self.conn.commit.assert_not_called()

class TestTomorrowFunction(unittest.TestCase):
    def setUp(self):
        """Set up mock connection and cursor before each test."""
        self.conn = MagicMock()
        self.cursor = MagicMock()
        self.conn.cursor.return_value = self.cursor
        self.conn.cursor.return_value.__enter__.return_value = self.cursor

    def test_tomorrow_tasks_found(self):
        """Test that tasks due tomorrow are retrieved correctly."""
        fake_results = [
            ("Finish report", "work", "2025-11-12 10:00:00"),
            ("Buy milk", "personal", "2025-11-12 18:00:00")
        ]
        self.cursor.fetchall.return_value = fake_results

        with patch("builtins.print") as mock_print:
            code.tomorrow(self.conn)

            # SQL query should be called once
            self.cursor.execute.assert_called_once()
            args, kwargs = self.cursor.execute.call_args
            self.assertIn("SELECT", args[0])
            self.assertIn("due", args[0])

            # Prints each task
            for task in fake_results:
                mock_print.assert_any_call(f"{task[0]} — {task[1]} — {task[2]}")

    def test_tomorrow_no_tasks(self):
        """Test when there are no tasks due tomorrow."""
        self.cursor.fetchall.return_value = []

        with patch("builtins.print") as mock_print:
            code.tomorrow(self.conn)

            self.cursor.execute.assert_called_once()
            mock_print.assert_any_call(" No tasks due tomorrow!")

    def test_tomorrow_database_error(self):
        """Test database error handling during query execution."""
        self.cursor.execute.side_effect = pymysql.Error("Database error")

        with patch("builtins.print") as mock_print:
            result = code.tomorrow(self.conn)

            mock_print.assert_any_call("Error retrieving tasks for tomorrow")
            self.assertFalse(result)

    def test_tomorrow_query_format(self):
        """Test that the SQL query uses correct date comparison logic."""
        # We expect something like WHERE DATE(due) = CURDATE() + INTERVAL 1 DAY     
        code.tomorrow(self.conn)
        self.cursor.execute.assert_called_once()
        query_text = self.cursor.execute.call_args[0][0]
        self.assertIn("CURDATE()", query_text)
        self.assertIn("INTERVAL 1 DAY", query_text)


if __name__ == "__main__":
    unittest.main()