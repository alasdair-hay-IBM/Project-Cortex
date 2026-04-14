from fastapi import APIRouter

from ..config import settings
from ..schemas import HealthRead

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthRead)
def health() -> HealthRead:
    return HealthRead(llm_provider=settings.llm_provider)
