import asyncio
import sys
sys.path.insert(0, '.')
from app.core.database import AsyncSessionLocal
from app.models.tasks import Task
from sqlalchemy import select

async def main():
    async with AsyncSessionLocal() as s:
        res = await s.execute(select(Task))
        tasks = res.scalars().all()
        for t in tasks:
            print(f"ID: {t.id} | TITLE: '{t.title}' | STATUS: '{t.status}' | IS_COMPLETED: {t.is_completed} | ASSIGNED: '{t.assigned_to_id}'")

if __name__ == '__main__':
    asyncio.run(main())
