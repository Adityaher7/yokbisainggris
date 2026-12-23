from collections.abc import Generator

import pytest
from sqlalchemy import event
from sqlalchemy.orm import Session

from yokbisainggris_api.db.dependencies import get_db
from yokbisainggris_api.db.session import engine
from yokbisainggris_api.main import app


@pytest.fixture(autouse=True)
def db_session_rollback() -> Generator[Session]:
    """Isolate every test inside a rolled-back database transaction."""
    connection = engine.connect()
    transaction = connection.begin()
    session = Session(
        bind=connection,
        join_transaction_mode="create_savepoint",
    )

    @event.listens_for(session, "after_transaction_end")
    def restart_savepoint(sess: Session, trans: object) -> None:
        if getattr(trans, "nested", False) and not trans._parent.nested:  # type: ignore[attr-defined]
            sess.begin_nested()

    def override_get_db() -> Generator[Session]:
        yield session

    app.dependency_overrides[get_db] = override_get_db
    try:
        yield session
    finally:
        app.dependency_overrides.pop(get_db, None)
        session.close()
        if transaction.is_active:
            transaction.rollback()
        connection.close()