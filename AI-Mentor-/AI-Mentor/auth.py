"""
Authentication Blueprint
"""

from flask import Blueprint, request, jsonify, session
from database import db_session
from models import User
from datetime import datetime
import hashlib
import uuid

auth_bp = Blueprint('auth', __name__)


def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not all([name, email, password]):
        return jsonify({'error': 'All fields are required'}), 400

    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400

    if db_session.query(User).filter_by(email=email).first():
        return jsonify({'error': 'Email already registered'}), 409

    user = User(
        id=str(uuid.uuid4()),
        name=name,
        email=email,
        password_hash=hash_password(password),
        learning_streak=0,
        total_xp=0,
        level=1,
        created_at=datetime.utcnow()
    )
    db_session.add(user)
    db_session.commit()

    session['user_id'] = user.id
    return jsonify({'message': 'Account created!', 'user': user.to_dict()}), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    # Demo mode shortcut
    if email == 'demo' or email == 'demo@aimentor.ai':
        user = db_session.query(User).filter_by(email='demo@aimentor.ai').first()
        if user:
            session['user_id'] = user.id
            user.last_active = datetime.utcnow()
            db_session.commit()
            return jsonify({'message': 'Logged in (Demo mode)', 'user': user.to_dict()})

    user = db_session.query(User).filter_by(email=email).first()
    if not user or user.password_hash != hash_password(password):
        return jsonify({'error': 'Invalid email or password'}), 401

    session['user_id'] = user.id
    user.last_active = datetime.utcnow()
    db_session.commit()
    return jsonify({'message': 'Logged in successfully', 'user': user.to_dict()})


@auth_bp.route('/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'message': 'Logged out'})


@auth_bp.route('/me', methods=['GET'])
def me():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Not authenticated'}), 401
    user = db_session.query(User).filter_by(id=user_id).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify({'user': user.to_dict()})


@auth_bp.route('/update-profile', methods=['PUT'])
def update_profile():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Not authenticated'}), 401

    user = db_session.query(User).filter_by(id=user_id).first()
    if not user:
        return jsonify({'error': 'User not found'}), 404

    data = request.get_json()
    if 'name' in data:
        user.name = data['name'].strip()
    if 'bio' in data:
        user.bio = data['bio']
    if 'avatar_color' in data:
        user.avatar_color = data['avatar_color']

    db_session.commit()
    return jsonify({'message': 'Profile updated', 'user': user.to_dict()})
