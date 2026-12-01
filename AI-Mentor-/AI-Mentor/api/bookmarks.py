"""
Bookmarks API
"""

from flask import Blueprint, request, jsonify, session
from database import db_session
from models import User, Bookmark, Message
from datetime import datetime
import uuid

bookmarks_bp = Blueprint('bookmarks', __name__)


def get_or_create_user():
    user_id = session.get('user_id')
    if user_id:
        return db_session.query(User).filter_by(id=user_id).first()
    return db_session.query(User).filter_by(email='demo@aimentor.ai').first()


@bookmarks_bp.route('/', methods=['GET'])
def get_bookmarks():
    user = get_or_create_user()
    if not user:
        return jsonify({'bookmarks': []})

    bookmarks = db_session.query(Bookmark).filter_by(user_id=user.id)\
        .order_by(Bookmark.created_at.desc()).all()

    result = []
    for b in bookmarks:
        msg = db_session.query(Message).filter_by(id=b.message_id).first()
        result.append({
            **b.to_dict(),
            'message_content': msg.content[:200] + '...' if msg and len(msg.content) > 200 else (msg.content if msg else ''),
            'full_content': msg.content if msg else ''
        })

    return jsonify({'bookmarks': result})


@bookmarks_bp.route('/add', methods=['POST'])
def add_bookmark():
    user = get_or_create_user()
    if not user:
        return jsonify({'error': 'Not authenticated'}), 401

    data = request.get_json()
    message_id = data.get('message_id')
    note = data.get('note', '')
    tags = data.get('tags', [])

    if not message_id:
        return jsonify({'error': 'message_id required'}), 400

    # Check if already bookmarked
    existing = db_session.query(Bookmark).filter_by(
        user_id=user.id, message_id=message_id
    ).first()
    if existing:
        return jsonify({'error': 'Already bookmarked', 'bookmark': existing.to_dict()}), 409

    bookmark = Bookmark(
        id=str(uuid.uuid4()),
        user_id=user.id,
        message_id=message_id,
        note=note,
        tags=str(tags),
        created_at=datetime.utcnow()
    )
    db_session.add(bookmark)

    # Mark message as bookmarked
    msg = db_session.query(Message).filter_by(id=message_id).first()
    if msg:
        msg.is_bookmarked = True

    db_session.commit()
    return jsonify({'bookmark': bookmark.to_dict()}), 201


@bookmarks_bp.route('/<bookmark_id>', methods=['DELETE'])
def remove_bookmark(bookmark_id):
    user = get_or_create_user()
    if not user:
        return jsonify({'error': 'Not authenticated'}), 401

    bookmark = db_session.query(Bookmark).filter_by(
        id=bookmark_id, user_id=user.id
    ).first()
    if not bookmark:
        return jsonify({'error': 'Bookmark not found'}), 404

    # Unmark message
    msg = db_session.query(Message).filter_by(id=bookmark.message_id).first()
    if msg:
        msg.is_bookmarked = False

    db_session.delete(bookmark)
    db_session.commit()
    return jsonify({'message': 'Bookmark removed'})
