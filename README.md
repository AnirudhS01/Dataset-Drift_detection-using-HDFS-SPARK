# Vortex: Big Data Drift Analytics Framework

Vortex is a comprehensive data engineering and machine learning analytics platform. It leverages **Apache PySpark** and **Hadoop HDFS** to digest massive datasets, calculates statistical drift shifts across feature vectors, and synthesizes those raw numbers using **Google Gemini AI** into actionable insights for business stakeholders.

## Core Architecture
* **Frontend:** React + Vite (Dynamic dashboarding and visualization)
* **API Backend:** FastAPI (Asynchronous routing and cluster configuration)
* **Distributed File System:** Hadoop DFS (Data storage layer)
* **Analytics Engine:** Apache PySpark (Map-reduce statistical evaluation)
* **Generative Inference:** Google Gemini 2.5 Flash

---

## ⚡ Deployment: Docker Compose (Recommended)

The easiest way to initialize the entire analytical ecosystem is via Docker Compose. This spins up the HDFS infrastructure, UI, and backend cluster nodes instantly.

1. Create an `.env` file in the root directory and add your Google API key:
   ```env
   GEMINI_API_KEY="Your_API_Key_Here"
   ```
2. Build and launch the clusters:
   ```bash
   docker compose up --build -d
   ```
3. Navigate to `http://localhost:3000` to interact with the dashboard.

---

## 🛠️ Deployment: Local / Bare-Metal Environment

If you prefer to strip away Docker and run the processes directly on local hardware for development.

### Prerequisites
* **Java 8+** (Hard requirement for local PySpark execution)
* Python 3.10+
* Node.js v18+
* *Optional:* Target Hadoop cluster running on localhost:9000.

### 1. Backend Initialization
```bash
# Navigate to backend
cd backend

# Create and activate virtual environment
python -m venv venv
# On macOS/Linux: source venv/bin/activate
# On Windows: .\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI via Uvicorn
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Frontend Initialization
```bash
# Open a new terminal and navigate to frontend
cd frontend

# Install Node modules
npm install

# Start Vite Development Server
npm run dev
```

### System Workflow Instructions
1. Upload raw `.csv` Datasets to the backend pipeline safely using the **HDFS Datasets** ingestion interface.
2. Formulate a diagnostic operation in the **PySpark Diagnostics** panel to calculate and log Data Drift metrics efficiently.
3. Access the **LLM Summary** terminal to interpret the metrics directly into non-technical, laymen terminology utilizing Google Gemini.
