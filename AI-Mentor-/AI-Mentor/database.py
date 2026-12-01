"""
Database configuration using SQLAlchemy with SQLite
"""

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import scoped_session, sessionmaker
import os

# Database path
DB_PATH = os.environ.get('DATABASE_URL', 'sqlite:///ai_mentor.db')

engine = create_engine(
    DB_PATH,
    connect_args={"check_same_thread": False} if 'sqlite' in DB_PATH else {},
    echo=False
)

db_session = scoped_session(
    sessionmaker(autocommit=False, autoflush=False, bind=engine)
)

Base = declarative_base()
Base.query = db_session.query_property()


def init_db():
    from models import User, Conversation, Message, QuizSession, QuizAnswer, UserProgress, Bookmark, LearningGoal
    Base.metadata.create_all(bind=engine)
    _seed_demo_data()


def _seed_demo_data():
    """Seed demo user and initial data if not exists."""
    from models import User, UserProgress
    import hashlib

    if db_session.query(User).filter_by(email='demo@aimentor.ai').first():
        return

    # Create demo user
    demo_user = User(
        id='demo-user-001',
        name='Alex Johnson',
        email='demo@aimentor.ai',
        password_hash=hashlib.sha256('demo123'.encode()).hexdigest(),
        avatar_color='#7c3aed',
        learning_streak=7,
        total_xp=1250,
        level=5,
        is_demo=True
    )
    db_session.add(demo_user)

    # Create initial progress for all subjects
    subjects = ['artificial-intelligence', 'machine-learning', 'deep-learning',
                'python-programming', 'data-science', 'nlp', 'computer-vision',
                'generative-ai', 'neural-networks', 'statistics']
    progress_values = [65, 45, 30, 80, 55, 20, 15, 25, 35, 60]

    for subj, prog in zip(subjects, progress_values):
        up = UserProgress(
            id=str(__import__('uuid').uuid4()),
            user_id='demo-user-001',
            subject_id=subj,
            progress=prog,
            topics_completed=int(prog / 10),
            total_topics=10,
            quiz_avg_score=prog + 10 if prog + 10 <= 100 else 100,
            last_studied=__import__('datetime').datetime.utcnow()
        )
        db_session.add(up)

    db_session.commit()
