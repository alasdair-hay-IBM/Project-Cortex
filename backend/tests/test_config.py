from pathlib import Path
import sys
import unittest


BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))

from app.config import resolve_database_url  # noqa: E402


class ConfigResolutionTests(unittest.TestCase):
    def test_relative_sqlite_path_resolves_from_backend_dir(self) -> None:
        resolved = resolve_database_url("sqlite:///./cortex.db")

        expected = f"sqlite:///{(BACKEND_DIR / 'cortex.db').resolve().as_posix()}"
        self.assertEqual(resolved, expected)

    def test_nested_relative_sqlite_path_resolves_from_backend_dir(self) -> None:
        resolved = resolve_database_url("sqlite:///data/dev.db")

        expected = f"sqlite:///{(BACKEND_DIR / 'data/dev.db').resolve().as_posix()}"
        self.assertEqual(resolved, expected)

    def test_absolute_and_non_sqlite_urls_are_preserved(self) -> None:
        self.assertEqual(
            resolve_database_url("sqlite:///C:/tmp/cortex.db"),
            "sqlite:///C:/tmp/cortex.db",
        )
        self.assertEqual(
            resolve_database_url("postgresql://localhost/cortex"),
            "postgresql://localhost/cortex",
        )


if __name__ == "__main__":
    unittest.main()
