from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.connection import engine, Base
from app.routers import auth, tickets, comments, admin

from app.models import User, Ticket, Comment  # noqa: F401 - Import models so Base knows about them
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Support Ticket System",
    description="A support platform with AI-powered ticket analysis using Gemini",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(tickets.router)
app.include_router(comments.router)
app.include_router(admin.router)

@app.get("/", tags=["Health"])
def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "message": "AI Support Ticket System is running"}
