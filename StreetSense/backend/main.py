from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from config import UPLOAD_DIR
from routes.auth_routes import router as auth_router
from routes.report_routes import router as report_router
from routes.user_routes import router as user_router
from routes.analytics_routes import router as analytics_router

app = FastAPI(title="StreetSense AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded images
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

app.include_router(auth_router)
app.include_router(report_router)
app.include_router(user_router)
app.include_router(analytics_router)


@app.get("/")
async def root():
    return {"message": "StreetSense AI API is running", "version": "1.0.0"}


@app.get("/health")
async def health():
    return {"status": "ok"}
