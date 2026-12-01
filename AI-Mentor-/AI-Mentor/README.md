# AI Mentor – Intelligent AI/ML Educational Chatbot 🤖🎓

AI Mentor is a full-stack, production-quality educational web application designed to help students master Artificial Intelligence, Machine Learning, Deep Learning, Data Science, Python programming, and related disciplines. Acting like a personal 24/7 AI tutor, it combines natural language conversations, curriculum-based learning modules, interactive assessments, step-by-step code demonstrations, and progress tracking.

---

## ✨ Key Features

### 1. 🎨 Modern & Responsive Design
- **Gradient UI**: Tailored purple, blue, cyan, and soft pink color palette.
- **Dark & Light Modes**: Seamless theme toggling with persistent preferences.
- **Responsive Layout**: Optimized for desktop, tablet, and mobile with intuitive drawer navigation and collapsible sidebars.
- **Micro-Animations & Visuals**: Fluid transitions, glowing states, typing animations, and KaTeX / Markdown / Syntax-highlighted code rendering.

### 2. 🤖 Conversational AI Chatbot
- **Real-Time Interactive Chat**: Ask technical or beginner-level questions across AI/ML domains.
- **Multiple Learning Modes**:
  - 🌱 **Beginner**: Simple language, intuitive real-world analogies, and zero unnecessary jargon.
  - ⚙️ **Technical**: Deep mathematical explanations, equations, and rigorous architecture overviews.
  - 🎓 **Exam Prep**: Key revision points, definitions, formulas, and flash-quizzes.
  - 💻 **Code Explanation**: Annotated Python code examples, scikit-learn/PyTorch patterns, and debugging tips.
- **LLM Integration**:
  - Secure backend proxy supporting **Google Gemini API** (`gemini-1.5-flash`, `gemini-1.5-pro`, `gemini-2.0`) and **OpenAI API** (`gpt-4o`, `gpt-3.5-turbo`).
  - Safe in-session API key configuration or system-level environment variables.
  - Graceful, fully functional **Demo Mode** fallback when no external API credentials are provided.
- **Rich Message Tools**: One-click code copying, message regeneration, response bookmarking, chat export, and conversation search.

### 3. 📚 10 Dedicated Subject Modules
Comprehensive curriculums with detailed topics, guided questions, and direct AI exploration for:
1. **Artificial Intelligence**: Foundations, Turing tests, search algorithms, AGI, and ethics.
2. **Machine Learning**: Supervised, unsupervised, reinforcement learning, ensemble algorithms, metrics.
3. **Deep Learning**: Perceptrons, backpropagation, CNNs, RNNs/LSTMs, and Transformers.
4. **Python Programming**: Python core, NumPy, Pandas, Matplotlib, Scikit-learn, and deployment.
5. **Data Science**: Exploratory Data Analysis (EDA), cleaning, feature engineering, and statistical modeling.
6. **Natural Language Processing (NLP)**: Tokenization, Word2Vec, BERT, GPT, and Hugging Face.
7. **Computer Vision**: OpenCV, Convolutional Neural Networks, YOLO object detection, and transfer learning.
8. **Generative AI**: GANs, diffusion models, prompt engineering, RAG, and agentic workflows.
9. **Neural Networks**: Activations, optimizers (Adam, SGD), loss functions, and regularization.
10. **Statistics & Mathematics**: Linear algebra, multivariate calculus, probability distributions, and hypothesis testing.

### 4. 🎯 Quiz & Assessment Generator
- Generate custom multiple-choice quizzes (5 to 20 questions) by subject and difficulty.
- Real-time score calculation, answer explanations, time tracking, and XP awards.
- Historical quiz performance logging to identify improvement trends.

### 5. 📈 Analytics & Progress Tracking
- Subject-by-subject percentage completion bars.
- 7-day weekly activity bar charts.
- Identification of user **strengths** and **focus areas**.
- Personalized recommendations tailored to lower-progress subjects.

### 6. 🗺️ Interactive Learning Roadmap
- Phased learning paths from **Beginner** to **Specialist** (MLOps, Agentic AI, RAG).
- One-click "Study" triggers that automatically prime the AI Mentor on specific topics.

---

## 🛠️ Tech Stack & Architecture

- **Backend**: Python 3.10+, Flask, Flask-CORS
- **Database**: SQLite with SQLAlchemy ORM (compatible with PostgreSQL/Supabase via `DATABASE_URL`)
- **Frontend**: Clean Vanilla JavaScript (ES6+), HTML5, Modern CSS3 with CSS variables & flexbox/grid
- **Libraries**:
  - [Marked.js](https://marked.js.org/) for Markdown parsing
  - [Highlight.js](https://highlightjs.org/) for Python/C++ code syntax highlighting
  - [FontAwesome 6](https://fontawesome.com/) for icons

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Python 3.9 or higher installed
- Git installed

### 2. Clone Repository
```bash
git clone https://github.com/sanjeevkumar2006/AI-Mentor.git
cd AI-Mentor
```

### 3. Create and Activate Virtual Environment
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

### 4. Install Dependencies
```bash
pip install -r requirements.txt
```

### 5. Set Environment Variables (Optional)
Create a `.env` file in the root directory:
```env
SECRET_KEY=your-secure-flask-secret-key
GEMINI_API_KEY=your-gemini-api-key       # Optional: Or enter in Settings UI
OPENAI_API_KEY=your-openai-api-key       # Optional: Or enter in Settings UI
DATABASE_URL=sqlite:///ai_mentor.db
```

> **Note**: If you don't provide an API key, AI Mentor will automatically start in **Demo Mode** with pre-configured educational explanations and sample responses. You can also configure your API key dynamically in the application under **Settings -> AI Configuration**.

### 6. Run the Application
```bash
python app.py
```
Open your browser and navigate to:
```
http://localhost:5000
```

---

## 🔑 Demo Account
A default demo account is automatically seeded for local evaluation:
- **Email**: `demo@aimentor.ai` (or simply enter `demo`)
- **Password**: `demo123`
- Or click the **"Continue as Demo Student"** button on the login screen.

---

## 📂 Project Structure

```
AI-Mentor/
├── api/                     # REST API modular blueprints
│   ├── __init__.py
│   ├── bookmarks.py         # Bookmarking endpoints
│   ├── chat.py              # LLM integration & prompt engineering
│   ├── progress.py          # Learning progress & stats
│   ├── quiz.py              # Quiz generation & scoring bank
│   └── subjects.py          # Educational syllabus data
├── static/
│   ├── css/
│   │   ├── animations.css   # Fluid UI animations and keyframes
│   │   └── main.css         # Core stylesheet (Design System)
│   └── js/
│       ├── app.js           # Global state, theme & auth handling
│       ├── bookmarks.js     # Saved answers manager
│       ├── chat.js          # Chatbot UI & streaming controller
│       ├── dashboard.js     # Dashboard metrics & flashcards
│       ├── progress.js      # Progress charts & recommendations
│       ├── quiz.js          # Quiz workflow & evaluations
│       ├── roadmap.js       # Curriculum roadmap navigator
│       ├── settings.js      # API key security & preferences
│       └── subjects.js      # Module explorer
├── templates/               # Server-rendered HTML templates
│   ├── base.html            # App shell, responsive sidebar & topbar
│   ├── bookmarks.html
│   ├── chat.html
│   ├── dashboard.html
│   ├── index.html
│   ├── progress.html
│   ├── quiz.html
│   ├── roadmap.html
│   ├── settings.html
│   └── subjects.html
├── .gitignore
├── app.py                   # Main Flask entrypoint
├── auth.py                  # User authentication handlers
├── database.py              # SQLAlchemy database setup & seeder
├── models.py                # Database models
├── requirements.txt         # Project dependencies
└── README.md                # Documentation
```

---

## 🛡️ Security Best Practices
- **API Keys**: Never hardcoded or sent to the client browser. Handled via environment variables or encrypted session storage.
- **Passwords**: Hashed with SHA-256 before persistence.
- **SQL Injection**: Prevented using SQLAlchemy parameterized queries.

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues tab.

---

## 📄 License
This project is open-source under the MIT License.
