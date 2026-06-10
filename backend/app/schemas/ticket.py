from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class TicketCreate(BaseModel):
    """Schema for creating a new ticket."""
    title: str
    description: str

class TicketUpdate(BaseModel):
    """Schema for updating a ticket."""
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None

class StatusUpdate(BaseModel):
    """Schema for admin status change."""
    status: str

class PriorityUpdate(BaseModel):
    """Schema for admin priority override."""
    ai_priority: str

class TicketResponse(BaseModel):
    """Schema for a single ticket in API responses."""
    id: int
    title: str
    description: str
    ai_summary: Optional[str] = None
    ai_category: Optional[str] = None
    ai_priority: Optional[str] = None
    status: str
    user_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class TicketListResponse(BaseModel):
    """Paginated ticket list response."""
    tickets: List[TicketResponse]
    total: int
    page: int
    per_page: int
