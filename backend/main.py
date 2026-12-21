from fastapi import FastAPI
from backend.routers.films import router
from backend.routers.auth import router as auth_router
from backend.routers.ratings import router as ratings_router
from backend.routers.favourites import router as favourite_router
from fastapi.middleware.cors import CORSMiddleware
from backend.routers.lists import router as lists_router
from backend.routers.stats import router as stats_router

app = FastAPI()

app.add_middleware(CORSMiddleware, allow_origins=['http://localhost:5173', 'http://127.0.0.1:5173'], allow_credentials=True, allow_methods=["GET", "POST", "PUT", "DELETE"], allow_headers=["*"],)

app.include_router(router)
app.include_router(auth_router)
app.include_router(ratings_router)
app.include_router(favourite_router)
app.include_router(lists_router)
app.include_router(stats_router)