from pydantic import BaseModel
from datetime import datetime
from typing import List

class CommentCreate(BaseModel):
    """Schema for adding a comment to a ticket."""
    message: str

class CommentResponse(BaseModel):
    """Schema for a comment in API responses."""
    id: int
    ticket_id: int
    user_id: int
    message: str
    created_at: datetime
    author_name: str = ""  # Populated manually from the User relationship

    class Config:
        from_attributes = True
