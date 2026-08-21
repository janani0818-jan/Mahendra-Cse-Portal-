# Mahendra CSE ERP — Complete Update

## Included
- Official Year timetable subject cells are clickable.
- Clicking a subject opens Class Details with Year, Section, Subject, Faculty, Period and Room.
- Class Details includes CAT 1, CAT 2, Cycle Test, Assignment and Seminar mark-entry actions.
- Marks table includes Student, Register No., Mark and Remarks.
- Maximum marks validation and Save Marks are connected to `/api/v1/assessments/class-marks`.
- Events module is available at `/events` and is present in the main navigation.
- Events support event and registration links.
- HOD task notifications include WhatsApp and SMS actions with the portal task link.
- `greenlet` is explicitly included in backend requirements for SQLAlchemy async startup.

## Run
From the project root:

    npm install
    npm --prefix frontend install
    python -m pip install -r backend/requirements.txt
    npm run dev

Frontend: http://localhost:3000/
Backend: http://127.0.0.1:8000/

If you are deploying the frontend, run:

    npm --prefix frontend run build
