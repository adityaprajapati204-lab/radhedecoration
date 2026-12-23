"""Editable website content: public read, admin-only write + image upload."""

import requests
from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile
from starlette.concurrency import run_in_threadpool

from lib.db import db
from lib.roles import require_admin
from models.gallery import new_id, now_utc
from models.site import SiteContent, SiteImage
from routers.gallery import MAX_BYTES, MIME_TYPES
from storage import APP_NAME, get_object, put_object

router = APIRouter()
DOC_ID = "site"


@router.get("/site", response_model=SiteContent)
async def get_site():
    doc = await db.site_content.find_one({"_id": DOC_ID})
    if not doc:
        return SiteContent()
    doc.pop("_id", None)
    return SiteContent(**doc)  # missing keys fall back to defaults


@router.put("/admin/site", response_model=SiteContent)
async def save_site(body: SiteContent, _: dict = Depends(require_admin)):
    await db.site_content.replace_one({"_id": DOC_ID}, {"_id": DOC_ID, **body.model_dump()}, upsert=True)
    return body


@router.post("/admin/site/images", response_model=SiteImage)
async def upload_site_image(file: UploadFile = File(...), admin: dict = Depends(require_admin)):
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Photo is too large (max 15 MB)")
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in (file.filename or "") else ""
    if ext not in MIME_TYPES:
        raise HTTPException(415, "Only JPG, PNG, WEBP or GIF photos are allowed")
    image_id = new_id()
    try:
        result = await run_in_threadpool(put_object, f"{APP_NAME}/site/{image_id}.{ext}", data, MIME_TYPES[ext])
    except requests.HTTPError:
        raise HTTPException(502, "Upload failed, please retry")
    await db.site_images.insert_one({"id": image_id, "storage_path": result["path"], "content_type": MIME_TYPES[ext],
                                     "owner_id": admin["user_id"], "is_deleted": False, "created_at": now_utc()})
    return SiteImage(id=image_id, url=f"/api/site-images/{image_id}/file")


@router.get("/site-images/{image_id}/file")
async def site_image_file(image_id: str):
    doc = await db.site_images.find_one({"id": image_id, "is_deleted": False}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Image not found")
    try:
        data, _ = await run_in_threadpool(get_object, doc["storage_path"])
    except requests.HTTPError:
        raise HTTPException(502, "Image is temporarily unavailable")
    return Response(content=data, media_type=doc["content_type"],
                    headers={"Cache-Control": "public, max-age=31536000, immutable"})
