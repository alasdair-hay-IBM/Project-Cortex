from concurrent.futures import ThreadPoolExecutor
import os
from pathlib import Path
from threading import Barrier
from threading import Lock
import sys
import unittest
from unittest import mock
from tempfile import mkstemp

from fastapi import HTTPException
from sqlalchemy import create_engine, select, text
from sqlalchemy.orm import Session, sessionmaker


BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))

from app.database import Base, configure_sqlite_foreign_keys  # noqa: E402
from app.models import BrainDumpItem, PomodoroSession, Task  # noqa: E402
from app.routes.brain_dump import convert_to_task  # noqa: E402
from app.schemas import BrainDumpConvert  # noqa: E402


class BrainDumpIntegrityTests(unittest.TestCase):
    def setUp(self) -> None:
        fd, database_path = mkstemp(suffix=".db", dir=Path(__file__).resolve().parent)
        os.close(fd)
        self.database_path = Path(database_path)
        self.engine = create_engine(
            f"sqlite:///{self.database_path.as_posix()}",
            connect_args={"check_same_thread": False},
            future=True,
        )
        configure_sqlite_foreign_keys(self.engine)
        Base.metadata.create_all(self.engine)
        self.SessionLocal = sessionmaker(bind=self.engine, autoflush=False, autocommit=False, future=True)

    def tearDown(self) -> None:
        self.engine.dispose()
        if self.database_path.exists():
            self.database_path.unlink()

    def test_convert_to_task_allows_only_one_winner_under_stale_reads(self) -> None:
        with self.SessionLocal() as db:
            item = BrainDumpItem(text="Turn this into a task")
            db.add(item)
            db.commit()
            item_id = item.id

        barrier = Barrier(2)
        barrier_lock = Lock()
        synchronized_reads_remaining = 2
        original_get = Session.get

        def synchronized_get(session: Session, entity, ident, *args, **kwargs):
            nonlocal synchronized_reads_remaining
            result = original_get(session, entity, ident, *args, **kwargs)
            if entity is BrainDumpItem and ident == item_id:
                should_wait = False
                with barrier_lock:
                    if synchronized_reads_remaining > 0:
                        synchronized_reads_remaining -= 1
                        should_wait = True
                if not should_wait:
                    return result
                barrier.wait(timeout=5)
            return result

        def attempt_conversion() -> tuple[str, str | int]:
            with self.SessionLocal() as db:
                try:
                    task = convert_to_task(
                        item_id,
                        BrainDumpConvert(priority=2, estimated_minutes=25),
                        db,
                    )
                    return ("created", task.id)
                except HTTPException as exc:
                    return ("error", exc.status_code)

        with mock.patch("sqlalchemy.orm.session.Session.get", new=synchronized_get):
            with ThreadPoolExecutor(max_workers=2) as executor:
                results = list(executor.map(lambda _: attempt_conversion(), range(2)))

        created = [result for result in results if result[0] == "created"]
        errors = [result for result in results if result[0] == "error"]

        self.assertEqual(len(created), 1, results)
        self.assertEqual(errors, [("error", 409)], results)

        with self.SessionLocal() as db:
            tasks = list(db.scalars(select(Task)))
            item = db.get(BrainDumpItem, item_id)

        self.assertEqual(len(tasks), 1)
        self.assertIsNotNone(item)
        self.assertEqual(item.converted_to_task_id, tasks[0].id)

    def test_sqlite_foreign_keys_are_enabled_and_clear_references_on_delete(self) -> None:
        with self.SessionLocal() as db:
            pragma_foreign_keys = db.execute(text("PRAGMA foreign_keys")).scalar_one()
        self.assertEqual(pragma_foreign_keys, 1)

        with self.SessionLocal() as db:
            task = Task(title="Deep work block", priority=1, source="manual")
            db.add(task)
            db.flush()

            item = BrainDumpItem(text="Convert me", converted_to_task_id=task.id)
            session = PomodoroSession(task_id=task.id, type="work")
            db.add_all([item, session])
            db.commit()

            task_id = task.id
            item_id = item.id
            session_id = session.id

        with self.SessionLocal() as db:
            task = db.get(Task, task_id)
            self.assertIsNotNone(task)
            db.delete(task)
            db.commit()

        with self.SessionLocal() as db:
            item = db.get(BrainDumpItem, item_id)
            session = db.get(PomodoroSession, session_id)

        self.assertIsNotNone(item)
        self.assertIsNotNone(session)
        self.assertIsNone(item.converted_to_task_id)
        self.assertIsNone(session.task_id)


if __name__ == "__main__":
    unittest.main()
