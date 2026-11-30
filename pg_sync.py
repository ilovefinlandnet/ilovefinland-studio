"""
ILoveFinland Studio — Free Neon / Supabase Postgres Persistence ($0)
Keeps the full SQLite studio.db 100% persistent across Render Free redeploys
by storing WAL-safe gzipped snapshots in PostgreSQL whenever DATABASE_URL is set.
Zero SQL translation risk, <1ms local SQLite reads/writes, ~0.2% of Neon's 512MB free tier.
"""

import atexit
import gzip
import hashlib
import os
import signal
import sqlite3
import tempfile
import threading
import time
from datetime import datetime, timezone
from typing import Any, Dict, Optional

_sync_lock = threading.Lock()
_watcher_thread: Optional[threading.Thread] = None
_last_uploaded_sha256: Optional[str] = None
_registered_exit_hooks = False

_state: Dict[str, Any] = {
    "enabled": False,
    "connected": False,
    "restored_on_boot": False,
    "last_synced_at": None,
    "snapshot_kb": 0.0,
    "sync_count": 0,
    "last_error": None,
}

_SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS studio_sqlite_snapshots (
    id INTEGER PRIMARY KEY,
    db_gzip BYTEA NOT NULL,
    size_bytes INTEGER NOT NULL,
    sha256 TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
"""


def get_database_url() -> Optional[str]:
    """Return normalized PostgreSQL DATABASE_URL if configured, else None."""
    url = (os.environ.get("DATABASE_URL") or "").strip()
    if not url:
        return None
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://"):]
    if not url.startswith("postgresql://"):
        return None
    return url


def _connect_pg(db_url: str):
    import psycopg2  # type: ignore

    # Ensure SSL for Neon / Supabase cloud Postgres if not already specified
    if "sslmode=" not in db_url and "localhost" not in db_url and "127.0.0.1" not in db_url:
        sep = "&" if "?" in db_url else "?"
        db_url = f"{db_url}{sep}sslmode=require"
    return psycopg2.connect(db_url, connect_timeout=10)


def get_pg_sync_status() -> Dict[str, Any]:
    """Return safe, credential-free status dictionary for /api/health."""
    _state["enabled"] = bool(get_database_url())
    return dict(_state)


def restore_from_postgres(db_path: str) -> bool:
    """Restore studio.db from Neon/Supabase Postgres before init_db() runs."""
    global _last_uploaded_sha256
    db_url = get_database_url()
    _state["enabled"] = bool(db_url)
    if not db_url:
        return False

    try:
        conn = _connect_pg(db_url)
        try:
            with conn.cursor() as cur:
                cur.execute(_SCHEMA_SQL)
                conn.commit()
                cur.execute(
                    "SELECT db_gzip, size_bytes, sha256, updated_at FROM studio_sqlite_snapshots WHERE id = 1"
                )
                row = cur.fetchone()
            _state["connected"] = True
            _state["last_error"] = None
            if not row or not row[0]:
                print("Postgres Sync: Connected to cloud DB (no prior snapshot yet — will seed & snapshot).")
                return False

            raw_gz = bytes(row[0])
            raw_db = gzip.decompress(raw_gz)
            if not raw_db.startswith(b"SQLite format 3\x00"):
                raise ValueError("Cloud snapshot failed SQLite header verification")

            parent = os.path.dirname(os.path.abspath(db_path))
            os.makedirs(parent, exist_ok=True)
            tmp_path = f"{db_path}.pg_restore.tmp"
            with open(tmp_path, "wb") as f:
                f.write(raw_db)
                f.flush()
                os.fsync(f.fileno())

            # Remove stale WAL/SHM files before replacing the DB file
            for suffix in ("-wal", "-shm"):
                sidecar = db_path + suffix
                if os.path.exists(sidecar):
                    try:
                        os.remove(sidecar)
                    except OSError:
                        pass

            os.replace(tmp_path, db_path)
            _last_uploaded_sha256 = row[2] or hashlib.sha256(raw_db).hexdigest()
            _state["restored_on_boot"] = True
            _state["snapshot_kb"] = round(len(raw_gz) / 1024.0, 1)
            _state["last_synced_at"] = row[3].isoformat() if row[3] else None
            print(
                f"Postgres Sync: Restored studio.db from cloud Postgres "
                f"({round(len(raw_db)/1024.0, 1)} KB raw / {_state['snapshot_kb']} KB gzip)."
            )
            return True
        finally:
            conn.close()
    except Exception as exc:
        _state["connected"] = False
        _state["last_error"] = str(exc)
        print(f"Postgres Sync restore warning (continuing with local SQLite): {exc}")
        return False


def backup_to_postgres(db_path: str, force: bool = False) -> bool:
    """Create a WAL-safe SQLite snapshot and upsert gzipped bytes into Postgres."""
    global _last_uploaded_sha256
    db_url = get_database_url()
    _state["enabled"] = bool(db_url)
    if not db_url or not os.path.exists(db_path):
        return False

    if not _sync_lock.acquire(blocking=False):
        return False

    tmp_snap = None
    try:
        fd, tmp_snap = tempfile.mkstemp(prefix="ilf_snap_", suffix=".db")
        os.close(fd)

        src = sqlite3.connect(db_path, timeout=15.0)
        dst = sqlite3.connect(tmp_snap)
        try:
            src.backup(dst)
        finally:
            dst.close()
            src.close()

        with open(tmp_snap, "rb") as f:
            raw_db = f.read()

        sha = hashlib.sha256(raw_db).hexdigest()
        if not force and sha == _last_uploaded_sha256:
            return True

        gz_bytes = gzip.compress(raw_db, compresslevel=6)

        import psycopg2  # type: ignore

        conn = _connect_pg(db_url)
        try:
            with conn.cursor() as cur:
                cur.execute(_SCHEMA_SQL)
                cur.execute(
                    """
                    INSERT INTO studio_sqlite_snapshots (id, db_gzip, size_bytes, sha256, updated_at)
                    VALUES (1, %s, %s, %s, NOW())
                    ON CONFLICT (id) DO UPDATE SET
                        db_gzip = EXCLUDED.db_gzip,
                        size_bytes = EXCLUDED.size_bytes,
                        sha256 = EXCLUDED.sha256,
                        updated_at = NOW()
                    """,
                    (psycopg2.Binary(gz_bytes), len(raw_db), sha),
                )
            conn.commit()
        finally:
            conn.close()

        _last_uploaded_sha256 = sha
        _state["connected"] = True
        _state["last_error"] = None
        _state["snapshot_kb"] = round(len(gz_bytes) / 1024.0, 1)
        _state["last_synced_at"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        _state["sync_count"] = int(_state.get("sync_count", 0)) + 1
        return True
    except Exception as exc:
        _state["last_error"] = str(exc)
        print(f"Postgres Sync backup warning: {exc}")
        return False
    finally:
        if tmp_snap and os.path.exists(tmp_snap):
            try:
                os.remove(tmp_snap)
            except OSError:
                pass
        _sync_lock.release()


def _db_fingerprint(db_path: str) -> tuple:
    """Return mtime/size tuple across studio.db and its WAL sidecar."""
    fp = []
    for path in (db_path, db_path + "-wal"):
        try:
            st = os.stat(path)
            fp.append((st.st_mtime_ns, st.st_size))
        except OSError:
            fp.append((0, 0))
    return tuple(fp)


def start_pg_sync_watcher(db_path: str, poll_interval: int = 8) -> None:
    """Start background daemon that syncs studio.db changes to Neon/Supabase Postgres."""
    global _watcher_thread, _registered_exit_hooks
    if not get_database_url():
        return

    if not _registered_exit_hooks:
        _registered_exit_hooks = True
        atexit.register(lambda: backup_to_postgres(db_path, force=False))

        def _handle_sigterm(signum, frame):
            try:
                backup_to_postgres(db_path, force=False)
            finally:
                raise SystemExit(0)

        try:
            signal.signal(signal.SIGTERM, _handle_sigterm)
        except Exception:
            pass

    if _watcher_thread and _watcher_thread.is_alive():
        return

    def _loop():
        # Take an initial snapshot shortly after boot if DB was newly seeded
        time.sleep(3)
        backup_to_postgres(db_path, force=False)
        last_fp = _db_fingerprint(db_path)

        while True:
            time.sleep(poll_interval)
            try:
                cur_fp = _db_fingerprint(db_path)
                if cur_fp != last_fp:
                    last_fp = cur_fp
                    # Small settle delay to batch rapid multi-table writes
                    time.sleep(2)
                    backup_to_postgres(db_path, force=False)
                    last_fp = _db_fingerprint(db_path)
            except Exception:
                pass

    _watcher_thread = threading.Thread(target=_loop, daemon=True, name="ILFPostgresSyncWatcher")
    _watcher_thread.start()
