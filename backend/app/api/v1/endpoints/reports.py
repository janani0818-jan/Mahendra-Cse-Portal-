from fastapi import APIRouter, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.rbac import get_current_user, UserAuthPayload

router = APIRouter()

@router.get("/export/csv")
async def export_placements_csv(
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    csv_content = (
        "Roll Number,Student Name,Department,Year,Company,Package LPA,Status\n"
        "21CSE01,Abishek V,CSE,4,TCS Digital,7.5,Placed\n"
        "21CSE02,Bavithra M,CSE,4,Zoho Corp,8.4,Placed\n"
        "21CSE03,Chandran K,CSE,4,Cognizant,4.5,Placed\n"
        "21CSE04,Deepa S,CSE,4,Accenture,4.5,Placed\n"
    )
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=placement_report_2026.csv"}
    )

@router.get("/export/excel")
async def export_placements_excel(
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Simulated Excel binary output
    dummy_excel = b"PK\x03\x04\x14\x00\x06\x00\x08\x00\x00\x00!..."
    return Response(
        content=dummy_excel,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=department_report_2026.xlsx"}
    )

@router.get("/export/pdf")
async def export_placements_pdf(
    current_user: UserAuthPayload = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Minimal valid PDF header/body
    pdf_content = (
        b"%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n"
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj\n"
        b"xref\n0 4\n0000000000 65535 f \n0000000010 00000 n \n0000000060 00000 n \n0000000117 00000 n \n"
        b"trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n190\n%%EOF"
    )
    return Response(
        content=pdf_content,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=placement_summary_2026.pdf"}
    )
