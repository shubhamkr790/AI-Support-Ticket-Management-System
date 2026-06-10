from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
from app.database.connection import get_db
from app.models.user import User
from app.models.ticket import Ticket
from app.schemas.ticket import TicketResponse, TicketListResponse, StatusUpdate, PriorityUpdate
from app.schemas.user import UserResponse
from app.auth.dependencies import require_admin

router = APIRouter(prefix="/api/admin", tags=["Admin"])

@router.get("/tickets", response_model=TicketListResponse)
def get_all_tickets(
    status_filter: Optional[str] = Query(None, alias="status"),
    priority_filter: Optional[str] = Query(None, alias="priority"),
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """
    Admin: View all tickets with optional filtering.
    
    RBAC: Only admins can access this endpoint.
    """
    query = db.query(Ticket)

    if status_filter:
        query = query.filter(Ticket.status == status_filter)
    if priority_filter:
        query = query.filter(Ticket.ai_priority == priority_filter)

    total = query.count()
    tickets = query.order_by(Ticket.created_at.desc()) \
                   .offset((page - 1) * per_page) \
                   .limit(per_page) \
                   .all()

    return TicketListResponse(tickets=tickets, total=total, page=page, per_page=per_page)

@router.put("/tickets/{ticket_id}/status", response_model=TicketResponse)
def update_ticket_status(
    ticket_id: int,
    status_data: StatusUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Admin: Change ticket status (open, in_progress, resolved, closed)."""
    valid_statuses = ["open", "in_progress", "resolved", "closed"]
    if status_data.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")

    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    ticket.status = status_data.status
    db.commit()
    db.refresh(ticket)

    return ticket

@router.put("/tickets/{ticket_id}/priority", response_model=TicketResponse)
def update_ticket_priority(
    ticket_id: int,
    priority_data: PriorityUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Admin: Manually override AI-assigned priority."""
    valid_priorities = ["low", "medium", "high", "critical"]
    if priority_data.ai_priority not in valid_priorities:
        raise HTTPException(status_code=400, detail=f"Invalid priority. Must be one of: {valid_priorities}")

    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    ticket.ai_priority = priority_data.ai_priority
    db.commit()
    db.refresh(ticket)

    return ticket

@router.get("/analytics")
def get_analytics(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """
    Admin: Get simple ticket analytics.
    
    Returns counts — no complex aggregations or date bucketing.
    Easy to explain in an interview.
    """
    total_tickets = db.query(func.count(Ticket.id)).scalar()
    open_tickets = db.query(func.count(Ticket.id)).filter(Ticket.status == "open").scalar()
    in_progress_tickets = db.query(func.count(Ticket.id)).filter(Ticket.status == "in_progress").scalar()
    resolved_tickets = db.query(func.count(Ticket.id)).filter(Ticket.status == "resolved").scalar()
    closed_tickets = db.query(func.count(Ticket.id)).filter(Ticket.status == "closed").scalar()

    # Priority breakdown
    high_priority = db.query(func.count(Ticket.id)).filter(Ticket.ai_priority == "high").scalar()
    critical_priority = db.query(func.count(Ticket.id)).filter(Ticket.ai_priority == "critical").scalar()

    # Category breakdown
    categories = db.query(Ticket.ai_category, func.count(Ticket.id)) \
                   .group_by(Ticket.ai_category).all()

    return {
        "total_tickets": total_tickets,
        "open_tickets": open_tickets,
        "in_progress_tickets": in_progress_tickets,
        "resolved_tickets": resolved_tickets,
        "closed_tickets": closed_tickets,
        "high_priority_tickets": high_priority,
        "critical_priority_tickets": critical_priority,
        "categories": {cat: count for cat, count in categories if cat},
    }

@router.get("/users", response_model=list[UserResponse])
def get_all_users(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Admin: List all registered users."""
    users = db.query(User).order_by(User.created_at.desc()).all()
    return users
