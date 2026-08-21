import sqlite3
import os
import sys
from datetime import datetime

def seed_db_file(db_path):
    print(f"Seeding database at: {db_path}")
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
            room_number TEXT DEFAULT 'CSE Room 303',
            is_active INTEGER DEFAULT 1,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    period_times = {
        1: "09:20 AM - 10:15 AM",
        2: "10:15 AM - 11:10 AM",
        3: "11:20 AM - 12:15 PM",
        4: "12:15 PM - 01:10 PM",
        5: "02:00 PM - 02:50 PM",
        6: "02:50 PM - 03:40 PM",
        7: "03:40 PM - 04:30 PM"
    }

    # Faculty & Subject Mappings per Section for 3rd Year (Sem V, Batch 2024-2028)
    faculty_mappings = {
        'A': {
            'CN': ('CN', 'Computer Networks (CS24151)', 'Mrs.C.B.Mayuri, AP/CSE'),
            'PCD': ('PCD', 'Principles of Compiler Design (CS24152)', 'Mr.R.Durairam, AP/CSE'),
            'MLT': ('MLT', 'Machine Learning Techniques (CS24153)', 'Mr.C.Krishnan, AP/CSE'),
            'STA': ('STA', 'Software Testing and Automation (CS24525)', 'Mrs.M.Parvathi, AP/CSE'),
            'AJP': ('AJP', 'Advanced Java Programming (CS24608)', 'Mrs.P.Ramya, AP/CSE'),
            'COI': ('COI', 'Constitution Of India (MC24005)', 'Dr.P.Jamunarani, Hod/Che'),
            'APTITUDE': ('APTITUDE', 'Interpretation & Critical Thinking (MA24651)', 'Trainer - 1'),
            'CNLAB': ('CN LAB', 'Computer Networks Laboratory (CS24361)', 'Mrs.C.B.Mayuri, AP/CSE'),
            'MLTLAB': ('MLT LAB', 'Machine Learning Techniques Laboratory (CS24352)','Mrs.M.Parvathi, AP/CSE'),
            'IS&SS LAB': ('JS & SS LAB', 'Interview Skills & Soft Skills Laboratory (CS24363)', 'Mr.B.Vijayan, AP/English'),
        },
        'B': {
            'CN': ('CN', 'Computer Networks (CS24351)', 'Mrs.G.Deepa, AP/CSE'),
            'PCD': ('PCD', 'Principles of Compiler Design (CS24352)', 'Mrs.P.Banupriya, AP/CSE'),
            'MLT': ('MLT', 'Machine Learning Techniques (CS24353)', 'Mr.C.Krishnan, AP/CSE'),
            'STA': ('STA', 'Software Testing and Automation (CS24354)', 'Mrs.M.Parvathi, AP/CSE'),
            'AJP': ('AJP', 'Advanced Java Programming (CS24355)', 'Ms.P.Ramya, Lect/CSE'),
            'COI': ('COI', 'Constitution Of India (MC24005)', 'Mr.K.Mahesh, AP/Civ'),
            'APTITUDE': ('APTITUDE', 'Interpretation & Critical Thinking (MA24351)', 'Trainer - 1'),
            'CN LAB': ('CN LAB', 'Computer Networks Laboratory (CS24361)', 'Mrs.G.Deepa, AP/CSE'),
            'MLT LAB': ('MLT LAB', 'Machine Learning Techniques Laboratory (CS24362)', 'Mr.C.Krishnan, AP/CSE'),
            'JS & SS LAB': ('JS & SS LAB', 'Interview Skills & Soft Skills Laboratory (CS24363)', 'Ms.R.Gowri, AP/English'),        },
        'C': {
            'CN': ('CN', 'Computer Networks (CS24351)', 'Mrs.C.B.Mayuri, AP/CSE'),
            'PCD': ('PCD', 'Principles of Compiler Design (CS24352)', 'Mr.R.Durairam, AP/CSE'),
            'MLT': ('MLT', 'Machine Learning Techniques (CS24353)', 'Mrs.G.Divyabharathi, AP/CSE'),
            'STA': ('STA', 'Software Testing and Automation (CS24354)', 'Mr.R.Ashok Kumar, AP/CSE'),
            'AJP': ('AJP', 'Advanced Java Programming (CS24355)', 'Mrs.P.Thangam, Lect/CSE'),
            'COI': ('COI', 'Constitution Of India (MC24005)', 'Mr.T.Periyasamy, AP/Che'),
            'APTITUDE': ('APTITUDE', 'Interpretation & Critical Thinking (MA24351)', 'Trainer - 1'),
            'CN LAB': ('CN LAB', 'Computer Networks Laboratory (CS24361)', 'Mr.R.Durairam, AP/CSE'),
            'MLT LAB': ('MLT LAB', 'Machine Learning Techniques Laboratory (CS24362)', 'Mrs.G.Divyabharathi, AP/CSE'),
            'JS & SS LAB': ('JS & SS LAB', 'Java & Soft Skills Laboratory (CS24363)', 'Mrs.P.Thangam, Lect/CSE'),
        },
        'D': {
            'CN': ('CN', 'Computer Networks (CS24151)', 'Mrs.C.B.Mayuri, AP/CSE'),
            'PCD': ('PCD', 'Principles of Compiler Design (CS24152)', 'Mrs.P.Banupriya, AP/CSE'),
            'MLT': ('MLT', 'Machine Learning Techniques (CS24153)', 'Mrs.G.Divyabharathia, AP/CSE'),
            'STA': ('STA', 'Software Testing and Automation (CS24525)', 'Mr.R.Ashok Kumar, AP/CSE'),
            'AJP': ('AJP', 'Advanced Java Programming (CS24355)', 'Mrs.P.Thangam, Lect/CSE'),
            'COI': ('COI', 'Constitution Of India (MC24005)', 'Mrs.S.Shabeetha, AP/Che'),
            'APTITUDE': ('APTITUDE', 'Interpretation & Critical Thinking (MA24651)', 'Trainer - 1'),
            'CN LAB': ('CN LAB', 'Computer Networks Laboratory (CS24361)', 'Mr.R.Ashok Kumar, AP/CSE'),
            'MLT LAB': ('MLT LAB', 'Machine Learning Techniques Laboratory (CS24362)', 'Mrs.P.Banupriya, AP/CSE'),
            'IS & SS LAB': ('JS & SS LAB', 'Interview Skills & Soft Skills Laboratory (CS24363)', 'Mr.B.Pannerselvam, AP/English'),
        }
    }

    # Schedules for 3rd Year Sections
    schedules = {
        'A': {
            'Monday': ['AJP', 'AJP', 'APITUDE', 'APITUDE', 'MLT', 'COI', 'C/L/S'],
            'Tuesday': ['PCD', 'PCD', 'AJP', 'AJP', 'STA', 'CN', 'CN'],
            'Wednesday': ['STA', 'PCD', 'APITUDE', 'APITUDE', 'MLT', 'IS&SS LAB', 'STA'],
            'Thursday': ['STA', 'PCD', 'AJP', 'AJP', 'CN', 'CNLAB', 'CNLAB'],
            'Friday': ['MLT', 'MLT', 'CN', 'STA', 'PCD', 'MLTLAB', 'MLTLAB']
        },
        'B': {
            'Monday': ['MLT LAB', 'MLT LAB', 'AJP', 'AJP', 'STA', 'STA', 'CN'],
            'Tuesday': ['AJP', 'AJP', 'MLT', 'STA', 'PCD', 'PCD', 'CN LAB'],
            'Wednesday': ['MLT', 'MLT', 'CN', 'PCD', 'APTITUDE', 'APTITUDE', 'JS & SS LAB'],
            'Thursday': ['AJP', 'AJP', 'C/L/S', 'CN', 'APTITUDE', 'APTITUDE', 'STA'],
            'Friday': ['CN LAB', 'CN LAB', 'PCD', 'MLT', 'STA', 'PCD', 'COI']
        },
        'C': {
            'Monday': ['CN LAB', 'CN LAB', 'CN', 'STA', 'PCD', 'PCD', 'CN'],
            'Tuesday': ['MLT', 'STA', 'APTITUDE', 'APTITUDE', 'AJP', 'PCD', 'PCD'],
            'Wednesday': ['JS & SS LAB', 'JS & SS LAB', 'AJP', 'AJP', 'CN', 'MLT', 'MLT'],
            'Thursday': ['STA', 'CN', 'APTITUDE', 'APTITUDE', 'PCD', 'MLT LAB', 'MLT LAB'],
            'Friday': ['AJP', 'AJP', 'COI', 'PCD', 'MLT', 'STA', 'C/L/S']
        },
        'D': {
            'Monday': ['STA', 'MLT', 'PCD', 'PCD', 'AJP', 'AJP', 'STA'],
            'Tuesday': ['MLT LAB', 'MLT LAB', 'CN', 'PCD', 'APTITUDE', 'APTITUDE', 'STA'],
            'Wednesday': ['AJP', 'AJP', 'CN', 'CN', 'PCD', 'COI', 'C/L/S'],
            'Thursday': ['JS & SS LAB', 'JS & SS LAB', 'STA', 'PCD', 'APTIUDE', 'APTIUDE', 'MLT'],
            'Friday': ['MLT', 'MLT', 'CN LAB', 'CN LAB', 'AJP', 'AJP', 'CN']
        }
    }

    now_str = datetime.utcnow().isoformat()
    count = 0
    for sec_code, day_dict in schedules.items():
        fac_map = faculty_mappings[sec_code]
        for day, period_list in day_dict.items():
            for p_idx, subject_key in enumerate(period_list):
                period_num = p_idx + 1
                entry_id = f"tt_3{sec_code}_{day[:3].lower()}_p{period_num}"
                
                sub_code, sub_name, fac_name = fac_map.get(subject_key, (subject_key, subject_key, "Faculty Guide"))
                ptime = period_times[period_num]
                room = f"CSE Block 3rd Year, Room 30{ord(sec_code) - 64}"

                cursor.execute("""
                    INSERT OR REPLACE INTO timetable_entries 
                    (id, year_num, section_code, day_of_week, period_number, period_time, subject_code, subject_name, faculty_name, room_number, is_active, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
                """, (entry_id, 3, sec_code, day, period_num, ptime, sub_code, sub_name, fac_name, room, now_str, now_str))
                count += 1

    conn.commit()
    conn.close()
    print(f"[SUCCESS] Seeded {count} exact 3rd Year period entries into {db_path}!")

def seed_3rd_year_exact():
    root_db = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "mahendra_erp.db")
    backend_db = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mahendra_erp.db")
    
    seed_db_file(root_db)
    if os.path.abspath(root_db) != os.path.abspath(backend_db):
        seed_db_file(backend_db)

if __name__ == "__main__":
    seed_3rd_year_exact()
