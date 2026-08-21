import json
import os
import sqlite3
import sys

# Ensure backend path is in sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def seed_database():
    db_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mahendra_erp.db")
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Ensure timetable_entries table exists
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
            room_number TEXT DEFAULT 'CSE Room 302',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Default period timings
    period_times = {
        1: "9:15-10:05",
        2: "10:05-10:55",
        3: "11:10-12:00",
        4: "12:00-12:50",
        5: "1:45-2:35",
        6: "2:35-3:25",
        7: "3:25-4:15"
    }

    # Faculty pool mapping
    faculty_pool = [
        "Dr. Suresh Iyer", "Dr. M. Parvathi", "Dr. K. Ramesh", "Dr Sasikala D",
        "Dr Premalatha K", "Dr Sathishkumar P", "Dr Sangeethaa S N", "Prof. T. Kavitha",
        "Dr. A. Dinesh", "Prof. B. Lakshmi", "Dr. N. Prakash", "Prof. S. Soundarya"
    ]

    # Sample subject templates per year
    subjects_by_year = {
        2: [
            ("CS8451", "Database Management Systems"),
            ("CS8491", "Computer Architecture"),
            ("CS8492", "Database Systems Lab"),
            ("CS8493", "Operating Systems"),
            ("CS8494", "Software Engineering"),
            ("GE8291", "Environmental Science"),
            ("MA8402", "Probability & Statistics")
        ],
        3: [
            ("CS8591", "Computer Networks"),
            ("CS8592", "Object Oriented Analysis & Design"),
            ("CS8501", "Theory of Computation"),
            ("CS8511", "Networks Laboratory"),
            ("CS8512", "Web Technology Lab"),
            ("OCE551", "Environment and Agriculture"),
            ("CS8551", "Artificial Intelligence")
        ],
        4: [
            ("CS8791", "Cloud Computing"),
            ("CS8792", "Cryptography and Network Security"),
            ("CS8079", "Human Computer Interaction"),
            ("CS8088", "Wireless Adhoc & Sensor Networks"),
            ("CS8711", "Cloud Computing Lab"),
            ("CS8712", "Security Laboratory"),
            ("CS8713", "Project Phase-I")
        ]
    }

    days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
    years = [2, 3, 4]
    sections = ["A", "B", "C", "D"]

    count = 0
    # Seed full 7-period schedule for all 12 classes (2A, 2B, 2C, 2D, 3A, 3B, 3C, 3D, 4A, 4B, 4C, 4D)
    for yr in years:
        for sec in sections:
            subs = subjects_by_year[yr]
            for day in days:
                for period in range(1, 8):
                    entry_id = f"tt_{yr}{sec}_{day[:3].lower()}_p{period}"
                    sub_code, sub_name = subs[(period + ord(sec[0])) % len(subs)]
                    fac_name = faculty_pool[(period + yr + ord(sec[0])) % len(faculty_pool)]
                    room = f"CSE Block, Room {yr}0{ord(sec[0]) - 64}"
                    ptime = period_times[period]

                    cursor.execute("""
                        INSERT OR REPLACE INTO timetable_entries 
                        (id, year_num, section_code, day_of_week, period_number, period_time, subject_code, subject_name, faculty_name, room_number)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """, (entry_id, yr, sec, day, period, ptime, sub_code, sub_name, fac_name, room))
                    count += 1

    conn.commit()
    conn.close()
    print(f"[SUCCESS] Seeded {count} timetable period entries across all 12 classes (2A-2D, 3A-3D, 4A-4D) into database!")

if __name__ == "__main__":
    seed_database()
