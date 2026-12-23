from fastapi import APIRouter, Depends, Request

from clerk_auth import optional_user, require_user
from lib.db import db
from lib.roles import require_admin
from models.inquiries import Inquiry, InquiryCreate

router = APIRouter(tags=["inquiries"])


@router.post("/inquiries", response_model=Inquiry)
async def create_inquiry(input: InquiryCreate, request: Request):
    # Login is optional: a signed-in visitor's enquiry is linked to their account.
    user = optional_user(request)
    inquiry = Inquiry(**input.model_dump(), user_id=user["user_id"] if user else None)
    await db.inquiries.insert_one(inquiry.model_dump())
    return inquiry


@router.get("/inquiries", response_model=list[Inquiry])
async def list_inquiries(_: dict = Depends(require_admin)):
    documents = await db.inquiries.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return [Inquiry(**document) for document in documents]


@router.get("/my/inquiries", response_model=list[Inquiry])
async def my_inquiries(user: dict = Depends(require_user)):
    documents = await db.inquiries.find({"user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return [Inquiry(**document) for document in documents]
