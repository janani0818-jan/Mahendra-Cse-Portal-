import sqlite3
import os
import uuid
from datetime import datetime

fourth_year_schedules = {
  'A': {
    'Monday': ['KE', 'NS', 'KE', 'CC LAB', 'C/L/S', 'SQM', 'HCI'],
    'Tuesday': ['CC', 'NS', 'IRT', 'SQM', 'IRT', 'HCI', 'CC'],
    'Wednesday': ['CC', 'SQM', 'NS', 'IRT', 'PROJECT WORK', 'PROJECT WORK', 'PROJECT WORK'],
    'Thursday': ['KE', 'HCI', 'NS LAB', 'NS LAB', 'CC', 'IRT', 'NS'],
    'Friday': ['IRT', 'KE', 'CC', 'SQM', 'NS', 'SQM', 'HCI']
  },
  'B': {
    'Monday': ['KE', 'SQM', 'KE', 'IRT', 'CC', 'NS LAB', 'NS LAB'],
    'Tuesday': ['NS', 'SQM', 'HCI', 'CC', 'C/L/S', 'IRT', 'NS'],
    'Wednesday': ['HCI', 'CC', 'PROJECT WORK', 'PROJECT WORK', 'NS', 'CC LAB', 'CC LAB'],
    'Thursday': ['CC', 'IRT', 'NS', 'KE', 'HCI', 'SQM', 'IRT'],
    'Friday': ['KE', 'SQM', 'NS', 'CC', 'IRT', 'HCI', 'IRT']
  },
  'C': {
    'Monday': ['HCI', 'CC', 'SQM', 'KE', 'C/L/S', 'NS', 'IRT'],
    'Tuesday': ['HCI', 'NS', 'NS LAB', 'NS LAB', 'HCI', 'SQM', 'CC'],
    'Wednesday': ['NS', 'IRT', 'CC LAB', 'CC LAB', 'CC', 'KE', 'SQM'],
    'Thursday': ['IRT', 'KE', 'PROJECT WORK', 'PROJECT WORK', 'NS', 'SQM', 'HCI'],
    'Friday': ['IRT', 'SQM', 'KE', 'HCI', 'KE', 'CC', 'NS']
  },
  'D': {
    'Monday': ['PROJECT WORK', 'PROJECT WORK', 'IRT', 'SQM', 'KE', 'SQM', 'KE'],
    'Tuesday': ['HCI', 'KE', 'CC', 'IRT', 'CC', 'NS', 'KE'],
    'Wednesday': ['HCI', 'C/L/S', 'SQM', 'IRT', 'NS', 'NS LAB', 'NS LAB'],
    'Thursday': ['NS', 'CC', 'NS', 'SQM', 'HCI', 'SQM', 'IRT'],
    'Friday': ['CC LAB', 'CC LAB', 'IRT', 'HCI', 'NS', 'KE', 'CC']
  }
}

faculty_map = {
  'A': {
    'NS': 'Mr. K. Meiyalagan',
    'CC': 'Mr. M. Tamizharasan',
    'IRT': 'Mr. M. Vignesh',
    'SQM': 'Ms. R. Jeevadharshini',
    'HCI': 'Mrs. M. Brindha',
    'KE': 'Mrs. R. Sowmiya',
    'NS LAB': 'Mrs. R. Sowmiya',
    'CC LAB': 'Mr. M. Tamizharasan',
    'PROJECT WORK': 'Mrs. R. Sowmiya',
    'C/L/S': 'Mrs. R. Sowmiya'
  },
  'B': {
    'NS': 'Mr. K. Meiyalagan',
    'CC': 'Mr. M. Tamizharasan',
    'IRT': 'Mr. M. Vignesh',
    'SQM': 'Dr. J. Stanly Jayaprakash',
    'HCI': 'Mrs. P. Jayasutha',
    'KE': 'Mrs. A. Aruna',
    'NS LAB': 'Mrs. A. Aruna',
    'CC LAB': 'Mr. M. Vignesh',
    'PROJECT WORK': 'Mrs. A. Aruna',
    'C/L/S': 'Mrs. A. Aruna'
  },
  'C': {
    'NS': 'Mr. N. Sankar',
    'CC': 'Mr. M. Tamizharasan',
    'IRT': 'Mrs. P. Banupriya',
    'SQM': 'Mr. R. Ashok Kumar',
    'HCI': 'Mrs. P. Jayasutha',
    'KE': 'Mrs. A. Aruna',
    'NS LAB': 'Mr. N. Sankar',
    'CC LAB': 'Mr. M. Tamizharasan',
    'PROJECT WORK': 'Mrs. P. Jayasutha',
    'C/L/S': 'Mrs. P. Jayasutha'
  },
  'D': {
    'NS': 'Mr. N. Sankar',
    'CC': 'Mr. K. Meiyalagan',
    'IRT': 'Mr. R. Durairam',
    'SQM': 'Mr. A. Mohanasundaram',
    'HCI': 'Mrs. M. Brindha',
    'KE': 'Mrs. R. Sowmiya',
    'NS LAB': 'Mr. A. Mohanasundaram',
    'CC LAB': 'Mrs. M. Brindha',
    'PROJECT WORK': 'Mrs. M. Brindha',
    'C/L/S': 'Mrs. M. Brindha'
  }
}

def seed_db_file(db_path):
    if not os.path.exists(db_path):
        return
    print(f"Seeding 4th Year into database at: {db_path}")
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS timetable_entries (
            id TEXT PRIMARY KEY,
            year_num INTEGER NOT NULL,
            section_code TEXT NOT NULL,
            day_of_week TEXT NOT NULL,
            period_number INTEGER NOT NULL,
            period_time TEXT,
            subject_code TEXT,
            subject_name TEXT NOT NULL,
            faculty_name TEXT NOT NULL,
            room_number TEXT DEFAULT 'CSE Room 402',
            is_active INTEGER DEFAULT 1,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
    """)

    cursor.execute("DELETE FROM timetable_entries WHERE year_num = 4;")

    inserted = 0
    for sec, days in fourth_year_schedules.items():
        for day_name, periods in days.items():
            for p_idx, sub_code in enumerate(periods):
                entry_id = str(uuid.uuid4())
                period_num = p_idx + 1
                period_time = f"Period {period_num}"
                fac = faculty_map[sec].get(sub_code, 'Faculty Staff')
                room = f"CSE Block 4th Year Sec-{sec}"

                try:
                    cursor.execute("""
                        INSERT INTO timetable_entries 
                        (id, year_num, section_code, day_of_week, period_number, period_time, subject_code, subject_name, faculty_name, room_number, is_active, created_at, updated_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?);
                    """, (
                        entry_id, 4, sec, day_name, period_num, period_time,
                        sub_code, sub_code, fac, room,
                        datetime.now().isoformat(), datetime.now().isoformat()
                    ))
                except sqlite3.OperationalError:
                    cursor.execute("""
                        INSERT INTO timetable_entries 
                        (id, year_num, section_code, day_of_week, period_number, period_time, subject_code, subject_name, faculty_name, room_number, created_at, updated_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
                    """, (
                        entry_id, 4, sec, day_name, period_num, period_time,
                        sub_code, sub_code, fac, room,
                        datetime.now().isoformat(), datetime.now().isoformat()
                    ))
                inserted += 1

    conn.commit()
    conn.close()
    print(f"Successfully inserted {inserted} 4th Year timetable slots into {db_path}!")

if __name__ == '__main__':
    paths = [
        "mahendra_erp.db",
        "backend/mahendra_erp.db",
        r"D:\mahendra_cse_erp\mahendra_erp.db",
        r"D:\mahendra_cse_erp\backend\mahendra_erp.db"
    ]
    for p in paths:
        seed_db_file(p)
