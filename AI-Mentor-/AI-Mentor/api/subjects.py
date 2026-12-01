"""
Subjects API - Learning content
"""

from flask import Blueprint, request, jsonify
import json

subjects_bp = Blueprint('subjects', __name__)

SUBJECTS = [
    {
        'id': 'artificial-intelligence',
        'name': 'Artificial Intelligence',
        'icon': '🤖',
        'color': '#7c3aed',
        'description': 'Explore the foundations of AI, its history, types, and real-world applications.',
        'level': 'Beginner',
        'total_topics': 10,
        'topics': [
            {'id': 'ai-intro', 'title': 'Introduction to AI', 'duration': '15 min', 'completed': False},
            {'id': 'ai-history', 'title': 'History of AI', 'duration': '20 min', 'completed': False},
            {'id': 'ai-types', 'title': 'Types of AI (Narrow, General, Super)', 'duration': '25 min', 'completed': False},
            {'id': 'ai-applications', 'title': 'Real-World AI Applications', 'duration': '20 min', 'completed': False},
            {'id': 'ai-ethics', 'title': 'AI Ethics and Bias', 'duration': '30 min', 'completed': False},
            {'id': 'ai-search', 'title': 'Search Algorithms in AI', 'duration': '35 min', 'completed': False},
            {'id': 'ai-expert', 'title': 'Expert Systems', 'duration': '25 min', 'completed': False},
            {'id': 'ai-planning', 'title': 'AI Planning and Problem Solving', 'duration': '30 min', 'completed': False},
            {'id': 'ai-agi', 'title': 'AGI: Artificial General Intelligence', 'duration': '20 min', 'completed': False},
            {'id': 'ai-future', 'title': 'Future of AI', 'duration': '25 min', 'completed': False}
        ],
        'sample_questions': [
            'What is the difference between AI and ML?',
            'How does the Turing Test work?',
            'What are the ethical concerns with AI?',
            'Explain narrow AI with examples'
        ]
    },
    {
        'id': 'machine-learning',
        'name': 'Machine Learning',
        'icon': '🧠',
        'color': '#2563eb',
        'description': 'Master ML algorithms, model training, evaluation, and practical applications.',
        'level': 'Intermediate',
        'total_topics': 10,
        'topics': [
            {'id': 'ml-intro', 'title': 'What is Machine Learning?', 'duration': '20 min', 'completed': False},
            {'id': 'ml-supervised', 'title': 'Supervised Learning', 'duration': '35 min', 'completed': False},
            {'id': 'ml-unsupervised', 'title': 'Unsupervised Learning', 'duration': '30 min', 'completed': False},
            {'id': 'ml-reinforcement', 'title': 'Reinforcement Learning', 'duration': '35 min', 'completed': False},
            {'id': 'ml-regression', 'title': 'Regression Algorithms', 'duration': '40 min', 'completed': False},
            {'id': 'ml-classification', 'title': 'Classification Algorithms', 'duration': '40 min', 'completed': False},
            {'id': 'ml-evaluation', 'title': 'Model Evaluation Metrics', 'duration': '30 min', 'completed': False},
            {'id': 'ml-preprocessing', 'title': 'Data Preprocessing', 'duration': '35 min', 'completed': False},
            {'id': 'ml-ensemble', 'title': 'Ensemble Methods', 'duration': '40 min', 'completed': False},
            {'id': 'ml-pipeline', 'title': 'ML Pipelines in Production', 'duration': '45 min', 'completed': False}
        ],
        'sample_questions': [
            'What is the bias-variance tradeoff?',
            'How does gradient descent work?',
            'When should I use Random Forest vs XGBoost?',
            'Explain cross-validation techniques'
        ]
    },
    {
        'id': 'deep-learning',
        'name': 'Deep Learning',
        'icon': '🔮',
        'color': '#7c3aed',
        'description': 'Dive into neural networks, CNNs, RNNs, transformers, and cutting-edge architectures.',
        'level': 'Advanced',
        'total_topics': 10,
        'topics': [
            {'id': 'dl-intro', 'title': 'Introduction to Deep Learning', 'duration': '25 min', 'completed': False},
            {'id': 'dl-nn', 'title': 'Neural Network Architecture', 'duration': '40 min', 'completed': False},
            {'id': 'dl-backprop', 'title': 'Backpropagation', 'duration': '45 min', 'completed': False},
            {'id': 'dl-cnn', 'title': 'Convolutional Neural Networks', 'duration': '50 min', 'completed': False},
            {'id': 'dl-rnn', 'title': 'Recurrent Neural Networks', 'duration': '45 min', 'completed': False},
            {'id': 'dl-lstm', 'title': 'LSTM and GRU', 'duration': '40 min', 'completed': False},
            {'id': 'dl-transformers', 'title': 'Transformers and Attention', 'duration': '55 min', 'completed': False},
            {'id': 'dl-training', 'title': 'Training Techniques', 'duration': '40 min', 'completed': False},
            {'id': 'dl-regularization', 'title': 'Regularization in DL', 'duration': '35 min', 'completed': False},
            {'id': 'dl-frameworks', 'title': 'TensorFlow & PyTorch', 'duration': '60 min', 'completed': False}
        ],
        'sample_questions': [
            'How does backpropagation work?',
            'What is the vanishing gradient problem?',
            'Explain the attention mechanism',
            'CNN vs RNN: when to use which?'
        ]
    },
    {
        'id': 'python-programming',
        'name': 'Python Programming',
        'icon': '🐍',
        'color': '#059669',
        'description': 'Python for AI/ML – from basics to advanced libraries and production code.',
        'level': 'Beginner',
        'total_topics': 10,
        'topics': [
            {'id': 'py-basics', 'title': 'Python Basics', 'duration': '30 min', 'completed': False},
            {'id': 'py-oop', 'title': 'Object-Oriented Programming', 'duration': '45 min', 'completed': False},
            {'id': 'py-numpy', 'title': 'NumPy for Scientific Computing', 'duration': '40 min', 'completed': False},
            {'id': 'py-pandas', 'title': 'Pandas for Data Manipulation', 'duration': '45 min', 'completed': False},
            {'id': 'py-matplotlib', 'title': 'Visualization with Matplotlib', 'duration': '35 min', 'completed': False},
            {'id': 'py-sklearn', 'title': 'Scikit-learn for ML', 'duration': '50 min', 'completed': False},
            {'id': 'py-tf', 'title': 'TensorFlow Fundamentals', 'duration': '55 min', 'completed': False},
            {'id': 'py-pytorch', 'title': 'PyTorch Fundamentals', 'duration': '55 min', 'completed': False},
            {'id': 'py-advanced', 'title': 'Advanced Python for ML', 'duration': '60 min', 'completed': False},
            {'id': 'py-deployment', 'title': 'Model Deployment with Flask/FastAPI', 'duration': '50 min', 'completed': False}
        ],
        'sample_questions': [
            'How do I vectorize operations with NumPy?',
            'Explain Python list comprehensions',
            'How to handle missing data in Pandas?',
            'What is the difference between TF and PyTorch?'
        ]
    },
    {
        'id': 'data-science',
        'name': 'Data Science',
        'icon': '📊',
        'color': '#d97706',
        'description': 'End-to-end data science: collection, exploration, visualization, and insights.',
        'level': 'Intermediate',
        'total_topics': 10,
        'topics': [
            {'id': 'ds-intro', 'title': 'Introduction to Data Science', 'duration': '20 min', 'completed': False},
            {'id': 'ds-eda', 'title': 'Exploratory Data Analysis', 'duration': '45 min', 'completed': False},
            {'id': 'ds-cleaning', 'title': 'Data Cleaning and Wrangling', 'duration': '40 min', 'completed': False},
            {'id': 'ds-viz', 'title': 'Data Visualization', 'duration': '40 min', 'completed': False},
            {'id': 'ds-stats', 'title': 'Statistical Analysis', 'duration': '50 min', 'completed': False},
            {'id': 'ds-feature', 'title': 'Feature Selection & Engineering', 'duration': '45 min', 'completed': False},
            {'id': 'ds-sql', 'title': 'SQL for Data Science', 'duration': '55 min', 'completed': False},
            {'id': 'ds-bigdata', 'title': 'Big Data Tools', 'duration': '45 min', 'completed': False},
            {'id': 'ds-ab', 'title': 'A/B Testing', 'duration': '35 min', 'completed': False},
            {'id': 'ds-storytelling', 'title': 'Data Storytelling', 'duration': '30 min', 'completed': False}
        ],
        'sample_questions': [
            'What is the difference between correlation and causation?',
            'How to perform EDA on a new dataset?',
            'Explain the data science workflow',
            'How do I deal with outliers?'
        ]
    },
    {
        'id': 'nlp',
        'name': 'Natural Language Processing',
        'icon': '💬',
        'color': '#dc2626',
        'description': 'Text processing, language models, transformers, and conversational AI.',
        'level': 'Advanced',
        'total_topics': 10,
        'topics': [
            {'id': 'nlp-intro', 'title': 'Introduction to NLP', 'duration': '25 min', 'completed': False},
            {'id': 'nlp-tokenization', 'title': 'Tokenization and Text Preprocessing', 'duration': '35 min', 'completed': False},
            {'id': 'nlp-embeddings', 'title': 'Word Embeddings (Word2Vec, GloVe)', 'duration': '40 min', 'completed': False},
            {'id': 'nlp-sentiment', 'title': 'Sentiment Analysis', 'duration': '35 min', 'completed': False},
            {'id': 'nlp-classification', 'title': 'Text Classification', 'duration': '40 min', 'completed': False},
            {'id': 'nlp-ner', 'title': 'Named Entity Recognition', 'duration': '35 min', 'completed': False},
            {'id': 'nlp-transformers', 'title': 'Transformers and BERT', 'duration': '55 min', 'completed': False},
            {'id': 'nlp-gpt', 'title': 'GPT and Generative Models', 'duration': '50 min', 'completed': False},
            {'id': 'nlp-chatbots', 'title': 'Building Chatbots', 'duration': '60 min', 'completed': False},
            {'id': 'nlp-huggingface', 'title': 'Hugging Face Library', 'duration': '50 min', 'completed': False}
        ],
        'sample_questions': [
            'What is the difference between bag-of-words and TF-IDF?',
            'How does BERT understand context?',
            'Explain the transformer architecture',
            'What is fine-tuning a language model?'
        ]
    },
    {
        'id': 'computer-vision',
        'name': 'Computer Vision',
        'icon': '👁️',
        'color': '#0891b2',
        'description': 'Image processing, object detection, image generation, and visual AI.',
        'level': 'Advanced',
        'total_topics': 10,
        'topics': [
            {'id': 'cv-intro', 'title': 'Introduction to Computer Vision', 'duration': '25 min', 'completed': False},
            {'id': 'cv-image', 'title': 'Image Processing Basics', 'duration': '40 min', 'completed': False},
            {'id': 'cv-cnn', 'title': 'CNNs for Vision', 'duration': '50 min', 'completed': False},
            {'id': 'cv-detection', 'title': 'Object Detection (YOLO, R-CNN)', 'duration': '55 min', 'completed': False},
            {'id': 'cv-segmentation', 'title': 'Image Segmentation', 'duration': '50 min', 'completed': False},
            {'id': 'cv-classification', 'title': 'Image Classification', 'duration': '45 min', 'completed': False},
            {'id': 'cv-transfer', 'title': 'Transfer Learning for Vision', 'duration': '45 min', 'completed': False},
            {'id': 'cv-augmentation', 'title': 'Data Augmentation Techniques', 'duration': '35 min', 'completed': False},
            {'id': 'cv-opencv', 'title': 'OpenCV Fundamentals', 'duration': '50 min', 'completed': False},
            {'id': 'cv-applications', 'title': 'Real-World CV Applications', 'duration': '30 min', 'completed': False}
        ],
        'sample_questions': [
            'How does YOLO detect objects in real-time?',
            'What is the role of pooling layers in CNNs?',
            'Explain transfer learning with ResNet',
            'How does image segmentation differ from detection?'
        ]
    },
    {
        'id': 'generative-ai',
        'name': 'Generative AI',
        'icon': '✨',
        'color': '#7c3aed',
        'description': 'GANs, diffusion models, LLMs, and the future of AI creativity.',
        'level': 'Advanced',
        'total_topics': 10,
        'topics': [
            {'id': 'gen-intro', 'title': 'Introduction to Generative AI', 'duration': '25 min', 'completed': False},
            {'id': 'gen-llm', 'title': 'Large Language Models', 'duration': '50 min', 'completed': False},
            {'id': 'gen-gpt', 'title': 'GPT Architecture Deep Dive', 'duration': '55 min', 'completed': False},
            {'id': 'gen-prompt', 'title': 'Prompt Engineering', 'duration': '40 min', 'completed': False},
            {'id': 'gen-rag', 'title': 'RAG (Retrieval Augmented Generation)', 'duration': '50 min', 'completed': False},
            {'id': 'gen-fine', 'title': 'Fine-tuning LLMs', 'duration': '60 min', 'completed': False},
            {'id': 'gen-gan', 'title': 'Generative Adversarial Networks', 'duration': '50 min', 'completed': False},
            {'id': 'gen-diffusion', 'title': 'Diffusion Models', 'duration': '55 min', 'completed': False},
            {'id': 'gen-multimodal', 'title': 'Multimodal AI', 'duration': '45 min', 'completed': False},
            {'id': 'gen-agents', 'title': 'AI Agents and Agentic Systems', 'duration': '55 min', 'completed': False}
        ],
        'sample_questions': [
            'How does a GAN work?',
            'What is prompt engineering?',
            'Explain the difference between GPT-3 and GPT-4',
            'What is retrieval augmented generation?'
        ]
    },
    {
        'id': 'neural-networks',
        'name': 'Neural Networks',
        'icon': '🕸️',
        'color': '#be185d',
        'description': 'Architecture, training, optimization, and advanced neural network concepts.',
        'level': 'Intermediate',
        'total_topics': 10,
        'topics': [
            {'id': 'nn-perceptron', 'title': 'Perceptron and Single Neurons', 'duration': '30 min', 'completed': False},
            {'id': 'nn-mlp', 'title': 'Multi-Layer Perceptron', 'duration': '40 min', 'completed': False},
            {'id': 'nn-activation', 'title': 'Activation Functions', 'duration': '35 min', 'completed': False},
            {'id': 'nn-loss', 'title': 'Loss Functions', 'duration': '35 min', 'completed': False},
            {'id': 'nn-optimizer', 'title': 'Optimizers (Adam, SGD, RMSProp)', 'duration': '40 min', 'completed': False},
            {'id': 'nn-batch', 'title': 'Batch Normalization', 'duration': '35 min', 'completed': False},
            {'id': 'nn-dropout', 'title': 'Dropout and Regularization', 'duration': '30 min', 'completed': False},
            {'id': 'nn-initialization', 'title': 'Weight Initialization', 'duration': '25 min', 'completed': False},
            {'id': 'nn-hyperparams', 'title': 'Hyperparameter Tuning', 'duration': '45 min', 'completed': False},
            {'id': 'nn-architectures', 'title': 'Famous Architectures (ResNet, VGG)', 'duration': '50 min', 'completed': False}
        ],
        'sample_questions': [
            'What is the difference between sigmoid and ReLU?',
            'Why use Adam optimizer over SGD?',
            'What does dropout do during training?',
            'How do skip connections help in ResNet?'
        ]
    },
    {
        'id': 'statistics',
        'name': 'Statistics & Mathematics',
        'icon': '📐',
        'color': '#0891b2',
        'description': 'Essential math and statistics for understanding AI and ML algorithms.',
        'level': 'Beginner',
        'total_topics': 10,
        'topics': [
            {'id': 'stats-probability', 'title': 'Probability Fundamentals', 'duration': '35 min', 'completed': False},
            {'id': 'stats-distributions', 'title': 'Probability Distributions', 'duration': '40 min', 'completed': False},
            {'id': 'stats-bayes', 'title': 'Bayes\' Theorem', 'duration': '35 min', 'completed': False},
            {'id': 'stats-hypothesis', 'title': 'Hypothesis Testing', 'duration': '45 min', 'completed': False},
            {'id': 'stats-linear-algebra', 'title': 'Linear Algebra for ML', 'duration': '55 min', 'completed': False},
            {'id': 'stats-calculus', 'title': 'Calculus and Derivatives', 'duration': '50 min', 'completed': False},
            {'id': 'stats-regression', 'title': 'Statistical Regression', 'duration': '45 min', 'completed': False},
            {'id': 'stats-correlation', 'title': 'Correlation and Covariance', 'duration': '35 min', 'completed': False},
            {'id': 'stats-inference', 'title': 'Statistical Inference', 'duration': '45 min', 'completed': False},
            {'id': 'stats-information', 'title': 'Information Theory', 'duration': '40 min', 'completed': False}
        ],
        'sample_questions': [
            'What is Bayes\' theorem and how is it used in ML?',
            'Explain eigenvalues and eigenvectors',
            'What is the central limit theorem?',
            'How does gradient computation work using calculus?'
        ]
    }
]


@subjects_bp.route('/', methods=['GET'])
def get_subjects():
    return jsonify({'subjects': SUBJECTS})


@subjects_bp.route('/<subject_id>', methods=['GET'])
def get_subject(subject_id):
    subject = next((s for s in SUBJECTS if s['id'] == subject_id), None)
    if not subject:
        return jsonify({'error': 'Subject not found'}), 404
    return jsonify({'subject': subject})
