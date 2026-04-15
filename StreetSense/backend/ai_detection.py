import os
from PIL import Image
import io

# Try to import YOLO, fallback to mock if not available
try:
    from ultralytics import YOLO
    _model = None

    def get_model():
        global _model
        if _model is None:
            try:
                _model = YOLO("yolov8n.pt")
            except Exception:
                _model = None
        return _model

    YOLO_AVAILABLE = True
except ImportError:
    YOLO_AVAILABLE = False

CIVIC_ISSUE_KEYWORDS = [
    "pothole", "crack", "road", "garbage", "trash", "waste", "flood",
    "water", "graffiti", "broken", "damaged", "construction", "debris",
    "sign", "light", "pole", "tree", "drain", "sewer"
]

ISSUE_PRIORITY_MAP = {
    "pothole": ("Pothole", "High"),
    "crack": ("Road Crack", "Medium"),
    "garbage": ("Garbage Dump", "High"),
    "trash": ("Garbage Dump", "High"),
    "waste": ("Waste Overflow", "Medium"),
    "flood": ("Flooding", "High"),
    "water": ("Water Logging", "Medium"),
    "graffiti": ("Graffiti", "Low"),
    "broken": ("Broken Infrastructure", "Medium"),
    "damaged": ("Damaged Property", "Medium"),
    "construction": ("Construction Hazard", "Medium"),
    "debris": ("Debris on Road", "High"),
    "sign": ("Damaged Sign", "Low"),
    "light": ("Street Light Issue", "Medium"),
    "pole": ("Damaged Pole", "Medium"),
    "tree": ("Fallen Tree", "High"),
    "drain": ("Blocked Drain", "High"),
    "sewer": ("Sewer Issue", "High"),
    "car": ("Abandoned Vehicle", "Low"),
    "truck": ("Illegal Parking", "Low"),
    "person": ("Public Safety Concern", "Medium"),
}


def mock_detect(image_bytes: bytes) -> dict:
    """Fallback mock detection when YOLO is unavailable."""
    import random
    issues_pool = [
        ("Pothole", "High", 0.87),
        ("Garbage Dump", "High", 0.82),
        ("Road Crack", "Medium", 0.75),
        ("Water Logging", "Medium", 0.79),
        ("Broken Infrastructure", "Medium", 0.71),
        ("Street Light Issue", "Medium", 0.68),
        ("Blocked Drain", "High", 0.84),
        ("Debris on Road", "High", 0.77),
    ]
    chosen = random.choice(issues_pool)
    return {
        "issues": [chosen[0]],
        "priority": chosen[1],
        "confidence": chosen[2],
        "detection_method": "mock"
    }


async def detect_issues(image_bytes: bytes) -> dict:
    """Run AI detection on image bytes."""
    try:
        if not YOLO_AVAILABLE:
            return mock_detect(image_bytes)

        model = get_model()
        if model is None:
            return mock_detect(image_bytes)

        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        results = model(img, verbose=False)

        detected_issues = []
        max_confidence = 0.0
        priority = "Low"

        for result in results:
            if result.boxes is None:
                continue
            for box in result.boxes:
                cls_id = int(box.cls[0])
                conf = float(box.conf[0])
                label = model.names.get(cls_id, "unknown").lower()

                for keyword, (issue_name, issue_priority) in ISSUE_PRIORITY_MAP.items():
                    if keyword in label:
                        detected_issues.append(issue_name)
                        if conf > max_confidence:
                            max_confidence = conf
                            priority = issue_priority
                        break
                else:
                    # Generic detection
                    if conf > 0.5:
                        detected_issues.append(f"Civic Issue ({label})")
                        if conf > max_confidence:
                            max_confidence = conf

        if not detected_issues:
            return mock_detect(image_bytes)

        return {
            "issues": list(set(detected_issues)),
            "priority": priority,
            "confidence": round(max_confidence, 2),
            "detection_method": "yolo"
        }

    except Exception as e:
        print(f"AI detection error: {e}")
        return mock_detect(image_bytes)
