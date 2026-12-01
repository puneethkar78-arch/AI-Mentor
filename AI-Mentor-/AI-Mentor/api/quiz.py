"""
Quiz API
"""

from flask import Blueprint, request, jsonify, session
from database import db_session
from models import User, QuizSession, QuizAnswer, UserProgress
from datetime import datetime
import uuid
import json
import os

quiz_bp = Blueprint('quiz', __name__)

# Comprehensive quiz bank
QUIZ_BANK = {
    'machine-learning': [
        {
            'question': 'What is the primary goal of supervised learning?',
            'options': {
                'A': 'Find hidden patterns in unlabeled data',
                'B': 'Learn from labeled training data to make predictions',
                'C': 'Maximize rewards through trial and error',
                'D': 'Compress data into lower dimensions'
            },
            'answer': 'B',
            'explanation': 'Supervised learning uses labeled training data (input-output pairs) to learn a mapping function that can predict outputs for new inputs.'
        },
        {
            'question': 'Which algorithm is commonly used for classification tasks?',
            'options': {
                'A': 'K-Means Clustering',
                'B': 'Linear Regression',
                'C': 'Random Forest',
                'D': 'Principal Component Analysis'
            },
            'answer': 'C',
            'explanation': 'Random Forest is an ensemble classification algorithm that builds multiple decision trees and combines their predictions for more accurate results.'
        },
        {
            'question': 'What does overfitting mean in machine learning?',
            'options': {
                'A': 'The model performs well on training data but poorly on new data',
                'B': 'The model has too few parameters',
                'C': 'The model trains too quickly',
                'D': 'The model performs equally on all datasets'
            },
            'answer': 'A',
            'explanation': 'Overfitting occurs when a model learns the training data too well, including noise, making it perform poorly on unseen data.'
        },
        {
            'question': 'What is cross-validation used for?',
            'options': {
                'A': 'To increase training speed',
                'B': 'To evaluate model performance on unseen data',
                'C': 'To reduce the number of features',
                'D': 'To clean the dataset'
            },
            'answer': 'B',
            'explanation': 'Cross-validation splits data into multiple folds to assess how well a model generalizes to independent datasets, helping detect overfitting.'
        },
        {
            'question': 'Which metric is best for imbalanced classification problems?',
            'options': {
                'A': 'Accuracy',
                'B': 'Mean Squared Error',
                'C': 'F1-Score',
                'D': 'R-Squared'
            },
            'answer': 'C',
            'explanation': 'F1-Score balances precision and recall, making it ideal for imbalanced datasets where accuracy can be misleadingly high.'
        },
        {
            'question': 'What is the purpose of regularization in ML?',
            'options': {
                'A': 'Speed up training',
                'B': 'Prevent overfitting by adding a penalty term',
                'C': 'Increase model complexity',
                'D': 'Normalize input features'
            },
            'answer': 'B',
            'explanation': 'Regularization (L1/L2) adds a penalty to the loss function for large weights, discouraging overly complex models and preventing overfitting.'
        },
        {
            'question': 'What does K in K-Nearest Neighbors represent?',
            'options': {
                'A': 'Number of features',
                'B': 'Number of clusters',
                'C': 'Number of neighbors to consider',
                'D': 'Learning rate'
            },
            'answer': 'C',
            'explanation': 'K in KNN represents the number of nearest training examples to consider when classifying a new data point.'
        },
        {
            'question': 'Which of the following is an unsupervised learning algorithm?',
            'options': {
                'A': 'Support Vector Machine',
                'B': 'Linear Regression',
                'C': 'K-Means Clustering',
                'D': 'Naive Bayes'
            },
            'answer': 'C',
            'explanation': 'K-Means Clustering is an unsupervised algorithm that groups data points into K clusters based on similarity, without using labeled data.'
        },
        {
            'question': 'What is feature engineering?',
            'options': {
                'A': 'Building hardware for ML',
                'B': 'Creating/transforming features to improve model performance',
                'C': 'Removing all features from a dataset',
                'D': 'Visualizing model outputs'
            },
            'answer': 'B',
            'explanation': 'Feature engineering involves creating new features or transforming existing ones to improve model accuracy and training efficiency.'
        },
        {
            'question': 'What is gradient descent?',
            'options': {
                'A': 'A visualization technique',
                'B': 'An optimization algorithm to minimize the loss function',
                'C': 'A data preprocessing step',
                'D': 'A type of neural network'
            },
            'answer': 'B',
            'explanation': 'Gradient descent iteratively adjusts model parameters in the direction of steepest descent (negative gradient) to minimize the loss function.'
        }
    ],
    'deep-learning': [
        {
            'question': 'What is a neural network?',
            'options': {
                'A': 'A biological brain',
                'B': 'A network of interconnected artificial neurons that learns from data',
                'C': 'A type of database',
                'D': 'A programming language'
            },
            'answer': 'B',
            'explanation': 'An artificial neural network consists of layers of interconnected nodes (neurons) that process information and learn patterns from data, inspired by the human brain.'
        },
        {
            'question': 'What activation function outputs values between 0 and 1?',
            'options': {
                'A': 'ReLU',
                'B': 'Tanh',
                'C': 'Sigmoid',
                'D': 'Leaky ReLU'
            },
            'answer': 'C',
            'explanation': 'The Sigmoid function maps any input to a value between 0 and 1, making it ideal for binary classification output layers.'
        },
        {
            'question': 'What is backpropagation?',
            'options': {
                'A': 'Forward pass through the network',
                'B': 'Algorithm to compute gradients and update weights',
                'C': 'A type of data augmentation',
                'D': 'A regularization technique'
            },
            'answer': 'B',
            'explanation': 'Backpropagation computes the gradient of the loss with respect to each weight by applying the chain rule, enabling the network to update weights during training.'
        },
        {
            'question': 'What is the vanishing gradient problem?',
            'options': {
                'A': 'Gradients become very large during training',
                'B': 'Gradients become extremely small, preventing early layers from learning',
                'C': 'The model forgets previous training data',
                'D': 'Loss function value never decreases'
            },
            'answer': 'B',
            'explanation': 'In deep networks, gradients can become exponentially small as they propagate backward, making it difficult for early layers to learn.'
        },
        {
            'question': 'Which architecture is best suited for image recognition?',
            'options': {
                'A': 'RNN',
                'B': 'CNN (Convolutional Neural Network)',
                'C': 'LSTM',
                'D': 'Autoencoder'
            },
            'answer': 'B',
            'explanation': 'CNNs use convolutional layers that excel at detecting spatial features in images, making them the go-to architecture for computer vision tasks.'
        }
    ],
    'python-programming': [
        {
            'question': 'What does the `len()` function return for a list?',
            'options': {
                'A': 'The largest element',
                'B': 'The number of elements',
                'C': 'The sum of elements',
                'D': 'The last element'
            },
            'answer': 'B',
            'explanation': 'len() returns the number of items in a sequence (list, tuple, string, etc.).'
        },
        {
            'question': 'Which Python library is used for numerical computing?',
            'options': {
                'A': 'Pandas',
                'B': 'Matplotlib',
                'C': 'NumPy',
                'D': 'Seaborn'
            },
            'answer': 'C',
            'explanation': 'NumPy (Numerical Python) provides support for large multi-dimensional arrays and matrices, with mathematical functions to operate on them.'
        },
        {
            'question': 'What is a Python list comprehension?',
            'options': {
                'A': 'A way to understand lists',
                'B': 'A concise way to create lists',
                'C': 'A method to sort lists',
                'D': 'A function that deletes lists'
            },
            'answer': 'B',
            'explanation': 'List comprehensions provide a concise, readable way to create lists: [x**2 for x in range(10)]'
        },
        {
            'question': 'What does `df.head()` do in Pandas?',
            'options': {
                'A': 'Returns the first 5 rows of a DataFrame',
                'B': 'Returns the column headers',
                'C': 'Sorts the DataFrame',
                'D': 'Removes missing values'
            },
            'answer': 'A',
            'explanation': 'df.head(n) returns the first n rows (default 5) of a DataFrame, useful for quickly inspecting data.'
        },
        {
            'question': 'What is a Python decorator?',
            'options': {
                'A': 'A way to format text output',
                'B': 'A function that modifies another function',
                'C': 'A type of loop',
                'D': 'A database connection method'
            },
            'answer': 'B',
            'explanation': 'Decorators are functions that wrap another function, modifying its behavior without changing its source code, using the @syntax.'
        }
    ],
    'artificial-intelligence': [
        {
            'question': 'Who is considered the father of Artificial Intelligence?',
            'options': {
                'A': 'Albert Einstein',
                'B': 'John McCarthy',
                'C': 'Alan Turing',
                'D': 'Geoffrey Hinton'
            },
            'answer': 'B',
            'explanation': 'John McCarthy coined the term "Artificial Intelligence" and organized the 1956 Dartmouth Conference, considered the founding event of AI.'
        },
        {
            'question': 'What is the Turing Test?',
            'options': {
                'A': 'A programming benchmark',
                'B': 'A test to determine if a machine can exhibit intelligent behavior indistinguishable from a human',
                'C': 'A mathematical theorem',
                'D': 'A type of neural network'
            },
            'answer': 'B',
            'explanation': 'Proposed by Alan Turing in 1950, the Turing Test evaluates a machine\'s ability to exhibit intelligent behavior equivalent to human intelligence.'
        },
        {
            'question': 'What is Narrow AI?',
            'options': {
                'A': 'AI with low accuracy',
                'B': 'AI designed for a specific task',
                'C': 'AI that runs on small computers',
                'D': 'AI with limited data'
            },
            'answer': 'B',
            'explanation': 'Narrow AI (Weak AI) is designed to perform a specific task (like playing chess or recognizing faces) unlike General AI which can do any cognitive task.'
        }
    ],
    'data-science': [
        {
            'question': 'What is the first step in the data science pipeline?',
            'options': {
                'A': 'Model training',
                'B': 'Data collection and understanding',
                'C': 'Model deployment',
                'D': 'Feature engineering'
            },
            'answer': 'B',
            'explanation': 'Data collection and understanding (EDA - Exploratory Data Analysis) is the foundation of any data science project before preprocessing or modeling.'
        },
        {
            'question': 'What does EDA stand for?',
            'options': {
                'A': 'Extensive Data Architecture',
                'B': 'Exploratory Data Analysis',
                'C': 'Efficient Data Algorithms',
                'D': 'Encoded Data Arrays'
            },
            'answer': 'B',
            'explanation': 'Exploratory Data Analysis (EDA) is the process of investigating datasets to discover patterns, spot anomalies, and check assumptions using statistical summaries and visualizations.'
        }
    ],
    'statistics': [
        {
            'question': 'What does standard deviation measure?',
            'options': {
                'A': 'The average value',
                'B': 'The spread or dispersion of data around the mean',
                'C': 'The maximum value',
                'D': 'The correlation between variables'
            },
            'answer': 'B',
            'explanation': 'Standard deviation measures how spread out values are from the mean. Low SD = values clustered near mean; High SD = values spread widely.'
        },
        {
            'question': 'What is a p-value in hypothesis testing?',
            'options': {
                'A': 'The probability of the alternative hypothesis being true',
                'B': 'The probability of observing results as extreme as obtained, assuming H0 is true',
                'C': 'The confidence level',
                'D': 'The effect size'
            },
            'answer': 'B',
            'explanation': 'The p-value is the probability of obtaining results at least as extreme as the observed results, assuming the null hypothesis is true. p < 0.05 typically leads to rejecting H0.'
        }
    ],
    'nlp': [
        {
            'question': 'What is tokenization in NLP?',
            'options': {
                'A': 'Converting text to numbers',
                'B': 'Breaking text into individual words or sub-words',
                'C': 'Encrypting text data',
                'D': 'Translating text'
            },
            'answer': 'B',
            'explanation': 'Tokenization splits text into smaller units (tokens) like words, subwords, or characters, making text processable by ML models.'
        },
        {
            'question': 'What does BERT stand for?',
            'options': {
                'A': 'Basic Encoder Representation Transformer',
                'B': 'Bidirectional Encoder Representations from Transformers',
                'C': 'Binary Encoded Recurrent Transformer',
                'D': 'Batch Enhanced Recurrent Training'
            },
            'answer': 'B',
            'explanation': 'BERT (Bidirectional Encoder Representations from Transformers) is Google\'s pre-trained NLP model that understands context from both directions in text.'
        }
    ]
}

# Map subject IDs to quiz bank keys
SUBJECT_MAP = {
    'machine-learning': 'machine-learning',
    'deep-learning': 'deep-learning',
    'python-programming': 'python-programming',
    'artificial-intelligence': 'artificial-intelligence',
    'data-science': 'data-science',
    'statistics': 'statistics',
    'nlp': 'nlp',
    'neural-networks': 'deep-learning',
    'computer-vision': 'deep-learning',
    'generative-ai': 'deep-learning',
}


def get_or_create_user():
    user_id = session.get('user_id')
    if user_id:
        return db_session.query(User).filter_by(id=user_id).first()
    return db_session.query(User).filter_by(email='demo@aimentor.ai').first()


@quiz_bp.route('/generate', methods=['POST'])
def generate_quiz():
    data = request.get_json()
    subject_id = data.get('subject_id', 'machine-learning')
    num_questions = min(int(data.get('num_questions', 10)), 20)
    difficulty = data.get('difficulty', 'medium')

    bank_key = SUBJECT_MAP.get(subject_id, 'machine-learning')
    questions = QUIZ_BANK.get(bank_key, QUIZ_BANK['machine-learning'])

    import random
    random.shuffle(questions)
    selected = questions[:num_questions]

    user = get_or_create_user()
    if user:
        quiz_session = QuizSession(
            id=str(uuid.uuid4()),
            user_id=user.id,
            subject_id=subject_id,
            difficulty=difficulty,
            total_questions=len(selected),
            questions_data=json.dumps(selected),
            created_at=datetime.utcnow()
        )
        db_session.add(quiz_session)
        db_session.commit()
        quiz_id = quiz_session.id
    else:
        quiz_id = str(uuid.uuid4())

    # Return questions without answers
    quiz_questions = []
    for i, q in enumerate(selected):
        quiz_questions.append({
            'index': i,
            'question': q['question'],
            'options': q['options']
        })

    return jsonify({
        'quiz_id': quiz_id,
        'questions': quiz_questions,
        'total': len(quiz_questions),
        'subject_id': subject_id
    })


@quiz_bp.route('/submit', methods=['POST'])
def submit_quiz():
    data = request.get_json()
    quiz_id = data.get('quiz_id')
    answers = data.get('answers', {})

    user = get_or_create_user()

    quiz_session = None
    if quiz_id:
        quiz_session = db_session.query(QuizSession).filter_by(id=quiz_id).first()

    if not quiz_session:
        return jsonify({'error': 'Quiz session not found'}), 404

    questions = json.loads(quiz_session.questions_data)
    results = []
    correct_count = 0

    for i, q in enumerate(questions):
        user_answer = answers.get(str(i))
        is_correct = user_answer == q['answer']
        if is_correct:
            correct_count += 1

        results.append({
            'index': i,
            'question': q['question'],
            'options': q['options'],
            'selected_answer': user_answer,
            'correct_answer': q['answer'],
            'is_correct': is_correct,
            'explanation': q.get('explanation', '')
        })

    score = (correct_count / len(questions)) * 100 if questions else 0
    quiz_session.score = score
    quiz_session.completed = True
    quiz_session.completed_at = datetime.utcnow()

    # Update user progress
    if user:
        progress = db_session.query(UserProgress).filter_by(
            user_id=user.id, subject_id=quiz_session.subject_id
        ).first()

        if not progress:
            progress = UserProgress(
                id=str(uuid.uuid4()),
                user_id=user.id,
                subject_id=quiz_session.subject_id,
                progress=0,
                topics_completed=0,
                total_topics=10
            )
            db_session.add(progress)

        # Update quiz average
        progress.quiz_avg_score = (progress.quiz_avg_score + score) / 2
        progress.last_studied = datetime.utcnow()

        # Award XP
        xp_earned = int(score / 10) * 5
        user.total_xp = (user.total_xp or 0) + xp_earned

    db_session.commit()

    return jsonify({
        'score': score,
        'correct': correct_count,
        'total': len(questions),
        'results': results,
        'xp_earned': int(score / 10) * 5
    })


@quiz_bp.route('/history', methods=['GET'])
def quiz_history():
    user = get_or_create_user()
    if not user:
        return jsonify({'history': []})

    sessions = db_session.query(QuizSession).filter_by(
        user_id=user.id, completed=True
    ).order_by(QuizSession.created_at.desc()).limit(20).all()

    return jsonify({'history': [s.to_dict() for s in sessions]})
