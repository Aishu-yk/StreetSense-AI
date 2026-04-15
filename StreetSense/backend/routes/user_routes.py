from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from database import users_col, reports_col
from auth import get_current_user, require_role

router = APIRouter(prefix="/users", tags=["users"])


def serialize_user(u: dict) -> dict:
    u["id"] = str(u.pop("_id", ""))
    u.pop("password", None)
    return u


@router.get("/leaderboard")
async def leaderboard(current_user: dict = Depends(get_current_user)):
    try:
        cursor = users_col.find({"role": "user"}).sort("points", -1).limit(50)
        users = []
        async for u in cursor:
            users.append({
                "id": str(u["_id"]),
                "name": u["name"],
                "points": u.get("points", 0),
                "city": u.get("city", ""),
            })
        return users
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/all")
async def all_users(current_user: dict = Depends(require_role("admin", "super_admin"))):
    try:
        cursor = users_col.find({})
        users = []
        async for u in cursor:
            users.append(serialize_user(u))
        return users
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/workers/performance")
async def worker_performance(current_user: dict = Depends(require_role("super_admin"))):
    try:
        cursor = users_col.find({"role": "admin"})
        workers = []
        async for w in cursor:
            worker_id = str(w["_id"])
            resolved = await reports_col.count_documents({"resolved_by": worker_id, "status": "Resolved"})

            # Calculate avg resolution time
            pipeline = [
                {"$match": {"resolved_by": worker_id, "status": "Resolved", "resolved_at": {"$ne": None}}},
                {"$project": {"diff": {"$subtract": ["$resolved_at", "$timestamp"]}}},
                {"$group": {"_id": None, "avg_ms": {"$avg": "$diff"}}}
            ]
            agg = await reports_col.aggregate(pipeline).to_list(1)
            avg_hours = round(agg[0]["avg_ms"] / 3600000, 1) if agg else 0

            workers.append({
                "id": worker_id,
                "name": w["name"],
                "email": w["email"],
                "worker_id": w.get("worker_id", ""),
                "issues_solved": resolved,
                "points": w.get("points", 0),
                "avg_resolution_hours": avg_hours,
            })
        return workers
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
