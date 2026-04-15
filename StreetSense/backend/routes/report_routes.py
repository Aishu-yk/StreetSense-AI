from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from typing import Optional
from datetime import datetime
from bson import ObjectId
import aiofiles
import os
import uuid

from database import reports_col, users_col, logs_col
from auth import get_current_user, require_role
from ai_detection import detect_issues
from config import UPLOAD_DIR

router = APIRouter(prefix="/reports", tags=["reports"])

POINTS_MAP = {"High": 10, "Medium": 5, "Low": 2}
BONUS_FAST = 5  # bonus for resolving within 24h


def serialize_report(r: dict) -> dict:
    r["id"] = str(r.pop("_id", ""))
    r["user_id"] = str(r.get("user_id", ""))
    return r


@router.post("/submit")
async def submit_report(
    image: UploadFile = File(...),
    street: str = Form(""),
    area: str = Form(""),
    city: str = Form(""),
    state: str = Form(""),
    landmark: str = Form(""),
    phone: str = Form(""),
    description: str = Form(""),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    address: str = Form(""),
    current_user: dict = Depends(get_current_user),
):
    try:
        image_bytes = await image.read()
        detection = await detect_issues(image_bytes)

        ext = os.path.splitext(image.filename or "img.jpg")[1] or ".jpg"
        filename = f"{uuid.uuid4().hex}{ext}"
        filepath = os.path.join(UPLOAD_DIR, filename)

        async with aiofiles.open(filepath, "wb") as f:
            await f.write(image_bytes)

        user_id = current_user["user_id"]
        user = await users_col.find_one({"_id": ObjectId(user_id)})
        username = user["name"] if user else "Unknown"

        report = {
            "user_id": ObjectId(user_id),
            "username": username,
            "image_url": f"/uploads/{filename}",
            "issues": detection.get("issues", []),
            "priority": detection.get("priority", "Medium"),
            "confidence": detection.get("confidence", 0.0),
            "status": "Pending",
            "street": street,
            "area": area,
            "city": city,
            "state": state,
            "landmark": landmark,
            "phone": phone,
            "description": description,
            "latitude": latitude,
            "longitude": longitude,
            "address": address,
            "timestamp": datetime.utcnow(),
            "status_history": [{"status": "Pending", "timestamp": datetime.utcnow(), "note": "Report submitted"}],
            "resolved_by": None,
            "resolved_at": None,
        }

        result = await reports_col.insert_one(report)

        # Award points to user
        await users_col.update_one({"_id": ObjectId(user_id)}, {"$inc": {"points": 10}})

        return {"id": str(result.inserted_id), "detection": detection, "message": "Report submitted successfully"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/my")
async def my_reports(current_user: dict = Depends(get_current_user)):
    try:
        cursor = reports_col.find({"user_id": ObjectId(current_user["user_id"])}).sort("timestamp", -1)
        reports = []
        async for r in cursor:
            reports.append(serialize_report(r))
        return reports
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/all")
async def all_reports(current_user: dict = Depends(require_role("admin", "super_admin"))):
    try:
        cursor = reports_col.find({}).sort("timestamp", -1)
        reports = []
        async for r in cursor:
            reports.append(serialize_report(r))
        return reports
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/map")
async def map_reports(current_user: dict = Depends(get_current_user)):
    try:
        cursor = reports_col.find(
            {"latitude": {"$ne": None}, "longitude": {"$ne": None}},
            {"image_url": 1, "issues": 1, "address": 1, "status": 1, "latitude": 1, "longitude": 1, "priority": 1, "timestamp": 1}
        ).sort("timestamp", -1).limit(200)
        reports = []
        async for r in cursor:
            lat = r.get("latitude")
            lng = r.get("longitude")
            if lat is not None and lng is not None:
                reports.append({
                    "id": str(r["_id"]),
                    "image_url": r.get("image_url", ""),
                    "issues": r.get("issues", []),
                    "address": r.get("address", ""),
                    "status": r.get("status", "Pending"),
                    "latitude": lat,
                    "longitude": lng,
                    "priority": r.get("priority", "Medium"),
                })
        return reports
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{report_id}/status")
async def update_status(
    report_id: str,
    status: str = Form(...),
    note: str = Form(""),
    current_user: dict = Depends(require_role("admin", "super_admin")),
):
    try:
        valid_statuses = ["Pending", "In Progress", "Resolved"]
        if status not in valid_statuses:
            raise HTTPException(status_code=400, detail="Invalid status")

        report = await reports_col.find_one({"_id": ObjectId(report_id)})
        if not report:
            raise HTTPException(status_code=404, detail="Report not found")

        update_data = {
            "status": status,
            "$push": {
                "status_history": {
                    "status": status,
                    "timestamp": datetime.utcnow(),
                    "note": note,
                    "updated_by": current_user["user_id"],
                }
            }
        }

        if status == "Resolved":
            update_data["resolved_by"] = current_user["user_id"]
            update_data["resolved_at"] = datetime.utcnow()

            # Award points to worker
            priority = report.get("priority", "Low")
            pts = POINTS_MAP.get(priority, 2)

            # Bonus for fast resolution
            submitted = report.get("timestamp")
            if submitted:
                hours_taken = (datetime.utcnow() - submitted).total_seconds() / 3600
                if hours_taken < 24:
                    pts += BONUS_FAST

            await users_col.update_one(
                {"_id": ObjectId(current_user["user_id"])},
                {"$inc": {"points": pts}}
            )

        await reports_col.update_one(
            {"_id": ObjectId(report_id)},
            {"$set": {"status": status, "resolved_by": update_data.get("resolved_by"), "resolved_at": update_data.get("resolved_at")},
             "$push": {"status_history": update_data["$push"]["status_history"]}}
        )

        # Log the action
        await logs_col.insert_one({
            "worker_id": current_user["user_id"],
            "action": f"Status updated to {status}",
            "report_id": report_id,
            "timestamp": datetime.utcnow(),
        })

        return {"message": f"Status updated to {status}"}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats/overview")
async def stats_overview(current_user: dict = Depends(get_current_user)):
    try:
        user_id = current_user["user_id"]
        total = await reports_col.count_documents({"user_id": ObjectId(user_id)})
        resolved = await reports_col.count_documents({"user_id": ObjectId(user_id), "status": "Resolved"})
        pending = await reports_col.count_documents({"user_id": ObjectId(user_id), "status": "Pending"})
        in_progress = await reports_col.count_documents({"user_id": ObjectId(user_id), "status": "In Progress"})

        user = await users_col.find_one({"_id": ObjectId(user_id)})
        points = user.get("points", 0) if user else 0

        return {"total": total, "resolved": resolved, "pending": pending, "in_progress": in_progress, "points": points}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats/admin")
async def admin_stats(current_user: dict = Depends(require_role("admin", "super_admin"))):
    try:
        total = await reports_col.count_documents({})
        resolved = await reports_col.count_documents({"status": "Resolved"})
        pending = await reports_col.count_documents({"status": "Pending"})
        in_progress = await reports_col.count_documents({"status": "In Progress"})
        return {"total": total, "resolved": resolved, "pending": pending, "in_progress": in_progress}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
