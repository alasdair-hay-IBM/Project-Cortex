from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import BrainDumpItem, Task
from ..schemas import BrainDumpConvert, BrainDumpCreate, BrainDumpRead, TaskRead

router = APIRouter(prefix="/brain-dump", tags=["brain-dump"])


@router.get("", response_model=list[BrainDumpRead])
def list_items(db: Session = Depends(get_db)) -> list[BrainDumpItem]:
    stmt = select(BrainDumpItem).order_by(BrainDumpItem.created_at.desc())
    return list(db.scalars(stmt).all())


@router.post("", response_model=BrainDumpRead, status_code=status.HTTP_201_CREATED)
def create_item(payload: BrainDumpCreate, db: Session = Depends(get_db)) -> BrainDumpItem:
    item = BrainDumpItem(text=payload.text)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_item(item_id: str, db: Session = Depends(get_db)) -> None:
    item = db.get(BrainDumpItem, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()


@router.post("/{item_id}/convert", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def convert_to_task(
    item_id: str, payload: BrainDumpConvert, db: Session = Depends(get_db)
) -> Task:
    item = db.get(BrainDumpItem, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Item not found")
    if item.converted_to_task_id is not None:
        raise HTTPException(status_code=409, detail="Item already converted")

    task = Task(
        title=item.text,
        priority=payload.priority,
        estimated_minutes=payload.estimated_minutes,
        source="brain_dump",
    )
    db.add(task)
    db.flush()
    item.converted_to_task_id = task.id
    db.commit()
    db.refresh(task)
    return task
