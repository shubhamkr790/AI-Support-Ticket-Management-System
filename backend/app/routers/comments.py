from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.connection import get_db
from app.models.user import User
from app.models.ticket import Ticket
from app.models.comment import Comment
from app.schemas.comment import CommentCreate, CommentResponse
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/api/tickets/{ticket_id}/comments", tags=["Comments"])

@router.post("/", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
def add_comment(
    ticket_id: int,
    comment_data: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Add a comment to a ticket.
    
    Both the ticket owner and admins can comment.
    Demonstrates one-to-many relationship.
    """
    # Verify ticket exists
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    # RBAC: Only ticket owner and admins can comment
    if ticket.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to comment on this ticket")

    new_comment = Comment(
        ticket_id=ticket_id,
        user_id=current_user.id,
        message=comment_data.message,
    )
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)

    return CommentResponse(
        id=new_comment.id,
        ticket_id=new_comment.ticket_id,
        user_id=new_comment.user_id,
        message=new_comment.message,
        created_at=new_comment.created_at,
        author_name=current_user.name,
    )

@router.get("/", response_model=List[CommentResponse])
def get_comments(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all comments for a ticket."""
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if ticket.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view these comments")

    comments = db.query(Comment).filter(Comment.ticket_id == ticket_id) \
                  .order_by(Comment.created_at.asc()).all()

    # Build response with author names
    result = []
    for comment in comments:
        author = db.query(User).filter(User.id == comment.user_id).first()
        result.append(CommentResponse(
            id=comment.id,
            ticket_id=comment.ticket_id,
            user_id=comment.user_id,
            message=comment.message,
            created_at=comment.created_at,
            author_name=author.name if author else "Unknown",
        ))

    return result
