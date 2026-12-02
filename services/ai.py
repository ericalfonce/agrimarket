import json
import urllib.error
import urllib.request

from flask import Blueprint, jsonify, request, session

from config import Config

ai_bp = Blueprint("ai", __name__, url_prefix="/api/ai")


def _market_prompt(crop, location, quantity, currency):
    return (
        "You are an agricultural market assistant. Give concise, practical guidance, "
        "not financial guarantees. Explain likely demand factors, quality requirements, "
        "storage/transport risks, and questions the farmer should ask verified buyers. "
        f"Crop: {crop}; origin: {location}; available quantity: {quantity}; "
        f"preferred currency: {currency}. Never invent a live market price."
    )


@ai_bp.post("/market-insight")
def market_insight():
    if "user_id" not in session:
        return jsonify({"error": "authentication_required"}), 401
    if not Config.AI_API_KEY:
        return jsonify({"error": "ai_not_configured"}), 503

    payload = request.get_json(silent=True) or {}
    crop = str(payload.get("crop", "")).strip()[:100]
    location = str(payload.get("location", "")).strip()[:160]
    quantity = str(payload.get("quantity", "")).strip()[:50]
    currency = str(payload.get("currency", "USD")).strip()[:10]
    if not crop or not location or not quantity:
        return jsonify({"error": "crop, location and quantity are required"}), 400

    body = json.dumps({
        "model": Config.AI_MODEL,
        "input": _market_prompt(crop, location, quantity, currency),
    }).encode("utf-8")
    upstream = urllib.request.Request(
        Config.AI_API_URL,
        data=body,
        headers={
            "Authorization": f"Bearer {Config.AI_API_KEY}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(upstream, timeout=30) as response:
            result = json.load(response)
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        return jsonify({"error": "ai_service_unavailable"}), 502

    return jsonify({"result": result})
