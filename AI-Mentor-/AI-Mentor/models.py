"""
SQLAlchemy Models for AI Mentor
"""

from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime
import uuid


def gen_id():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = 'users'

    id = Column(String, primary_key=True, default=gen_id)
    name = Column(String(100), nullable=False)
    email = Column(String(200), unique=True, nullable=False)
    password_hash = Column(String(256), nullable=False)
    avatar_color = Column(String(20), default='#7c3aed')
    bio = Column(Text, default='')
    learning_streak = Column(Integer, default=0)
    total_xp = Column(Integer, default=0)
    level = Column(Integer, default=1)
    is_demo = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_active = Column(DateTime, default=datetime.utcnow)

    conversations = relationship('Conversation', backref='user', lazy=True)
    quiz_sessions = relationship('QuizSession', backref='user', lazy=True)
    progress = relationship('UserProgress', backref='user', lazy=True)
    bookmarks = relationship('Bookmark', backref='user', lazy=True)
    goals = relationship('LearningGoal', backref='user', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'avatar_color': self.avatar_color,
            'bio': self.bio,
            'learning_streak': self.learning_streak,
            'total_xp': self.total_xp,
            'level': self.level,
            'is_demo': self.is_demo,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_active': self.last_active.isoformat() if self.last_active else None,
        }


class Conversation(Base):
    __tablename__ = 'conversations'

    id = Column(String, primary_key=True, default=gen_id)
    user_id = Column(String, ForeignKey('users.id'), nullable=False)
    title = Column(String(200), default='New Conversation')
    subject = Column(String(100), default='general')
    mode = Column(String(50), default='beginner')  # beginner, technical, exam, code
    is_pinned = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    messages = relationship('Message', backref='conversation', lazy=True, cascade='all, delete-orphan')

    def to_dict(self, include_messages=False):
        d = {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'subject': self.subject,
            'mode': self.mode,
            'is_pinned': self.is_pinned,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'message_count': len(self.messages) if self.messages else 0
        }
        if include_messages:
            d['messages'] = [m.to_dict() for m in self.messages]
        return d


class Message(Base):
    __tablename__ = 'messages'

    id = Column(String, primary_key=True, default=gen_id)
    conversation_id = Column(String, ForeignKey('conversations.id'), nullable=False)
    role = Column(String(20), nullable=False)  # user / assistant
    content = Column(Text, nullable=False)
    tokens_used = Column(Integer, default=0)
    is_bookmarked = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'conversation_id': self.conversation_id,
            'role': self.role,
            'content': self.content,
            'tokens_used': self.tokens_used,
            'is_bookmarked': self.is_bookmarked,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class QuizSession(Base):
    __tablename__ = 'quiz_sessions'

    id = Column(String, primary_key=True, default=gen_id)
    user_id = Column(String, ForeignKey('users.id'), nullable=False)
    subject_id = Column(String(100), nullable=False)
    difficulty = Column(String(20), default='medium')
    total_questions = Column(Integer, default=10)
    score = Column(Float, default=0)
    time_taken = Column(Integer, default=0)  # seconds
    completed = Column(Boolean, default=False)
    questions_data = Column(Text, default='[]')
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    answers = relationship('QuizAnswer', backref='quiz_session', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'subject_id': self.subject_id,
            'difficulty': self.difficulty,
            'total_questions': self.total_questions,
            'score': self.score,
            'time_taken': self.time_taken,
            'completed': self.completed,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class QuizAnswer(Base):
    __tablename__ = 'quiz_answers'

    id = Column(String, primary_key=True, default=gen_id)
    quiz_session_id = Column(String, ForeignKey('quiz_sessions.id'), nullable=False)
    question_index = Column(Integer, nullable=False)
    question_text = Column(Text, nullable=False)
    selected_answer = Column(String(5), nullable=True)
    correct_answer = Column(String(5), nullable=False)
    is_correct = Column(Boolean, default=False)

    def to_dict(self):
        return {
            'id': self.id,
            'quiz_session_id': self.quiz_session_id,
            'question_index': self.question_index,
            'question_text': self.question_text,
            'selected_answer': self.selected_answer,
            'correct_answer': self.correct_answer,
            'is_correct': self.is_correct,
        }


class UserProgress(Base):
    __tablename__ = 'user_progress'

    id = Column(String, primary_key=True, default=gen_id)
    user_id = Column(String, ForeignKey('users.id'), nullable=False)
    subject_id = Column(String(100), nullable=False)
    progress = Column(Float, default=0)
    topics_completed = Column(Integer, default=0)
    total_topics = Column(Integer, default=10)
    quiz_avg_score = Column(Float, default=0)
    last_studied = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'subject_id': self.subject_id,
            'progress': self.progress,
            'topics_completed': self.topics_completed,
            'total_topics': self.total_topics,
            'quiz_avg_score': self.quiz_avg_score,
            'last_studied': self.last_studied.isoformat() if self.last_studied else None,
        }


class Bookmark(Base):
    __tablename__ = 'bookmarks'

    id = Column(String, primary_key=True, default=gen_id)
    user_id = Column(String, ForeignKey('users.id'), nullable=False)
    message_id = Column(String, ForeignKey('messages.id'), nullable=False)
    note = Column(Text, default='')
    tags = Column(Text, default='[]')
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'message_id': self.message_id,
            'note': self.note,
            'tags': self.tags,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class LearningGoal(Base):
    __tablename__ = 'learning_goals'

    id = Column(String, primary_key=True, default=gen_id)
    user_id = Column(String, ForeignKey('users.id'), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, default='')
    subject_id = Column(String(100), nullable=True)
    target_date = Column(DateTime, nullable=True)
    is_completed = Column(Boolean, default=False)
    progress = Column(Float, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'description': self.description,
            'subject_id': self.subject_id,
            'target_date': self.target_date.isoformat() if self.target_date else None,
            'is_completed': self.is_completed,
            'progress': self.progress,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
