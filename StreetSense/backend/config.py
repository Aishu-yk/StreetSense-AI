import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URL")
JWT_SECRET = os.getenv("JWT_SECRET", "streetsense_secret_key")
JWT_EXPIRE_HOURS = int(os.getenv("JWT_EXPIRE_HOURS", "24"))
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "../uploads")

os.makedirs(UPLOAD_DIR, exist_ok=True)