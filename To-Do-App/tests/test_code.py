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

if __name__ == "__main__":
    unittest.main()