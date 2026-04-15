from fastapi import APIRouter, HTTPException
from datetime import datetime
from bson import ObjectId
from database import users_col
from auth import hash_password, verify_password, create_token
from models import SignupRequest, LoginRequest

router = APIRouter(prefix="/auth", tags=["auth"])

VALID_ROLES = ["user", "admin", "super_admin"]


@router.post("/signup")
async def signup(data: SignupRequest):
    try:
        if data.role not in VALID_ROLES:
            raise HTTPException(status_code=400, detail="Invalid role")

        existing = await users_col.find_one({"email": data.email})
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")

        user_doc = {
            "name": data.name,
            "email": data.email,
            "password": hash_password(data.password),
            "role": data.role,
            "city": data.city or "",
            "state": data.state or "",
            "points": 0,
            "worker_id": data.worker_id if data.role == "admin" else None,
            "created_at": datetime.utcnow(),
        }

        result = await users_col.insert_one(user_doc)
        user_id = str(result.inserted_id)
        token = create_token(user_id, data.role)

        return {
            "token": token,
            "user": {
                "id": user_id,
                "name": data.name,
                "email": data.email,
                "role": data.role,
                "points": 0,
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/login")
async def login(data: LoginRequest):
    try:
        user = await users_col.find_one({"email": data.email})
        if not user or not verify_password(data.password, user["password"]):
            raise HTTPException(status_code=401, detail="Invalid credentials")

        user_id = str(user["_id"])
        token = create_token(user_id, user["role"])

        return {
            "token": token,
            "user": {
                "id": user_id,
                "name": user["name"],
                "email": user["email"],
                "role": user["role"],
                "points": user.get("points", 0),
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/me")
async def get_me(user_id: str, role: str):
    try:
        user = await users_col.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return {
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "points": user.get("points", 0),
            "city": user.get("city", ""),
            "state": user.get("state", ""),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
