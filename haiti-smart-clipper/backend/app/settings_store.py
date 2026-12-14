from __future__ import annotations

from typing import Any

from sqlalchemy.orm import Session

from .config import RuntimeSettings
from .db import session_scope
from .models import SettingRow

_KEY = "runtime"


def load_settings(db: Session | None = None) -> RuntimeSettings:
    def _load(s: Session) -> RuntimeSettings:
        row = s.get(SettingRow, _KEY)
        data = row.value if row else {}
        # Ignore keys that no longer exist in the schema.
        known = {k: v for k, v in (data or {}).items() if k in RuntimeSettings.model_fields}
        return RuntimeSettings(**known)

    if db is not None:
        return _load(db)
    with session_scope() as s:
        return _load(s)


def save_settings(updates: dict[str, Any], db: Session) -> RuntimeSettings:
    current = load_settings(db).model_dump()
    current.update(updates)
    validated = RuntimeSettings(**current)
    row = db.get(SettingRow, _KEY)
    if row is None:
        db.add(SettingRow(key=_KEY, value=validated.model_dump()))
    else:
        row.value = validated.model_dump()
    db.commit()
    return validated
