"""Authenticated user profile and admin role-management routes."""

from fastapi import APIRouter, Depends, HTTPException

from lib.db import db
from lib.roles import ROLES, current_member, effective_role, require_admin
from models.gallery import Me, RoleIn, UserRow, UsersList

router = APIRouter(tags=["users"])


@router.get("/me", response_model=Me)
async def get_me(member: dict = Depends(current_member)):
    return Me(user_id=member["user_id"], email=member.get("email", ""), role=member["role"])


@router.get("/users", response_model=UsersList)
async def list_users(_: dict = Depends(require_admin)):
    docs = await db.users.find({}, {"_id": 0}).sort("email", 1).to_list(500)
    users = [
        UserRow(user_id=d["user_id"], email=d.get("email", ""), role=effective_role(d.get("role")))
        for d in docs
    ]
    return UsersList(roles=ROLES, users=users)


@router.patch("/users/{user_id}/role", response_model=UserRow)
async def update_user_role(user_id: str, body: RoleIn, admin: dict = Depends(require_admin)):
    if body.role not in ROLES:
        raise HTTPException(400, f"Invalid role. Allowed: {', '.join(ROLES)}")
    if user_id == admin["user_id"] and body.role != "admin":
        raise HTTPException(400, "You cannot remove your own admin role")
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(404, "User not found")
    await db.users.update_one({"user_id": user_id}, {"$set": {"role": body.role}})
    return UserRow(user_id=user_id, email=user.get("email", ""), role=body.role)
