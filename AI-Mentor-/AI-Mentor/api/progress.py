"""
Progress API
"""

from flask import Blueprint, request, jsonify, session
from database import db_session
from models import User, UserProgress, QuizSession, Conversation
from datetime import datetime, timedelta
import uuid

progress_bp = Blueprint('progress', __name__)


def get_or_create_user():
    user_id = session.get('user_id')
    if user_id:
        return db_session.query(User).filter_by(id=user_id).first()
    return db_session.query(User).filter_by(email='demo@aimentor.ai').first()


@progress_bp.route('/', methods=['GET'])
def get_progress():
    user = get_or_create_user()
    if not user:
        return jsonify({'error': 'Not found'}), 404

    all_progress = db_session.query(UserProgress).filter_by(user_id=user.id).all()
    quiz_sessions = db_session.query(QuizSession).filter_by(
        user_id=user.id, completed=True
    ).order_by(QuizSession.created_at.desc()).limit(10).all()

    # Weekly activity (last 7 days)
    weekly_activity = []
    for i in range(6, -1, -1):
        day = datetime.utcnow() - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0)
        day_end = day.replace(hour=23, minute=59, second=59)
        # Count conversations that day
        count = db_session.query(Conversation).filter(
            Conversation.user_id == user.id,
            Conversation.created_at >= day_start,
            Conversation.created_at <= day_end
        ).count()
        weekly_activity.append({
            'day': day.strftime('%a'),
            'date': day.strftime('%Y-%m-%d'),
            'sessions': count
        })

    return jsonify({
        'user': user.to_dict(),
        'progress': [p.to_dict() for p in all_progress],
        'recent_quizzes': [q.to_dict() for q in quiz_sessions],
        'weekly_activity': weekly_activity,
        'total_conversations': db_session.query(Conversation).filter_by(user_id=user.id).count()
    })


@progress_bp.route('/update', methods=['POST'])
def update_progress():
    user = get_or_create_user()
    if not user:
        return jsonify({'error': 'Not found'}), 404

    data = request.get_json()
    subject_id = data.get('subject_id')
    topic_completed = data.get('topic_completed', False)

    if not subject_id:
        return jsonify({'error': 'subject_id required'}), 400

    progress = db_session.query(UserProgress).filter_by(
        user_id=user.id, subject_id=subject_id
    ).first()

    if not progress:
        progress = UserProgress(
            id=str(uuid.uuid4()),
            user_id=user.id,
            subject_id=subject_id,
            progress=0,
            topics_completed=0,
            total_topics=10
        )
        db_session.add(progress)

    if topic_completed:
        progress.topics_completed = min(progress.topics_completed + 1, progress.total_topics)
        progress.progress = (progress.topics_completed / progress.total_topics) * 100

    progress.last_studied = datetime.utcnow()
    db_session.commit()

    return jsonify({'progress': progress.to_dict()})
