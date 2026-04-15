from fastapi import APIRouter, Depends, HTTPException
from database import reports_col, logs_col
from auth import require_role

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/area")
async def area_analysis(current_user: dict = Depends(require_role("super_admin"))):
    try:
        pipeline = [
            {"$group": {"_id": "$area", "count": {"$sum": 1}, "resolved": {"$sum": {"$cond": [{"$eq": ["$status", "Resolved"]}, 1, 0]}}}},
            {"$sort": {"count": -1}},
            {"$limit": 20}
        ]
        result = await reports_col.aggregate(pipeline).to_list(20)
        return [{"area": r["_id"] or "Unknown", "count": r["count"], "resolved": r["resolved"]} for r in result]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/logs")
async def activity_logs(current_user: dict = Depends(require_role("super_admin"))):
    try:
        cursor = logs_col.find({}).sort("timestamp", -1).limit(100)
        logs = []
        async for log in cursor:
            log["id"] = str(log.pop("_id", ""))
            logs.append(log)
        return logs
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/heatmap")
async def heatmap_data(current_user: dict = Depends(require_role("super_admin"))):
    try:
        cursor = reports_col.find(
            {"latitude": {"$ne": None}, "longitude": {"$ne": None}},
            {"latitude": 1, "longitude": 1, "priority": 1}
        ).limit(500)
        points = []
        async for r in cursor:
            lat = r.get("latitude")
            lng = r.get("longitude")
            if lat is not None and lng is not None:
                points.append({"lat": lat, "lng": lng, "priority": r.get("priority", "Low")})
        return points
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/global-stats")
async def global_stats(current_user: dict = Depends(require_role("super_admin"))):
    try:
        total = await reports_col.count_documents({})
        resolved = await reports_col.count_documents({"status": "Resolved"})
        pending = await reports_col.count_documents({"status": "Pending"})
        in_progress = await reports_col.count_documents({"status": "In Progress"})

        # Issue type breakdown
        pipeline = [
            {"$unwind": "$issues"},
            {"$group": {"_id": "$issues", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}},
            {"$limit": 10}
        ]
        issue_types = await reports_col.aggregate(pipeline).to_list(10)

        return {
            "total": total,
            "resolved": resolved,
            "pending": pending,
            "in_progress": in_progress,
            "issue_types": [{"issue": r["_id"], "count": r["count"]} for r in issue_types]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
