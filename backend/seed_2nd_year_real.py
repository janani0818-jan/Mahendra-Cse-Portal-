import sqlite3
import os
import sys
from datetime import datetime

def seed_db_file(db_path):
    print(f"Seeding 2nd Year into database at: {db_path}")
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

    faculty_mappings = {
        'A': {
            'DM': ('DM', 'Discrete Mathematics (MA24132)', 'Dr.P.Shanthidevi, Hod/Maths'),
            'DSA': ('DSA', 'Data Structures and Algorithms (CS24131)', 'Trainer - 1 (Ms.V.Anitha,Lect/CSE)'),
            'DBMS': ('DBMS', 'Database Management Systems (CS24132)', 'Mrs.B.Mythily, AP/CSE'),
            'OOPS': ('OOPS', 'Object Oriented Programming with C++ (CS24133)', 'Mrs.M.A.Yazhini, AP/CSE'),
            'UHV': ('UHV', 'Universal Human Values (MC24003)', 'Mr.P.Murugesan, AP/Che'),
            'CT': ('CT', 'Communication Training', 'Mr.B.Pannerselvam, AP/English'),
            'C/L/S': ('C/L/S', 'Communication & Life Skills', 'Mr.B.Pannerselvam, AP/English'),
            'APTITUDE': ('APTITUDE', 'Aptitude & Soft Skills', 'Trainer - 1'),
            'DSA LAB': ('DSA LAB', 'DSA Laboratory (CS24231)', 'Mr.K.Meiyalagan, AP/CSE'),
            'DBMS LAB': ('DBMS LAB', 'DBMS Laboratory (CS24232)', 'Ms.R.Jeevadharshini, AP/CSE'),
            'OOPS LAB': ('OOPS LAB', 'OOPS with C++ Laboratory (CS24233)', 'Mrs.M.A.Yazhini, AP/CSE')
        },
        'B': {
            'DM': ('DM', 'Discrete Mathematics (MA24132)', 'Dr.P.Shanthidevi, Hod/Maths'),
            'DSA': ('DSA', 'Data Structures and Algorithms (CS24131)', 'Trainer - 1 (Ms.V.Anitha,Lect/CSE)'),
            'DBMS': ('DBMS', 'Database Management Systems (CS24132)', 'Mrs.B.Mythily, AP/CSE'),
            'OOPS': ('OOPS', 'Object Oriented Programming with C++ (CS24133)', 'Mrs.M.A.Yazhini, AP/CSE'),
            'UHV': ('UHV', 'Universal Human Values (MC24003)', 'Mr.P.Kathirvel, AP/Civil'),
            'CT': ('CT', 'Communication Training', 'Mrs.R.Gowri, AP/English'),
            'C/L/S': ('C/L/S', 'Communication & Life Skills', 'Mrs.R.Gowri, AP/English'),
            'APTITUDE': ('APTITUDE', 'Aptitude & Soft Skills', 'Trainer - 1'),
            'DSA LAB': ('DSA LAB', 'DSA Laboratory (CS24231)', 'Ms.V.Anitha, Lect/CSE'),
            'DBMS LAB': ('DBMS LAB', 'DBMS Laboratory (CS24232)', 'Mrs.B.Mythily, AP/CSE'),
            'OOPS LAB': ('OOPS LAB', 'OOPS with C++ Laboratory (CS24233)', 'Ms.P.Ramya, Lect/CSE')
        },
        'C': {
            'DM': ('DM', 'Discrete Mathematics (MA24132)', 'Mrs.R.Divya, AP/Maths'),
            'DSA': ('DSA', 'Data Structures and Algorithms (CS24131)', 'Trainer - 1 (Mrs.M.Sivadharshini, Lect/CSE)'),
            'DBMS': ('DBMS', 'Database Management Systems (CS24132)', 'Mrs.I.Jenifer, AP/CSE'),
            'OOPS': ('OOPS', 'Object Oriented Programming with C++ (CS24133)', 'Mrs.E.Poongodi, AP/CSE'),
            'UHV': ('UHV', 'Universal Human Values (MC24003)', 'Mr.P.Kathirvel, AP/Civil'),
            'CT': ('CT', 'Communication Training', 'Mrs.T.Prema, HoD/English'),
            'C/L/S': ('C/L/S', 'Communication & Life Skills', 'Mrs.T.Prema, HoD/English'),
            'APTITUDE': ('APTITUDE', 'Aptitude & Soft Skills', 'Trainer - 1'),
            'DSA LAB': ('DSA LAB', 'DSA Laboratory (CS24231)', 'Mrs.M.Sivadharshini, Lect/CSE'),
            'DBMS LAB': ('DBMS LAB', 'DBMS Laboratory (CS24232)', 'Ms.P.Ramya, Lect/CSE'),
            'OOPS LAB': ('OOPS LAB', 'OOPS with C++ Laboratory (CS24233)', 'Mrs.E.Poongodi, AP/CSE')
        },
        'D': {
            'DM': ('DM', 'Discrete Mathematics (MA24132)', 'Mrs.G.Divya, AP/Maths'),
            'DSA': ('DSA', 'Data Structures and Algorithms (CS24131)', 'Trainer - 1 (Mrs.M.Sivadharshini, Lect/CSE)'),
            'DBMS': ('DBMS', 'Database Management Systems (CS24132)', 'Mrs.I.Jenifer, AP/CSE'),
            'OOPS': ('OOPS', 'Object Oriented Programming with C++ (CS24133)', 'Mrs.E.Poongodi, AP/CSE'),
            'UHV': ('UHV', 'Universal Human Values (MC24003)', 'Mrs.P.Meera, AP/Civil'),
            'CT': ('CT', 'Communication Training', 'Mr.B.Vijayan, AP/English'),
            'C/L/S': ('C/L/S', 'Communication & Life Skills', 'Mr.B.Vijayan, AP/English'),
            'APTITUDE': ('APTITUDE', 'Aptitude & Soft Skills', 'Trainer - 1'),
            'DSA LAB': ('DSA LAB', 'DSA Laboratory (CS24231)', 'Mrs.M.Gokila, AP/CSE'),
            'DBMS LAB': ('DBMS LAB', 'DBMS Laboratory (CS24232)', 'Mrs.I.Jenifer, AP/CSE'),
            'OOPS LAB': ('OOPS LAB', 'OOPS with C++ Laboratory (CS24233)', 'Mrs.P.Thangam, Lect/CSE')
        }
    }

    schedules = {
        'A': {
            'Monday': ['DM', 'C/L/S', 'DSA LAB', 'DSA LAB', 'OOPS', 'OOPS', 'CT'],
            'Tuesday': ['OOPS LAB', 'OOPS LAB', 'DSA', 'DSA', 'DSA', 'DSA', 'UHV'],
            'Wednesday': ['APTITUDE', 'APTITUDE', 'CT', 'CT', 'OOPS', 'OOPS', 'DBMS'],
            'Thursday': ['DBMS LAB', 'DBMS LAB', 'DM', 'DBMS', 'DBMS', 'DM', 'UHV'],
            'Friday': ['DM', 'DM', 'APTITUDE', 'APTITUDE', 'UHV', 'DBMS', 'OOPS']
        },
        'B': {
            'Monday': ['DSA LAB', 'DSA LAB', 'C/L/S', 'DM', 'DSA', 'DSA', 'OOPS'],
            'Tuesday': ['APTITUDE', 'APTITUDE', 'DBMS LAB', 'DBMS LAB', 'UHV', 'CT', 'CT'],
            'Wednesday': ['DM', 'DM', 'OOPS LAB', 'OOPS LAB', 'DBMS', 'DSA', 'DSA'],
            'Thursday': ['APTITUDE', 'APTITUDE', 'OOPS', 'OOPS', 'DM', 'UHV'],
            'Friday': ['DBMS', 'DBMS', 'CT', 'CT', 'DM', 'OOPS', 'DBMS']
        },
        'C': {
            'Monday': ['APTITUDE', 'APTITUDE', 'CT', 'CT', 'DBMS', 'OOPS', 'UHV'],
            'Tuesday': ['DM', 'OOPS', 'UHV', 'DM', 'DBMS', 'DM', 'OOPS'],
            'Wednesday': ['DBMS LAB', 'DBMS LAB', 'DM', 'C/L/S', 'CT', 'CT', 'DBMS'],
            'Thursday': ['OOPS LAB', 'OOPS LAB', 'DSA', 'DSA', 'OOPS', 'DSA LAB', 'DSA LAB'],
            'Friday': ['APTITUDE', 'APTITUDE', 'DM', 'OOPS', 'DSA', 'DSA', 'UHV']
        },
        'D': {
            'Monday': ['DBMS', 'DM', 'DM', 'OOPS', 'APTITUDE', 'APTITUDE', 'APTITUDE'],
            'Tuesday': ['DSA', 'UHV', 'CT', 'CT', 'DM', 'OOPS', 'DSA'],
            'Wednesday': ['DSA', 'DSA', 'DSA LAB', 'DSA LAB', 'UHV', 'UHV', 'APTITUDE'],
            'Thursday': ['DBMS', 'DM', 'OOPS LAB', 'OOPS LAB', 'C/L/S', 'CT', 'CT'],
            'Friday': ['DBMS', 'DBMS', 'DBMS LAB', 'DBMS LAB', 'DM', 'OOPS', 'OOPS']
        }
    }

    now_str = datetime.utcnow().isoformat()
    count = 0
    for sec_code, day_dict in schedules.items():
        fac_map = faculty_mappings[sec_code]
        for day, period_list in day_dict.items():
            for p_idx, subject_key in enumerate(period_list):
                period_num = p_idx + 1
                entry_id = f"tt_2{sec_code}_{day[:3].lower()}_p{period_num}"
                
                sub_code, sub_name, fac_name = fac_map.get(subject_key, (subject_key, subject_key, "Faculty Guide"))
                ptime = period_times[period_num]
                room = f"CSE Block 2nd Year, Room 20{ord(sec_code) - 64}"

                cursor.execute("""
                    INSERT OR REPLACE INTO timetable_entries 
                    (id, year_num, section_code, day_of_week, period_number, period_time, subject_code, subject_name, faculty_name, room_number, is_active, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
                """, (entry_id, 2, sec_code, day, period_num, ptime, sub_code, sub_name, fac_name, room, now_str, now_str))
                count += 1

    conn.commit()
    conn.close()
    print(f"[SUCCESS] Seeded {count} exact 2nd Year period entries into {db_path}!")

def seed_2nd_year_exact():
    root_db = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "mahendra_erp.db")
    backend_db = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mahendra_erp.db")
    
    seed_db_file(root_db)
    if os.path.abspath(root_db) != os.path.abspath(backend_db):
        seed_db_file(backend_db)

if __name__ == "__main__":
    seed_2nd_year_exact()
