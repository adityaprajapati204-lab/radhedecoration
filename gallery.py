"""Decoration category folders and photo gallery routes (public read, admin write)."""

import re
import requests
from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile
from starlette.concurrency import run_in_threadpool

from lib.db import db
from lib.roles import require_admin
from models.gallery import (
    Category,
    CategoryCreate,
    CategoryDetail,
    CategoryUpdate,
    Photo,
    new_id,
    now_utc,
)
from storage import APP_NAME, get_object, put_object

router = APIRouter(tags=["gallery"])

MAX_BYTES = 15 * 1024 * 1024  # 15 MB
MIME_TYPES = {
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "png": "image/png",
    "webp": "image/webp",
    "gif": "image/gif",
}


def _px(photo_id: int, w: int = 1200, h: int = 900) -> str:
    return f"https://images.pexels.com/photos/{photo_id}/pexels-photo-{photo_id}.jpeg?auto=compress&cs=tinysrgb&dpr=2&h={h}&w={w}"


def _slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or f"folder-{new_id()[:8]}"


async def _unique_slug(name: str, exclude_id: str | None = None) -> str:
    base = _slugify(name)
    slug = base
    i = 2
    while True:
        query: dict = {"slug": slug, "is_deleted": False}
        if exclude_id:
            query["id"] = {"$ne": exclude_id}
        existing = await db.categories.find_one(query, {"_id": 1})
        if not existing:
            return slug
        slug = f"{base}-{i}"
        i += 1


DEFAULT_CATEGORIES = [
    ("Haldi", "Vibrant yellow floral setups, marigold backdrops, and traditional seating for haldi ceremonies.", _px(34079355)),
    ("Mehndi", "Colorful canopies, floral swings, and festive décor for mehndi celebrations.", _px(38721726)),
    ("Kankotri Lekhan", "Traditional auspicious setups for wedding invitation writing rituals.", _px(13156145)),
    ("Pyro & Smoke Entry", "Grand cold pyro, dry ice smoke, and dramatic couple entries.", _px(39797464)),
    ("Kanku Pagla", "Warm welcome décor for baby's first footprints and griha pravesh ceremonies.", _px(37975405)),
    ("Room Decoration", "Romantic and festive room styling with fresh flowers, balloons, and lights.", _px(11883322)),
    ("Chhab Decoration", "Elegant traditional chhab and gift-tray presentation setups.", _px(39685609)),
    ("Wedding & Mandap", "Bespoke mandaps, floral arches, stages, and complete wedding décor.", _px(34260120)),
    ("Birthday & Balloon", "Custom balloon garlands, themed backdrops, and birthday party setups.", _px(26558734)),
    ("Baby Shower & Simant", "Soft floral themes, welcome boards, and traditional simant décor.", _px(7548036)),
    ("Engagement & Ring Ceremony", "Chic ring ceremony stages, floral backdrops, and lighting.", _px(35042459)),
    ("Festival & Religious", "Ganpati, Navratri, Diwali, and pooja décor tailored to your space.", _px(33542467)),
    ("Shop Opening & Corporate", "Grand ribbon-cutting setups, balloon arches, and corporate event styling.", _px(34079355)),
    ("Event Planning", "End-to-end event coordination, tent, sound, lighting, and floral management.", _px(13156145)),
]


async def ensure_default_categories() -> None:
    """Seed the 14 default decoration folders once if the collection is empty."""
    count = await db.categories.count_documents({})
    if count > 0:
        return
    now = now_utc()
    docs = []
    for order, (name, description, fallback_image) in enumerate(DEFAULT_CATEGORIES):
        docs.append({
            "id": new_id(),
            "name": name,
            "slug": _slugify(name),
            "description": description,
            "fallback_image": fallback_image,
            "cover_photo_id": None,
            "order": order,
            "is_deleted": False,
            "created_at": now,
        })
    if docs:
        await db.categories.insert_many(docs)


async def _serialize_category(doc: dict) -> Category:
    cat_id = doc["id"]
    photo_count = await db.photos.count_documents({"category_id": cat_id, "is_deleted": False})
    cover_url = doc.get("fallback_image", "")

    cover_photo_id = doc.get("cover_photo_id")
    if cover_photo_id:
        cover = await db.photos.find_one(
            {"id": cover_photo_id, "category_id": cat_id, "is_deleted": False}, {"_id": 0, "id": 1}
        )
        if cover:
            cover_url = f"/api/photos/{cover['id']}/file"
    elif photo_count > 0:
        latest = await db.photos.find_one(
            {"category_id": cat_id, "is_deleted": False},
            {"_id": 0, "id": 1},
            sort=[("created_at", -1)],
        )
        if latest:
            cover_url = f"/api/photos/{latest['id']}/file"

    return Category(
        id=cat_id,
        name=doc["name"],
        slug=doc["slug"],
        description=doc.get("description", ""),
        cover_url=cover_url,
        photo_count=photo_count,
        order=doc.get("order", 0),
    )


def _serialize_photo(doc: dict) -> Photo:
    return Photo(
        id=doc["id"],
        category_id=doc["category_id"],
        url=f"/api/photos/{doc['id']}/file",
        caption=doc.get("caption", ""),
        created_at=doc["created_at"],
    )


@router.get("/categories", response_model=list[Category])
async def list_categories():
    docs = await db.categories.find({"is_deleted": False}, {"_id": 0}).sort("order", 1).to_list(200)
    return [await _serialize_category(doc) for doc in docs]


@router.get("/categories/{slug}", response_model=CategoryDetail)
async def get_category(slug: str):
    doc = await db.categories.find_one({"slug": slug, "is_deleted": False}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Category not found")
    cat = await _serialize_category(doc)
    photo_docs = (
        await db.photos.find({"category_id": doc["id"], "is_deleted": False}, {"_id": 0})
        .sort("created_at", -1)
        .to_list(500)
    )
    return CategoryDetail(**cat.model_dump(), photos=[_serialize_photo(p) for p in photo_docs])


@router.get("/photos/{photo_id}/file")
async def photo_file(photo_id: str):
    doc = await db.photos.find_one({"id": photo_id, "is_deleted": False}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Photo not found")
    try:
        data, _ = await run_in_threadpool(get_object, doc["storage_path"])
    except requests.HTTPError:
        raise HTTPException(502, "Photo is temporarily unavailable")
    return Response(
        content=data,
        media_type=doc["content_type"],
        headers={"Cache-Control": "public, max-age=31536000, immutable"},
    )


@router.post("/admin/categories", response_model=Category)
async def create_category(body: CategoryCreate, _: dict = Depends(require_admin)):
    last = await db.categories.find_one({"is_deleted": False}, {"_id": 0, "order": 1}, sort=[("order", -1)])
    next_order = (last["order"] + 1) if last else 0
    doc = {
        "id": new_id(),
        "name": body.name.strip(),
        "slug": await _unique_slug(body.name.strip()),
        "description": body.description.strip(),
        "fallback_image": "",
        "cover_photo_id": None,
        "order": next_order,
        "is_deleted": False,
        "created_at": now_utc(),
    }
    await db.categories.insert_one(doc)
    return await _serialize_category(doc)


@router.patch("/admin/categories/{category_id}", response_model=Category)
async def update_category(category_id: str, body: CategoryUpdate, _: dict = Depends(require_admin)):
    existing = await db.categories.find_one({"id": category_id, "is_deleted": False}, {"_id": 0})
    if not existing:
        raise HTTPException(404, "Category not found")
    updates: dict = {}
    if body.name is not None:
        name = body.name.strip()
        updates["name"] = name
        updates["slug"] = await _unique_slug(name, exclude_id=category_id)
    if body.description is not None:
        updates["description"] = body.description.strip()
    if body.order is not None:
        updates["order"] = body.order
    if body.cover_photo_id is not None:
        if body.cover_photo_id == "":
            updates["cover_photo_id"] = None
        else:
            photo = await db.photos.find_one(
                {"id": body.cover_photo_id, "category_id": category_id, "is_deleted": False}, {"_id": 1}
            )
            if not photo:
                raise HTTPException(404, "Cover photo not found in this category")
            updates["cover_photo_id"] = body.cover_photo_id
    if updates:
        await db.categories.update_one({"id": category_id}, {"$set": updates})
        existing.update(updates)
    return await _serialize_category(existing)


@router.delete("/admin/categories/{category_id}")
async def delete_category(category_id: str, _: dict = Depends(require_admin)):
    res = await db.categories.update_one({"id": category_id, "is_deleted": False}, {"$set": {"is_deleted": True}})
    if res.matched_count == 0:
        raise HTTPException(404, "Category not found")
    return {"ok": True}


@router.post("/admin/categories/{category_id}/photos", response_model=Photo)
async def upload_photo(category_id: str, file: UploadFile = File(...), _: dict = Depends(require_admin)):
    category = await db.categories.find_one({"id": category_id, "is_deleted": False}, {"_id": 1})
    if not category:
        raise HTTPException(404, "Category not found")
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Photo is too large (max 15 MB)")
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in (file.filename or "") else ""
    if ext not in MIME_TYPES:
        raise HTTPException(415, "Only JPG, PNG, WEBP or GIF photos are allowed")
    photo_id = new_id()
    try:
        result = await run_in_threadpool(put_object, f"{APP_NAME}/photos/{photo_id}.{ext}", data, MIME_TYPES[ext])
    except requests.HTTPError:
        raise HTTPException(502, "Upload failed, please retry")
    doc = {
        "id": photo_id,
        "category_id": category_id,
        "storage_path": result["path"],
        "content_type": MIME_TYPES[ext],
        "size": len(data),
        "caption": "",
        "is_deleted": False,
        "created_at": now_utc(),
    }
    await db.photos.insert_one(doc)
    return _serialize_photo(doc)


@router.delete("/admin/photos/{photo_id}")
async def delete_photo(photo_id: str, _: dict = Depends(require_admin)):
    res = await db.photos.update_one({"id": photo_id, "is_deleted": False}, {"$set": {"is_deleted": True}})
    if res.matched_count == 0:
        raise HTTPException(404, "Photo not found")
    await db.categories.update_many({"cover_photo_id": photo_id}, {"$set": {"cover_photo_id": None}})
    return {"ok": True}
