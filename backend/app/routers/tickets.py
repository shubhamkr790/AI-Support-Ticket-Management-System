from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.models.user import User
from app.models.ticket import Ticket
from app.schemas.ticket import TicketCreate, TicketUpdate, TicketResponse, TicketListResponse
from app.auth.dependencies import get_current_user
from app.services.ai_service import analyze_ticket

router = APIRouter(prefix="/api/tickets", tags=["Tickets"])

@router.post("/", response_model=TicketResponse, status_code=status.HTTP_201_CREATED)
def create_ticket(
    ticket_data: TicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Create a new support ticket.
    
    Flow:
    1. User submits title and description
    2. Description is sent to Gemini AI for analysis
    3. AI returns summary, category, and priority
    4. Ticket is saved with AI-generated fields
    """
    # Call Gemini AI to analyze the ticket
    ai_result = analyze_ticket(ticket_data.description)

    new_ticket = Ticket(
        title=ticket_data.title,
        description=ticket_data.description,
        ai_summary=ai_result["summary"],
        ai_category=ai_result["category"],
        ai_priority=ai_result["priority"],
        user_id=current_user.id,
    )
    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    return new_ticket

@router.get("/", response_model=TicketListResponse)
def get_my_tickets(
    status_filter: Optional[str] = Query(None, alias="status"),
    priority_filter: Optional[str] = Query(None, alias="priority"),
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get current user's tickets with optional filtering and pagination.
    
    RBAC: Users can only see their own tickets.
    """
    query = db.query(Ticket).filter(Ticket.user_id == current_user.id)

    # Apply filters
    if status_filter:
        query = query.filter(Ticket.status == status_filter)
    if priority_filter:
        query = query.filter(Ticket.ai_priority == priority_filter)

    # Get total count before pagination
    total = query.count()

    # Apply pagination
    tickets = query.order_by(Ticket.created_at.desc()) \
                   .offset((page - 1) * per_page) \
                   .limit(per_page) \
                   .all()

    return TicketListResponse(tickets=tickets, total=total, page=page, per_page=per_page)

@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific ticket. Users can only view their own tickets."""
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    # RBAC: Users can only see their own tickets, admins can see all
    if ticket.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view this ticket")

    return ticket

@router.put("/{ticket_id}", response_model=TicketResponse)
def update_ticket(
    ticket_id: int,
    ticket_data: TicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update a ticket. Users can only update their own tickets."""
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if ticket.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to update this ticket")

    # Update only provided fields
    if ticket_data.title is not None:
        ticket.title = ticket_data.title
    if ticket_data.description is not None:
        ticket.description = ticket_data.description
    if ticket_data.status is not None:
        ticket.status = ticket_data.status

    db.commit()
    db.refresh(ticket)

    return ticket

@router.delete("/{ticket_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a ticket. Users can only delete their own tickets."""
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if ticket.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to delete this ticket")

    db.delete(ticket)
    db.commit()
