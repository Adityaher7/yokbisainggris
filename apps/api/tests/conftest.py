from collections.abc import Generator

import pytest

from yokbisainggris_api.core.rate_limit import auth_rate_limiter


@pytest.fixture(autouse=True)
def _reset_auth_rate_limiter() -> Generator[None, None, None]:
    auth_rate_limiter.reset()
    yield
    auth_rate_limiter.reset()
