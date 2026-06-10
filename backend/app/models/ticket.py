from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.connection import Base

class Ticket(Base):
    """
    Ticket model — stores support tickets with AI-generated fields.
    
    Statuses: open, in_progress, resolved, closed
    AI Priority: low, medium, high, critical
    """

    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)

    # AI-generated fields (populated on creation via Gemini)
    ai_summary = Column(Text, nullable=True)
    ai_category = Column(String(100), nullable=True)
    ai_priority = Column(String(20), nullable=True)  # low, medium, high, critical

    status = Column(String(20), default="open", nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Relationships
    owner = relationship("User", back_populates="tickets")
    comments = relationship("Comment", back_populates="ticket", cascade="all, delete-orphan")

    # Indexes for faster filtering
    __table_args__ = (
        Index("ix_tickets_status", "status"),
        Index("ix_tickets_user_id", "user_id"),
    )
