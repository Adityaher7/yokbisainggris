
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from yokbisainggris_api.core.config import settings

engine = create_engine(
    settings.app_database_url,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=5,
    pool_recycle=1800,
)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    expire_on_commit=False,
)
