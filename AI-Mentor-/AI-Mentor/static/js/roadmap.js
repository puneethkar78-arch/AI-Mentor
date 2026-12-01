/**
 * Roadmap Page JavaScript
 */

const ROADMAP_DATA = {
    beginner: [
        {
            phase: 'Phase 1: Mathematics & Logic Foundations',
            desc: 'Build strong fundamentals in linear algebra, probability, and analytical thinking.',
            items: [
                { name: 'Linear Algebra (Vectors, Matrices, Dot Products)', duration: '2 weeks', icon: 'fa-square-root-variable', subject: 'statistics' },
                { name: 'Probability & Distributions (Normal, Binomial)', duration: '2 weeks', icon: 'fa-chart-pie', subject: 'statistics' },
                { name: 'Calculus Fundamentals (Derivatives & Gradients)', duration: '1 week', icon: 'fa-wave-square', subject: 'statistics' }
            ]
        },
        {
            phase: 'Phase 2: Python Programming Core',
            desc: 'Master Python syntax, standard libraries, data structures, and OOP principles.',
            items: [
                { name: 'Python Basics, Data Types & Control Flow', duration: '1 week', icon: 'fa-code', subject: 'python-programming' },
                { name: 'Object-Oriented Programming (Classes & Inheritance)', duration: '1 week', icon: 'fa-cubes', subject: 'python-programming' },
                { name: 'Virtual Environments & Package Management (pip/venv)', duration: '3 days', icon: 'fa-box', subject: 'python-programming' }
            ]
        },
        {
            phase: 'Phase 3: Scientific Computing & Data Analysis',
            desc: 'Learn to manipulate, clean, and visualize structured data with Python.',
            items: [
                { name: 'NumPy for Fast Array & Matrix Operations', duration: '1 week', icon: 'fa-calculator', subject: 'python-programming' },
                { name: 'Pandas for DataFrames, Cleaning & Wrangling', duration: '2 weeks', icon: 'fa-table', subject: 'data-science' },
                { name: 'Matplotlib & Seaborn for Exploratory Visualizations', duration: '1 week', icon: 'fa-chart-line', subject: 'data-science' }
            ]
        }
    ],
    intermediate: [
        {
            phase: 'Phase 1: Classical Machine Learning',
            desc: 'Understand supervised and unsupervised algorithms, theory, and Scikit-Learn.',
            items: [
                { name: 'Linear & Logistic Regression, Regularization (L1/L2)', duration: '2 weeks', icon: 'fa-chart-line', subject: 'machine-learning' },
                { name: 'Decision Trees, Random Forests, & Gradient Boosting (XGBoost)', duration: '2 weeks', icon: 'fa-tree', subject: 'machine-learning' },
                { name: 'Clustering (K-Means, DBSCAN) & Dimensionality Reduction (PCA)', duration: '1.5 weeks', icon: 'fa-diagram-project', subject: 'machine-learning' },
                { name: 'Model Evaluation (Precision, Recall, ROC-AUC, Cross-Validation)', duration: '1 week', icon: 'fa-vial-circle-check', subject: 'machine-learning' }
            ]
        },
        {
            phase: 'Phase 2: Deep Learning Essentials',
            desc: 'Transition from classical ML to artificial neural networks and backpropagation.',
            items: [
                { name: 'Perceptrons, Multilayer Perceptrons & Activation Functions', duration: '1.5 weeks', icon: 'fa-network-wired', subject: 'neural-networks' },
                { name: 'Backpropagation, Loss Functions & Optimizers (Adam, SGD)', duration: '2 weeks', icon: 'fa-arrows-spin', subject: 'neural-networks' },
                { name: 'Framework Hands-on: PyTorch or TensorFlow', duration: '2 weeks', icon: 'fa-microchip', subject: 'deep-learning' }
            ]
        }
    ],
    advanced: [
        {
            phase: 'Phase 1: Computer Vision & Convolutional Networks',
            desc: 'Process visual data using CNNs, transfer learning, and real-time detection models.',
            items: [
                { name: 'CNN Architectures (ResNet, EfficientNet, VGG)', duration: '2 weeks', icon: 'fa-eye', subject: 'computer-vision' },
                { name: 'Object Detection & Segmentation (YOLO, Faster R-CNN)', duration: '2.5 weeks', icon: 'fa-crosshairs', subject: 'computer-vision' },
                { name: 'Image Preprocessing & Augmentation Pipelines', duration: '1 week', icon: 'fa-images', subject: 'computer-vision' }
            ]
        },
        {
            phase: 'Phase 2: Natural Language Processing & Transformers',
            desc: 'Text processing, word embeddings, sequence modeling, and transformer models.',
            items: [
                { name: 'Word Embeddings (Word2Vec, GloVe) & Tokenization', duration: '1.5 weeks', icon: 'fa-font', subject: 'nlp' },
                { name: 'Attention Mechanisms & Transformer Architecture', duration: '2 weeks', icon: 'fa-bolt', subject: 'nlp' },
                { name: 'Pre-trained Models (BERT, RoBERTa, T5) via Hugging Face', duration: '2 weeks', icon: 'fa-robot', subject: 'nlp' }
            ]
        }
    ],
    specialist: [
        {
            phase: 'Phase 1: Generative AI & Large Language Models',
            desc: 'State-of-the-art LLMs, fine-tuning, RAG, and AI agents.',
            items: [
                { name: 'Large Language Model Architecture & Prompt Engineering', duration: '2 weeks', icon: 'fa-wand-magic-sparkles', subject: 'generative-ai' },
                { name: 'Retrieval Augmented Generation (RAG) with Vector Databases', duration: '2.5 weeks', icon: 'fa-database', subject: 'generative-ai' },
                { name: 'PEFT, LoRA & QLoRA Fine-Tuning Techniques', duration: '2 weeks', icon: 'fa-sliders', subject: 'generative-ai' },
                { name: 'Autonomous AI Agents & Tool Calling Workflows', duration: '2 weeks', icon: 'fa-brain', subject: 'generative-ai' }
            ]
        },
        {
            phase: 'Phase 2: MLOps & Production Engineering',
            desc: 'Deploy, monitor, scale, and maintain ML systems in production clouds.',
            items: [
                { name: 'FastAPI / Flask Model Serving & Docker Containerization', duration: '2 weeks', icon: 'fa-server', subject: 'python-programming' },
                { name: 'CI/CD Pipelines, Model Registries & Experiment Tracking (MLflow)', duration: '2 weeks', icon: 'fa-code-branch', subject: 'machine-learning' },
                { name: 'Monitoring Model Drift & Data Quality in Production', duration: '1.5 weeks', icon: 'fa-chart-area', subject: 'machine-learning' }
            ]
        }
    ]
};

document.addEventListener('DOMContentLoaded', () => {
    showRoadmap('beginner');
});

function showRoadmap(level, btn) {
    if (btn) {
        document.querySelectorAll('.roadmap-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }

    const container = document.getElementById('roadmapContainer');
    if (!container) return;

    const phases = ROADMAP_DATA[level] || [];
    container.innerHTML = phases.map((phase, idx) => `
        <div class="roadmap-phase">
            <div class="roadmap-phase-header" onclick="togglePhase(this)">
                <div class="phase-num">${idx + 1}</div>
                <div>
                    <div class="phase-title">${phase.phase}</div>
                    <div class="phase-desc">${phase.desc}</div>
                </div>
                <div class="phase-toggle"><i class="fas fa-chevron-down"></i></div>
            </div>
            <div class="roadmap-phase-body">
                <div class="roadmap-items">
                    ${phase.items.map(item => `
                        <div class="roadmap-item" onclick="startRoadmapItem('${item.name}', '${item.subject}')">
                            <i class="fas ${item.icon}"></i>
                            <div style="flex:1">
                                <div class="roadmap-item-name">${item.name}</div>
                                <div class="roadmap-item-time"><i class="fas fa-clock" style="margin-right:4px;"></i> Estimated: ${item.duration}</div>
                            </div>
                            <span class="btn-sm btn-outline" style="font-size:0.75rem;">Study <i class="fas fa-arrow-right"></i></span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `).join('');
}

function togglePhase(header) {
    const body = header.nextElementSibling;
    const icon = header.querySelector('.phase-toggle i');
    if (!body) return;

    if (body.style.display === 'none') {
        body.style.display = 'block';
        if (icon) icon.className = 'fas fa-chevron-down';
    } else {
        body.style.display = 'none';
        if (icon) icon.className = 'fas fa-chevron-right';
    }
}

function startRoadmapItem(name, subject) {
    const question = `Teach me about ${name}. Explain the core concepts, provide practical Python code examples, and test my understanding.`;
    window.location.href = `/chat?q=${encodeURIComponent(question)}&subject=${subject || 'general'}`;
}
