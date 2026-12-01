"""
AI Mentor - Intelligent AI/ML Educational Chatbot
Main Flask Application Entry Point
"""

from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from flask_cors import CORS
from datetime import datetime, timedelta
import os
import json
import uuid

from database import init_db, db_session
from models import User, Conversation, Message, QuizSession, QuizAnswer, UserProgress, Bookmark, LearningGoal
from auth import auth_bp
from api.chat import chat_bp
from api.quiz import quiz_bp
from api.progress import progress_bp
from api.subjects import subjects_bp
from api.bookmarks import bookmarks_bp

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'ai-mentor-dev-secret-2024')
CORS(app, supports_credentials=True)

# Register blueprints
app.register_blueprint(auth_bp, url_prefix='/auth')
app.register_blueprint(chat_bp, url_prefix='/api/chat')
app.register_blueprint(quiz_bp, url_prefix='/api/quiz')
app.register_blueprint(progress_bp, url_prefix='/api/progress')
app.register_blueprint(subjects_bp, url_prefix='/api/subjects')
app.register_blueprint(bookmarks_bp, url_prefix='/api/bookmarks')

# Initialize database
init_db()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

@app.route('/chat')
def chat():
    return render_template('chat.html')

@app.route('/subjects')
def subjects():
    return render_template('subjects.html')

@app.route('/quiz')
def quiz():
    return render_template('quiz.html')

@app.route('/progress')
def progress():
    return render_template('progress.html')

@app.route('/bookmarks')
def bookmarks():
    return render_template('bookmarks.html')

@app.route('/roadmap')
def roadmap():
    return render_template('roadmap.html')

@app.route('/settings')
def settings():
    return render_template('settings.html')

@app.route('/health')
def health():
    return jsonify({'status': 'ok', 'timestamp': datetime.utcnow().isoformat()})

@app.teardown_appcontext
def shutdown_session(exception=None):
    db_session.remove()

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
