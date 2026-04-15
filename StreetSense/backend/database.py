from motor.motor_asyncio import AsyncIOMotorClient
from config import MONGO_URI

client = AsyncIOMotorClient(MONGO_URI)
db = client.streetsense

users_col = db.users
reports_col = db.reports
logs_col = db.logs
