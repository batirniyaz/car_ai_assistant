import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db.base import create_db_and_tables
from app.endpoints.car import router
from app.chat.websocket import router as chat_router


@asynccontextmanager
async def lifespan(main_app: FastAPI):
    await create_db_and_tables()

    yield

app = FastAPI(
    title="Data Insight Project",
    version="0.1",
    summary="Data Insight API",
    lifespan=lifespan,
)


app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"],)


app.include_router(router)
app.include_router(chat_router)



