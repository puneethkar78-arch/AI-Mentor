"""
AI Chat API - Handles LLM interactions
"""

from flask import Blueprint, request, jsonify, session
from database import db_session
from models import User, Conversation, Message, UserProgress
from datetime import datetime
import uuid
import os
import json
import re

chat_bp = Blueprint('chat', __name__)

DEMO_RESPONSES = {
    'default': """Great question! Let me explain that clearly.

**Here's what you need to know:**

This is AI Mentor running in **Demo Mode**. To get real AI-powered responses, please configure your API key in the Settings page.

**What AI Mentor can do with a real API key:**
- Answer any AI/ML question with detailed, accurate explanations
- Generate code examples with syntax highlighting
- Create step-by-step tutorials
- Generate custom quizzes on any topic
- Provide personalized learning recommendations

**To configure the AI:**
1. Go to ⚙️ Settings → AI Configuration
2. Enter your Gemini or OpenAI API key
3. Start chatting with real AI power!

> 💡 **Tip:** You can get a free Gemini API key at [Google AI Studio](https://aistudio.google.com)""",

    'what is machine learning': """## What is Machine Learning? 🤖

Machine Learning (ML) is a **subset of Artificial Intelligence** that enables computers to learn from data and improve their performance without being explicitly programmed.

### Simple Analogy 🎯
Think of it like teaching a child:
- You show them **many examples** (cats and dogs)
- They **learn patterns** (cats have pointy ears, dogs have floppy ears)
- They can **make predictions** on new images they've never seen before

### Three Types of Machine Learning:

**1. Supervised Learning** 📚
- Learns from labeled training data
- Example: Email spam detection
- Algorithms: Linear Regression, Decision Trees, Neural Networks

**2. Unsupervised Learning** 🔍
- Finds hidden patterns in unlabeled data
- Example: Customer segmentation
- Algorithms: K-Means Clustering, PCA

**3. Reinforcement Learning** 🎮
- Learns by trial and error with rewards/penalties
- Example: Game-playing AI (AlphaGo)
- Used in robotics and autonomous systems

### Real-World Applications:
- 🏥 Medical diagnosis
- 🚗 Self-driving cars
- 📱 Recommendation systems (Netflix, Spotify)
- 💬 Language translation
- 🛡️ Fraud detection

### Code Example:
```python
from sklearn.linear_model import LinearRegression
import numpy as np

# Training data: house sizes and prices
sizes = np.array([[500], [750], [1000], [1500], [2000]])
prices = np.array([150000, 200000, 250000, 350000, 450000])

# Create and train the model
model = LinearRegression()
model.fit(sizes, prices)

# Predict price for 1200 sq ft house
prediction = model.predict([[1200]])
print(f"Predicted price: ${prediction[0]:,.0f}")
```

Want me to explain any specific type of ML in more detail? 😊""",

    'what is deep learning': """## What is Deep Learning? 🧠

Deep Learning is a **subset of Machine Learning** inspired by the human brain. It uses artificial **Neural Networks** with many layers to learn complex patterns.

### Why "Deep"?
The "deep" refers to the **many layers** in the neural network:
- Input Layer → receives raw data
- Hidden Layers → extract features (the "deep" part)  
- Output Layer → makes predictions

### How it Differs from Traditional ML:
| Feature | Traditional ML | Deep Learning |
|---------|---------------|---------------|
| Feature Engineering | Manual | Automatic |
| Data Required | Less | Much more |
| Interpretability | High | Low (black box) |
| Performance on Complex Tasks | Good | Excellent |

### Key Architectures:
- **CNN** (Convolutional Neural Network) → Image recognition
- **RNN/LSTM** → Time series, text
- **Transformers** → GPT, BERT (NLP)
- **GAN** → Image generation

```python
import tensorflow as tf

# Simple neural network
model = tf.keras.Sequential([
    tf.keras.layers.Dense(128, activation='relu', input_shape=(784,)),
    tf.keras.layers.Dropout(0.2),
    tf.keras.layers.Dense(64, activation='relu'),
    tf.keras.layers.Dense(10, activation='softmax')
])

model.compile(optimizer='adam', 
              loss='categorical_crossentropy',
              metrics=['accuracy'])

print(model.summary())
```

Deep Learning powers: image recognition, voice assistants, translation, and ChatGPT! 🚀""",

    'python': """## Python for AI/ML 🐍

Python is the **#1 language for AI and Machine Learning** because of its simplicity and powerful libraries.

### Essential Libraries:

**Data Manipulation:**
```python
import numpy as np      # Numerical computing
import pandas as pd     # Data manipulation

# NumPy arrays
arr = np.array([1, 2, 3, 4, 5])
print(arr.mean())       # 3.0
print(arr.std())        # 1.41

# Pandas DataFrame
df = pd.DataFrame({
    'name': ['Alice', 'Bob', 'Charlie'],
    'score': [85, 92, 78]
})
print(df.describe())
```

**Machine Learning:**
```python
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier

# Split data
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Scale features
scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)

# Train model
clf = RandomForestClassifier(n_estimators=100)
clf.fit(X_train, y_train)
```

**Visualization:**
```python
import matplotlib.pyplot as plt
import seaborn as sns

# Plot learning curve
plt.figure(figsize=(10, 6))
plt.plot(history.history['accuracy'], label='Training')
plt.plot(history.history['val_accuracy'], label='Validation')
plt.title('Model Accuracy')
plt.legend()
plt.show()
```

🎯 **Learning Path:** Python Basics → NumPy → Pandas → Matplotlib → Scikit-learn → TensorFlow/PyTorch""",
}


def get_or_create_user(session_data):
    """Get current user or return demo user."""
    user_id = session_data.get('user_id')
    if user_id:
        return db_session.query(User).filter_by(id=user_id).first()
    return db_session.query(User).filter_by(email='demo@aimentor.ai').first()


def call_ai_api(messages, api_key, api_provider, model, system_prompt):
    """Call the configured AI API."""
    if api_provider == 'gemini':
        return call_gemini(messages, api_key, model, system_prompt)
    elif api_provider == 'openai':
        return call_openai(messages, api_key, model, system_prompt)
    return None


def call_gemini(messages, api_key, model, system_prompt):
    """Call Google Gemini API."""
    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)

        model_name = model or 'gemini-1.5-flash'
        gm = genai.GenerativeModel(
            model_name=model_name,
            system_instruction=system_prompt
        )

        # Build conversation history
        history = []
        for msg in messages[:-1]:
            history.append({
                'role': msg['role'] if msg['role'] != 'assistant' else 'model',
                'parts': [msg['content']]
            })

        chat = gm.start_chat(history=history)
        response = chat.send_message(messages[-1]['content'])
        return response.text
    except Exception as e:
        return f"⚠️ Gemini API Error: {str(e)}\n\nPlease check your API key in Settings."


def call_openai(messages, api_key, model, system_prompt):
    """Call OpenAI API."""
    try:
        from openai import OpenAI
        client = OpenAI(api_key=api_key)

        full_messages = [{'role': 'system', 'content': system_prompt}] + messages
        response = client.chat.completions.create(
            model=model or 'gpt-3.5-turbo',
            messages=full_messages,
            temperature=0.7,
            max_tokens=2000
        )
        return response.choices[0].message.content
    except Exception as e:
        return f"⚠️ OpenAI API Error: {str(e)}\n\nPlease check your API key in Settings."


def get_demo_response(user_message):
    """Return a relevant demo response based on keywords."""
    msg_lower = user_message.lower()

    if any(k in msg_lower for k in ['machine learning', 'ml']):
        return DEMO_RESPONSES['what is machine learning']
    elif any(k in msg_lower for k in ['deep learning', 'neural network', 'cnn', 'lstm']):
        return DEMO_RESPONSES['what is deep learning']
    elif any(k in msg_lower for k in ['python', 'code', 'programming']):
        return DEMO_RESPONSES['python']
    else:
        return DEMO_RESPONSES['default']


AI_SYSTEM_PROMPT = """You are AI Mentor, an expert educational AI tutor specializing in:
- Artificial Intelligence (AI)
- Machine Learning (ML) 
- Deep Learning
- Python Programming
- Data Science
- Natural Language Processing (NLP)
- Computer Vision
- Generative AI
- Neural Networks
- Statistics and Mathematics for AI

Your teaching style:
1. Always use clear, beginner-friendly language first
2. Provide step-by-step explanations
3. Use real-world analogies and examples
4. Include code examples with detailed comments when relevant
5. Use markdown formatting with headers, bullet points, and code blocks
6. Always encourage the student and make learning fun
7. Break down complex concepts into smaller, digestible parts
8. Use emojis thoughtfully to make content engaging

When explaining code:
- Always use proper code blocks with language specification
- Comment every important line
- Show expected output

Always end with an encouraging note or a follow-up question to keep the student engaged."""


@chat_bp.route('/conversations', methods=['GET'])
def get_conversations():
    user = get_or_create_user(session)
    if not user:
        return jsonify({'error': 'Not authenticated'}), 401

    convos = db_session.query(Conversation).filter_by(user_id=user.id)\
        .order_by(Conversation.updated_at.desc()).limit(50).all()
    return jsonify({'conversations': [c.to_dict() for c in convos]})


@chat_bp.route('/conversations', methods=['POST'])
def create_conversation():
    user = get_or_create_user(session)
    if not user:
        return jsonify({'error': 'Not authenticated'}), 401

    data = request.get_json() or {}
    convo = Conversation(
        id=str(uuid.uuid4()),
        user_id=user.id,
        title=data.get('title', 'New Conversation'),
        subject=data.get('subject', 'general'),
        mode=data.get('mode', 'beginner'),
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    db_session.add(convo)
    db_session.commit()
    return jsonify({'conversation': convo.to_dict()}), 201


@chat_bp.route('/conversations/<convo_id>', methods=['GET'])
def get_conversation(convo_id):
    user = get_or_create_user(session)
    if not user:
        return jsonify({'error': 'Not authenticated'}), 401

    convo = db_session.query(Conversation).filter_by(id=convo_id, user_id=user.id).first()
    if not convo:
        return jsonify({'error': 'Conversation not found'}), 404

    return jsonify({'conversation': convo.to_dict(include_messages=True)})


@chat_bp.route('/conversations/<convo_id>', methods=['DELETE'])
def delete_conversation(convo_id):
    user = get_or_create_user(session)
    if not user:
        return jsonify({'error': 'Not authenticated'}), 401

    convo = db_session.query(Conversation).filter_by(id=convo_id, user_id=user.id).first()
    if not convo:
        return jsonify({'error': 'Conversation not found'}), 404

    db_session.delete(convo)
    db_session.commit()
    return jsonify({'message': 'Conversation deleted'})


@chat_bp.route('/send', methods=['POST'])
def send_message():
    user = get_or_create_user(session)
    if not user:
        return jsonify({'error': 'Not authenticated'}), 401

    data = request.get_json()
    user_message = data.get('message', '').strip()
    conversation_id = data.get('conversation_id')
    mode = data.get('mode', 'beginner')

    if not user_message:
        return jsonify({'error': 'Message cannot be empty'}), 400

    # Get or create conversation
    if conversation_id:
        convo = db_session.query(Conversation).filter_by(
            id=conversation_id, user_id=user.id
        ).first()
        if not convo:
            return jsonify({'error': 'Conversation not found'}), 404
    else:
        # Auto-generate title from first message
        title = user_message[:60] + ('...' if len(user_message) > 60 else '')
        convo = Conversation(
            id=str(uuid.uuid4()),
            user_id=user.id,
            title=title,
            subject=data.get('subject', 'general'),
            mode=mode,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        db_session.add(convo)
        db_session.flush()

    # Save user message
    user_msg = Message(
        id=str(uuid.uuid4()),
        conversation_id=convo.id,
        role='user',
        content=user_message,
        created_at=datetime.utcnow()
    )
    db_session.add(user_msg)

    # Build message history for API
    history_messages = db_session.query(Message).filter_by(
        conversation_id=convo.id
    ).order_by(Message.created_at).limit(20).all()

    api_messages = [{'role': m.role, 'content': m.content} for m in history_messages]
    api_messages.append({'role': 'user', 'content': user_message})

    # Build system prompt based on mode
    mode_instructions = {
        'beginner': 'Use simple language, avoid jargon, use lots of analogies.',
        'technical': 'Provide detailed technical explanations with mathematical notation where appropriate.',
        'exam': 'Focus on key concepts, provide definitions, and include practice questions.',
        'code': 'Focus on code examples, implementation details, and debugging tips.'
    }
    system_prompt = AI_SYSTEM_PROMPT + f"\n\nCurrent mode: {mode}. {mode_instructions.get(mode, '')}"

    # Try to use configured API
    api_key = os.environ.get('GEMINI_API_KEY') or os.environ.get('OPENAI_API_KEY')
    api_provider = 'gemini' if os.environ.get('GEMINI_API_KEY') else ('openai' if os.environ.get('OPENAI_API_KEY') else None)

    # Also check user-configured API key (stored in session for security)
    session_api_key = session.get('api_key')
    session_api_provider = session.get('api_provider', 'gemini')
    session_model = session.get('api_model', '')

    if session_api_key:
        api_key = session_api_key
        api_provider = session_api_provider

    if api_key and api_provider:
        ai_response = call_ai_api(api_messages, api_key, api_provider, session_model, system_prompt)
        is_demo = False
    else:
        ai_response = get_demo_response(user_message)
        is_demo = True

    # Save AI response
    ai_msg = Message(
        id=str(uuid.uuid4()),
        conversation_id=convo.id,
        role='assistant',
        content=ai_response,
        created_at=datetime.utcnow()
    )
    db_session.add(ai_msg)

    # Update conversation
    convo.updated_at = datetime.utcnow()

    # Update user XP
    user.total_xp = (user.total_xp or 0) + 5
    user.last_active = datetime.utcnow()

    db_session.commit()

    return jsonify({
        'message': ai_msg.to_dict(),
        'conversation_id': convo.id,
        'conversation_title': convo.title,
        'is_demo': is_demo,
        'user_xp': user.total_xp
    })


@chat_bp.route('/save-api-config', methods=['POST'])
def save_api_config():
    data = request.get_json()
    api_key = data.get('api_key', '').strip()
    api_provider = data.get('provider', 'gemini')
    model = data.get('model', '')

    if not api_key:
        session.pop('api_key', None)
        session.pop('api_provider', None)
        session.pop('api_model', None)
        return jsonify({'message': 'API configuration cleared'})

    session['api_key'] = api_key
    session['api_provider'] = api_provider
    session['api_model'] = model
    session.permanent = True

    return jsonify({
        'message': f'API key configured for {api_provider}',
        'provider': api_provider,
        'model': model
    })


@chat_bp.route('/api-status', methods=['GET'])
def api_status():
    has_env_key = bool(os.environ.get('GEMINI_API_KEY') or os.environ.get('OPENAI_API_KEY'))
    has_session_key = bool(session.get('api_key'))

    return jsonify({
        'configured': has_env_key or has_session_key,
        'provider': session.get('api_provider', 'gemini') if has_session_key else ('gemini' if os.environ.get('GEMINI_API_KEY') else 'openai'),
        'model': session.get('api_model', ''),
        'mode': 'ai' if (has_env_key or has_session_key) else 'demo'
    })
