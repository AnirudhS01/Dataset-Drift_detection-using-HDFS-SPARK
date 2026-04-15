# VORTEX: Big Data Drift Analytics Framework - Complete Presentation Context

## Project Overview & Executive Summary

**Project Name:** Vortex: Big Data Drift Analytics Framework

**What It Does:** 
Vortex is a comprehensive data engineering and machine learning analytics platform that detects and analyzes statistical drift in large datasets using distributed computing. It compares datasets, calculates how much they've changed statistically, and uses AI to translate complex metrics into business-friendly explanations.

**Business Value:**
- Detects when datasets behave abnormally compared to baseline
- Automatically alerts when model training data has shifted significantly
- Saves data science teams from manually investigating drift metrics
- Translates technical metrics into actionable business insights
- Prevents model degradation by catching training data changes early

**Target Users:** Data Scientists, ML Engineers, Data Analytics Teams, Business Stakeholders

---

## Core Architecture - The 5 Components

### 1. **Frontend: React + Vite Dashboard**
- **Technology:** React 19.2.4, Vite 8.0.4, Node.js v18+
- **Purpose:** Interactive web dashboard for users to upload datasets, configure jobs, and view results
- **Hosted on:** Port 3000
- **Key Features:**
  - Four main tabs/views in the dashboard
  - Real-time job monitoring
  - Dataset upload interface
  - Drift metrics visualization
  - LLM report viewing
- **User Interface:**
  - Sidebar navigation with 4 main sections
  - Stats cards showing dashboard overview (datasets, jobs, anomalies)
  - Tabular data display with status indicators
  - Form inputs for job configuration
  - Color-coded alerts (green for success, red for anomalies, yellow for warnings)

### 2. **Backend API: FastAPI**
- **Technology:** FastAPI with Python 3.10+, Uvicorn server
- **Purpose:** REST API that orchestrates data pipeline and manages requests
- **Hosted on:** Port 8000
- **Key Endpoints:**
  - `POST /upload-dataset` - Upload CSV files to HDFS
  - `GET /datasets` - List all indexed datasets
  - `POST /compute-drift` - Trigger PySpark drift detection job
  - `GET /drift-results` - List previous drift analysis results
  - `POST /generate-report` - Generate AI-powered explanation of drift metrics
- **Database:** Uses HDFS as distributed file storage
- **Response Format:** JSON

### 3. **Distributed File System: Apache Hadoop HDFS**
- **Technology:** Docker containers with BDE2020 Hadoop images
- **Version:** Hadoop 3.2.1
- **Purpose:** Store datasets and intermediate computation results at scale
- **Architecture:**
  - **NameNode** (Port 9870, 9000): Master node managing file system metadata
  - **DataNode**: Worker nodes storing actual data blocks
  - **Storage:** Can handle multi-gigabyte datasets reliably
- **Data Flow:** CSV files uploaded via API → Stored in `/datasets/` directory in HDFS

### 4. **Analytics Engine: Apache PySpark**
- **Technology:** PySpark 3.5.1, Java 8+
- **Purpose:** Distributed computation engine that calculates statistical drift metrics
- **Cluster Configuration:**
  - Master: `local[*]` (all available cores)
  - Driver Memory: 2GB
  - Deployed in backend container
- **What It Calculates:**
  - **Mean Shift:** How much the average value changed between datasets
  - **Variance Change:** How much data spread/distribution changed
  - **Null Rate:** Changes in missing/null values
  - **Overall Drift Score:** Aggregated metric combining all features (0.0 = no drift, >0.3 = significant drift)
- **Data Processing:**
  - Reads both reference (baseline) and target datasets from HDFS
  - Analyzes only numeric columns (Double, Integer, Float, Long types)
  - Calculates statistics using Spark DataFrame operations
  - Returns metrics as JSON structure

### 5. **Generative AI: Google Gemini API**
- **Technology:** Google Gemini 2.5 Flash or Gemini 1.5 Pro
- **Purpose:** Translate technical drift metrics into non-technical, conversational explanations
- **What It Does:**
  - Takes raw numerical drift metrics from PySpark
  - Generates human-readable explanations of what the numbers mean
  - Provides real-world examples (e.g., "average income increased by 15%")
  - Gives actionable "Resolution Directives" for what to do next
  - Outputs formatted Markdown text
- **Integration:** Backend makes API call to Google's servers with job results

---

## System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        User["👤 User<br/>(Data Scientist / Analyst)"]
    end
    
    subgraph "Presentation Layer"
        Frontend["🎨 Frontend Dashboard<br/>React + Vite<br/>Port: 3000"]
    end
    
    subgraph "API Layer"
        API["⚙️ FastAPI Backend<br/>Port: 8000<br/>Uvicorn Server"]
    end
    
    subgraph "Processing Layer"
        Upload["📤 File Upload<br/>Handler"]
        Drift["🔍 Drift Detection<br/>Handler"]
        LLM["🤖 LLM Report<br/>Handler"]
    end
    
    subgraph "Data & Compute Layer"
        PySpark["⚡ Apache PySpark<br/>3.5.1<br/>Analytics Engine"]
        HDFS["📦 Hadoop HDFS<br/>Distributed Storage<br/>Namenode + Datanodes"]
        Gemini["✨ Google Gemini<br/>2.5 Flash / 1.5 Pro"]
    end
    
    subgraph "Storage"
        Results["📊 Drift Results<br/>/app/drift_results/"]
        Datasets["📁 Datasets<br/>/datasets/"]
    end
    
    User -->|Access| Frontend
    Frontend -->|HTTP/JSON| API
    API --> Upload
    API --> Drift
    API --> LLM
    Upload -->|Upload| HDFS
    HDFS -->|Store| Datasets
    Drift -->|Read| HDFS
    Drift -->|Compute| PySpark
    PySpark -->|Calculate Metrics| Results
    LLM -->|Load Metrics| Results
    LLM -->|API Call| Gemini
    Gemini -->|AI Explanation| LLM
    LLM -->|Return Report| API
    API -->|Display| Frontend
    Frontend -->|Show Results| User
```

## Data Flow Diagram - How Everything Works Together

```mermaid
sequenceDiagram
    participant User as Data Scientist
    participant Frontend as React Dashboard
    participant API as FastAPI Backend
    participant HDFS as Hadoop HDFS
    participant Spark as PySpark Engine
    participant Gemini as Google Gemini

    User->>Frontend: 1. Upload CSV File
    Frontend->>API: POST /upload-dataset
    API->>HDFS: Save to /datasets/
    HDFS-->>API: File stored
    API-->>Frontend: Success
    Frontend-->>User: File indexed

    User->>Frontend: 2. Select Ref & Target
    User->>Frontend: 3. Dispatch Job
    Frontend->>API: POST /compute-drift
    API->>Spark: Launch drift detection
    Spark->>HDFS: Read reference dataset
    Spark->>HDFS: Read target dataset
    Spark->>Spark: Calculate statistics
    Spark-->>API: Return metrics + score
    API->>HDFS: Save results JSON
    API-->>Frontend: Metrics + Score
    Frontend-->>User: Display results

    User->>Frontend: 4. Generate Report
    Frontend->>API: POST /generate-report
    API->>HDFS: Load drift metrics
    API->>Gemini: Send metrics + prompt
    Gemini-->>API: AI explanation
    API-->>Frontend: Markdown report
    Frontend-->>User: Display explanation
```

## Component Dependency Diagram

```mermaid
graph LR
    A["React + Vite<br/>Frontend"] -->|API Calls| B["FastAPI<br/>Backend"]
    B -->|Read/Write| C["HDFS<br/>Namenode"]
    C -->|Metadata| D["HDFS<br/>Datanodes"]
    B -->|Compute| E["PySpark<br/>3.5.1"]
    E -->|Read Data| C
    E -->|Write Results| C
    B -->|API Request| F["Google<br/>Gemini"]
    F -->|JSON Response| B
    B -->|Display| A
    
    style A fill:#61dafb
    style B fill:#009688
    style C fill:#fbc02d
    style D fill:#fbc02d
    style E fill:#e23237
    style F fill:#4285f4
```

---

## User Workflow State Diagram

```mermaid
stateDiagram-v2
    [*] --> Dashboard: Access System
    
    Dashboard --> Upload: Go to HDFS Tab
    Dashboard --> Analytics: View History
    
    Upload --> Uploading: Select CSV File
    Uploading --> Indexed: File Successfully Stored
    Indexed --> Upload: Upload Another
    Indexed --> Analytics: Start Analysis
    
    Analytics --> Configure: Select Datasets
    Configure --> JobRunning: Dispatch Job
    JobRunning --> ViewMetrics: Job Complete
    
    ViewMetrics --> Review: Check Feature Changes
    Review --> Analytics: Run Another Job
    Review --> LLMSummary: Generate Report
    
    LLMSummary --> Generating: Click Get Summary
    Generating --> Report: AI Report Ready
    Report --> Review: Review Metrics
    Report --> Export: Download/Share
    
    Export --> Dashboard: Return to Dashboard
    Analytics --> Dashboard: View Dashboard
    
    Dashboard --> [*]: Logout/Exit
```

## Drift Detection Process Flow

```mermaid
flowchart TD
    A["📥 Input: Reference & Target<br/>Dataset Names"] --> B["🔍 Initiate PySpark Session<br/>Config: local[*], 2GB Memory"]
    B --> C["📂 Load Reference Dataset<br/>from HDFS"]
    C --> D["📂 Load Target Dataset<br/>from HDFS"]
    D --> E["🔎 Identify Numeric Columns<br/>Double, Int, Float, Long"]
    E --> F["➿ For Each Numeric Column"]
    F --> G["📊 Calculate Reference Stats<br/>Mean & Variance"]
    G --> H["📊 Calculate Target Stats<br/>Mean & Variance"]
    H --> I["⚡ Compute Mean Shift %<br/>target_mean - ref_mean / |ref_mean|"]
    I --> J["📈 Accumulate Total Drift<br/>Sum of Absolute Shifts"]
    J --> K["🔄 Next Column"]
    K --> F
    F --> L["📊 Calculate Final Drift Score<br/>Total Drift / Num Features"]
    L --> M{Drift Score<br/>Threshold?}
    M -->|< 0.3| N["✅ Status: COMPLETE<br/>No significant drift"]
    M -->|>= 0.3| O["⚠️ Status: ANOMALOUS<br/>Significant drift detected"]
    N --> P["📤 Output: Score + Metrics<br/>Save to /drift_results/"]
    O --> P
    P --> Q["✨ Return to Frontend<br/>Display Results"]
    Q --> [*]
    
    style N fill:#90ee90
    style O fill:#ff6b6b
```

## User Journey - Step by Step

### Step 1: Upload Datasets
1. User navigates to **"HDFS Datasets"** tab
2. Clicks upload area or drag-and-drops CSV file
3. Frontend sends file to backend API
4. Backend:
   - Receives file
   - Saves to temporary location
   - Uploads to HDFS directory `/datasets/{filename}`
   - Removes temporary file
   - Returns success message
5. User sees file in **"Indexed Data Blocks"** table

### Step 2: Configure and Run Drift Analysis
1. User goes to **"PySpark Diagnostics"** tab
2. Selects two datasets:
   - **Reference Baseline (T0):** The "normal" dataset to compare against
   - **Target Execution (T1):** The "new" dataset to check for drift
3. Optionally selects analysis strategy (defaults to "Standard Distribution Drift")
4. Clicks **"Dispatch PySpark Job"** button
5. Backend:
   - Creates new PySpark session
   - Loads both datasets from HDFS
   - Calculates drift metrics for each numeric feature
   - Computes overall drift score
   - Saves results to JSON file in `/app/drift_results/`
6. Results display in **"Execution Report"** section showing:
   - Feature vectors and their metric changes
   - Mean shift percentages
   - Variance changes
   - Overall drift score

### Step 3: Generate AI Explanation
1. After drift analysis completes, user clicks **"Summarize with LLM →"** button
2. User navigates to **"LLM Summary"** tab
3. Selects the job result from dropdown
4. Chooses LLM model (Gemini 2.5 Flash or 1.5 Pro)
5. Clicks **"Get Summary"** button
6. Backend:
   - Loads the drift metrics JSON file
   - Calls Google Gemini API with formatted prompt
   - API generates business-friendly explanation
   - Returns formatted markdown text
7. User sees AI-generated report explaining:
   - What the drift metrics mean in real terms
   - Which features have significant changes
   - Overall assessment of dataset health
   - Recommended actions/next steps

### Step 4: Dashboard Overview
1. User can view **"Dashboard"** tab anytime to see:
   - Total number of available datasets
   - Number of diagnostics runs completed
   - Number of anomalies detected (drift score > 0.3)
   - Recent Spark drift diagnostics table showing all past jobs
   - Job status indicators (Passed / Anomalous / Failed)

---

## Technical Implementation Details

### Backend API Implementation (FastAPI)

**Main Files:**
- `backend/app/main.py` - FastAPI application with all endpoints
- `backend/hdfs_client/client.py` - HDFS connectivity module
- `backend/spark_jobs/drift_detector.py` - PySpark drift calculation logic
- `backend/llm/generator.py` - Google Gemini API integration

**Middleware:**
- CORS (Cross-Origin Resource Sharing) enabled - allows frontend to communicate with backend

**Key Classes:**
- `DriftRequest` - Pydantic model for drift computation requests
- `SummaryRequest` - Pydantic model for LLM report generation requests
- `HDFSBackend` - Handles all HDFS file operations

### Drift Detection Algorithm (PySpark)

**File:** `backend/spark_jobs/drift_detector.py`

**Algorithm Steps:**
1. Create Spark session configured for local mode with 2GB driver memory
2. Read reference dataset from HDFS: `/datasets/{reference_file}`
3. Read target dataset from HDFS: `/datasets/{target_file}`
4. Identify numeric columns in reference dataset (Double, Int, Float, Long types)
5. For each numeric column:
   - Calculate mean and variance in reference dataset
   - Calculate mean and variance in target dataset
   - Compute mean shift: `(target_mean - reference_mean) / (|reference_mean| + 1e-9)`
   - Accumulate absolute mean shifts
   - Record metrics including mean shift %, variance delta, null rate
6. Calculate final drift score: `sum(absolute_mean_shifts) / number_of_features`
7. Return: (drift_score, list_of_metrics)

**Drift Score Interpretation:**
- 0.0 - 0.1: Minimal drift (Normal)
- 0.1 - 0.3: Moderate drift (Watch)
- > 0.3: Significant drift (Anomalous - needs investigation)

**Output Structure:**
```json
{
  "feature": "column_name",
  "mean_shift": "+15.3%",
  "var_shift": "+2.5",
  "null_shift": "0.0%"
}
```

## LLM Integration Flow

```mermaid
sequenceDiagram
    participant User as User <br/>(LLM Summary Tab)
    participant Frontend as React <br/>Dashboard
    participant Backend as FastAPI <br/>Backend
    participant FileSystem as File <br/>System
    participant Gemini as Google <br/>Gemini API
    participant Output as Output <br/>Display

    User->>Frontend: Select Job ID & Model
    User->>Frontend: Click "Get Summary"
    Frontend->>Backend: POST /generate-report<br/>job_id, model_name
    Backend->>FileSystem: Load /drift_results/{job_id}.json
    FileSystem-->>Backend: Drift metrics JSON
    Backend->>Backend: Construct Prompt:<br/>- Dataset names<br/>- Drift score<br/>- All feature metrics
    Backend->>Gemini: API Call with Prompt<br/>+ System Instructions:<br/>Non-technical language<br/>Real-world examples<br/>Action items
    Gemini-->>Backend: AI Generated Text<br/>Markdown Format
    Backend-->>Frontend: Explanation JSON
    Frontend->>Output: Render Markdown
    Output-->>User: Display Report
    
    Note over Gemini: Models Available:<br/>gemini-2.5-flash (Default)<br/>gemini-1.5-pro (Advanced)
```

### LLM Integration (Google Gemini)

**File:** `backend/llm/generator.py`

**Process:**
1. User requests report generation with job_id and model preference
2. Backend loads drift metrics from JSON file
3. Constructs detailed prompt including:
   - Reference and target dataset names
   - Overall drift score
   - All feature metrics in JSON format
4. Calls Google Gemini API with custom system prompt that instructs the model to:
   - Explain metrics in non-technical language
   - Provide real-world examples
   - Avoid jargon without explanation
   - Give clear action items
5. Returns generated text as markdown

**Supported Models:**
- `gemini-2.5-flash` - Faster, suitable for real-time responses
- `gemini-1.5-pro` - More capable for complex explanations

---

## Deployment Architecture

## Deployment Architecture Diagram

```mermaid
graph TB
    subgraph "Docker Compose Orchestration"
        subgraph "HDFS Cluster"
            NN["🔹 Namenode Container<br/>Port: 9870, 9000<br/>Hadoop 3.2.1"]
            DN["🔹 Datanode Container<br/>Hadoop 3.2.1"]
            NN -->|Metadata| DN
        end
        
        subgraph "Application Servers"
            BACK["⚙️ Backend Container<br/>Python 3.10<br/>FastAPI + PySpark + Java<br/>Port: 8000"]
            FRONT["🎨 Frontend Container<br/>Node 20<br/>React + Vite<br/>Port: 3000"]
        end
        
        subgraph "Persistent Storage"
            NN_VOL[("📊 NameNode Data<br/>Volume")]
            DN_VOL[("📊 DataNode Data<br/>Volume")]
            DS_VOL[("📁 Datasets<br/>Volume")]
            DR_VOL[("📋 Drift Results<br/>Volume")]
        end
        
        NN -->|Mount| NN_VOL
        DN -->|Mount| DN_VOL
        BACK -->|Mount| DS_VOL
        BACK -->|Mount| DR_VOL
        BACK -->|Read/Write| NN
        BACK -->|Connect| FRONT
    end
    
    FRONT -->|Port 3000| User["👤 User<br/>Browser"]
    BACK -->|Port 8000| FRONT
    BACK -->|API Key| Gemini["☁️ Google Gemini<br/>Cloud API"]
    
    style NN fill:#fbc02d
    style DN fill:#fbc02d
    style BACK fill:#009688
    style FRONT fill:#61dafb
    style User fill:#e91e63
    style Gemini fill:#4285f4
```

### Docker Compose Deployment (Recommended)

**File:** `docker-compose.yaml`

**Services:**

1. **Namenode Container**
   - Image: `bde2020/hadoop-namenode:2.0.0-hadoop3.2.1-java8`
   - Role: HDFS master managing metadata
   - Ports: 9870 (web UI), 9000 (RPC)
   - Volume: `namenode_data` persistent storage

2. **Datanode Container**
   - Image: `bde2020/hadoop-datanode:2.0.0-hadoop3.2.1-java8`
   - Role: HDFS worker storing data blocks
   - Depends on: namenode
   - Volume: `datanode_data` persistent storage

3. **Backend Container**
   - Build: From `./backend/Dockerfile`
   - Base Image: `python:3.10-slim`
   - Includes: FastAPI, PySpark, Java runtime
   - Ports: 8000 (API)
   - Environment Variables: HDFS_URL, HDFS_USER, GEMINI_API_KEY (from .env)
   - Depends on: namenode, datanode
   - Volumes:
     - `./datasets:/app/datasets` - dataset storage
     - `./drift_results:/app/drift_results` - results storage
     - `./backend:/app` - code mounting for development

4. **Frontend Container**
   - Build: From `./frontend/Dockerfile`
   - Base Image: `node:20-slim`
   - Ports: 3000 (web app)
   - Depends on: backend
   - Volumes:
     - `./frontend:/app` - code mounting for development

**Launch Instructions:**
1. Create `.env` file in root with: `GEMINI_API_KEY="your_key_here"`
2. Run: `docker compose up --build -d`
3. Access at: `http://localhost:3000`

**Persistent Volumes:**
- `namenode_data` - HDFS metadata persistence
- `datanode_data` - HDFS block storage persistence

### Local/Bare-Metal Deployment

**Requirements:**
- Java 8+ (for PySpark)
- Python 3.10+
- Node.js v18+
- Optional: Local Hadoop cluster on localhost:9000

**Backend Setup:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: .\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**Frontend Setup:**
```bash
cd frontend
npm install
npm run dev
```

**Dependencies:**
- Backend: See `backend/requirements.txt` (FastAPI, PySpark, pandas, numpy, HDFS client, Gemini API)
- Frontend: See `frontend/package.json` (React, React-DOM)

---

## Key Features & Capabilities

### 1. **Dataset Management**
- Upload CSV files directly through web interface
- Automatic versioning and indexing in HDFS
- Display dataset metadata (size, record count, timestamp)
- Support for multi-GB datasets

### 2. **Drift Detection**
- Compare any two datasets for statistical differences
- Automated feature analysis across numeric columns
- Mean, variance, and null rate tracking
- Configurable analysis strategies
- Real-time job execution with status tracking

### 3. **Visualization**
- Dashboard with stat cards and overview metrics
- Tabular display of features and metric deltas
- Job history and execution logs
- Color-coded status indicators (pass/anomaly/failed)

### 4. **AI-Powered Explanations**
- Automatic translation of metrics to business language
- Real-world interpretation of statistical changes
- Actionable recommendations from AI
- Choice between multiple LLM models

### 5. **Enterprise Ready**
- Docker containerization for easy deployment
- Persistent storage for results and datasets
- HDFS integration for distributed data handling
- API-first architecture for integration
- CORS support for cross-origin requests

---

## Tech Stack Architecture Diagram

```mermaid
graph TB
    subgraph "Client Tier"
        Browser["🌐 Web Browser<br/>HTTP/HTTPS"]
    end
    
    subgraph "Frontend Tier"
        React["⚛️ React 19.2.4<br/>Component Library"]
        Vite["📦 Vite 8.0.4<br/>Module Bundler"]
        CSS["🎨 CSS3<br/>Styling & UI"]
    end
    
    subgraph "API/Backend Tier"
        FastAPI["⚙️ FastAPI<br/>Python Web Framework"]
        Uvicorn["🚀 Uvicorn<br/>ASGI Server"]
        CORS["🔗 CORS Middleware<br/>Cross-Origin Support"]
        Pydantic["📋 Pydantic<br/>Data Validation"]
    end
    
    subgraph "Processing Tier"
        PySpark["⚡ Apache PySpark 3.5.1<br/>Distributed Computing"]
        Java["☕ Java 8+<br/>Runtime"]
        Pandas["🐼 Pandas<br/>Data Frames"]
        NumPy["🔢 NumPy<br/>Numerical Computing"]
    end
    
    subgraph "Data/Storage Tier"
        HDFS["📦 Hadoop HDFS 3.2.1<br/>Distributed File System"]
        NameNode["🔹 NameNode<br/>Metadata Management"]
        DataNode["🔹 DataNode<br/>Block Storage"]
    end
    
    subgraph "AI/External Tier"
        Gemini["✨ Google Gemini<br/>LLM Service"]
        GeminiSDK["📡 google-generativeai<br/>Python SDK"]
    end
    
    subgraph "Infrastructure"
        Docker["🐳 Docker<br/>Containerization"]
        Compose["📦 Docker Compose<br/>Orchestration"]
        Volumes["💾 Persistent Volumes<br/>Data Storage"]
    end
    
    Browser -->|HTTP| Vite
    Vite -->|Render| React
    React -->|API Calls| FastAPI
    FastAPI --> Uvicorn
    FastAPI --> CORS
    FastAPI --> Pydantic
    FastAPI -->|Compute| PySpark
    FastAPI -->|LLM Call| GeminiSDK
    PySpark --> Java
    PySpark -->|Analytics| Pandas
    Pandas -->|Math| NumPy
    PySpark -->|Read/Write| HDFS
    HDFS --> NameNode
    HDFS --> DataNode
    GeminiSDK -->|API| Gemini
    FastAPI -->|File I/O| HDFS
    Docker -->|Run| FastAPI
    Docker -->|Run| Vite
    Docker -->|Run| HDFS
    Compose -->|Orchestrate| Docker
    HDFS -->|Mount| Volumes
    
    style React fill:#61dafb
    style FastAPI fill:#009688
    style PySpark fill:#e23237
    style HDFS fill:#fbc02d
    style Gemini fill:#4285f4
```

## Tech Stack Summary

| Component | Technology | Version/Details |
|-----------|-----------|-----------------|
| **Frontend** | React | 19.2.4 |
| **Frontend Bundler** | Vite | 8.0.4 |
| **Backend Framework** | FastAPI | Latest |
| **Python Runtime** | Python | 3.10+ |
| **Distributed File System** | Hadoop HDFS | 3.2.1 |
| **Analytics Engine** | Apache PySpark | 3.5.1 |
| **Runtime** | Java | 8+ |
| **Data Processing** | Pandas, NumPy | Latest |
| **AI/LLM** | Google Gemini | 2.5 Flash / 1.5 Pro |
| **Containerization** | Docker Compose | Latest |
| **API Server** | Uvicorn | Latest |

---

## Data Transformation Pipeline

```mermaid
graph LR
    CSV1["📄 Reference Dataset<br/>loan_data_2023.csv"] --> HDFS1["☁️ HDFS Storage<br/>/datasets/"]
    CSV2["📄 Target Dataset<br/>loan_data_2024.csv"] --> HDFS2["☁️ HDFS Storage<br/>/datasets/"]
    
    HDFS1 -->|Read| Spark["⚡ PySpark<br/>Processing"]
    HDFS2 -->|Read| Spark
    
    Spark -->|Step 1| Filter["🔍 Filter Numeric<br/>Columns Only<br/>Double, Int, Float, Long"]
    Filter -->|Step 2| Stats1["📊 Calculate Reference<br/>Statistics<br/>Mean & Variance"]
    Filter -->|Step 3| Stats2["📊 Calculate Target<br/>Statistics<br/>Mean & Variance"]
    
    Stats1 -->|Step 4| Compare["⚙️ Compute Deltas<br/>- Mean Shift %<br/>- Variance Delta<br/>- Null Rate Delta"]
    Stats2 -->|Step 4| Compare
    
    Compare -->|Step 5| Score["📈 Aggregate Drift Score<br/>Sum(|Mean_Shifts|) /<br/>Num_Features"]
    
    Score -->|Output| Results["💾 Save Results JSON<br/>/drift_results/<br/>job-{timestamp}.json"]
    
    Results -->|Load| LLM["✨ Google Gemini<br/>LLM Processing"]
    LLM -->|Generate| Explanation["📝 Business-Friendly<br/>Explanation<br/>Markdown"]
    
    Explanation -->|Display| Frontend["🎨 React Dashboard<br/>User Sees Report"]
    
    style Spark fill:#e23237
    style HDFS1 fill:#fbc02d
    style HDFS2 fill:#fbc02d
    style LLM fill:#4285f4
    style Frontend fill:#61dafb
```

## API Request-Response Flow

```mermaid
graph TB
    subgraph "Upload Flow"
        UReq["POST /upload-dataset<br/>File: loan_data.csv"]
        UProc["1. Save to /tmp/<br/>2. Upload to HDFS<br/>3. Remove temp file"]
        URes["Response:<br/>message: 'Dataset uploaded'<br/>filename: 'loan_data.csv'"]
        UReq --> UProc --> URes
    end
    
    subgraph "Drift Computation Flow"
        DReq["POST /compute-drift<br/>{<br/>  reference: 'old.csv',<br/>  target: 'new.csv'<br/>}"]
        DProc["1. Launch PySpark<br/>2. Read datasets<br/>3. Calc metrics<br/>4. Save results JSON"]
        DRes["Response:<br/>result: 'success'<br/>score: 0.25<br/>status: 'Complete'<br/>metrics: [...]"]
        DReq --> DProc --> DRes
    end
    
    subgraph "Report Generation Flow"
        RReq["POST /generate-report<br/>{<br/>  job_id: 'job-123',<br/>  model: 'gemini-2.5'<br/>}"]
        RProc["1. Load metrics JSON<br/>2. Build prompt<br/>3. Call Gemini API<br/>4. Parse response"]
        RRes["Response:<br/>explanation: 'markdown<br/>formatted text...'"]
        RReq --> RProc --> RRes
    end
    
    subgraph "List Operations"
        LReq["GET /datasets<br/>GET /drift-results"]
        LRes["Response:<br/>[file1, file2, ...]"]
        LReq --> LRes
    end
    
    style UReq fill:#e3f2fd
    style DReq fill:#fff3e0
    style RReq fill:#f3e5f5
    style LReq fill:#e8f5e9
```

## Key Metrics & Thresholds

- **Drift Score Threshold:** 0.3 (anything above is "Anomalous")
- **Min Datasets Required:** 2 (for comparison)
- **File Upload Limit:** 2GB per transaction
- **Numeric Column Types:** Double, Integer, Float, Long (String columns skipped)
- **Memory Allocation:** 2GB Spark driver memory
- **Spark Cores:** All available (local[*])

---

## Use Cases & Scenarios

### Scenario 1: Model Retraining Data Drift
**Situation:** ML team suspects their training data has changed between seasons
**Solution:**
- Upload old training dataset (reference)
- Upload new training dataset (target)
- Run drift analysis
- Get AI explanation of changes
- Decide whether to retrain model

### Scenario 2: Production Data Quality Check
**Situation:** ETL pipeline has been running for 6 months, need to verify data hasn't degraded
**Solution:**
- Use first month's data as baseline
- Compare to latest month's data
- Identify which features have drifted most
- Investigate root causes using AI insights

### Scenario 3: Anomaly Detection in Real-time Feeds
**Situation:** Streaming data source might have anomalies
**Solution:**
- Batch hourly data
- Compare each batch to historical baseline
- Alert if drift score > 0.3
- Review AI-generated explanation for context

---

## File Structure

```
Project Root/
├── README.md                           # Project overview
├── PRESENTATION_CONTEXT.md             # This file
├── docker-compose.yaml                 # Docker orchestration
├── .env                                # Configuration (API keys)
├── backend/
│   ├── Dockerfile                      # Backend container
│   ├── requirements.txt                # Python dependencies
│   ├── app/
│   │   └── main.py                     # FastAPI application
│   ├── hdfs_client/
│   │   └── client.py                   # HDFS operations
│   ├── spark_jobs/
│   │   └── drift_detector.py          # Drift calculation logic
│   └── llm/
│       └── generator.py                # Google Gemini integration
├── frontend/
│   ├── Dockerfile                      # Frontend container
│   ├── package.json                    # Node dependencies
│   ├── vite.config.js                  # Vite configuration
│   ├── index.html                      # HTML entry point
│   ├── src/
│   │   ├── App.jsx                     # Main React component (4 tabs)
│   │   ├── App.css                     # Styling
│   │   ├── main.jsx                    # React entry point
│   │   ├── index.css                   # Global styles
│   │   └── assets/
│   │       ├── hero.png
│   │       ├── react.svg
│   │       └── vite.svg
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   └── eslint.config.js                # Linting rules
└── .git/                               # Version control
```

---

## Dashboard Navigation & Tab Flow

```mermaid
graph TD
    Start["👤 User Accesses<br/>http://localhost:3000"]
    Start --> Dashboard["📊 DASHBOARD TAB<br/>Overview & Monitoring"]
    
    Dashboard --> Stats["📈 Stats Cards:<br/>- Available Datasets<br/>- Diagnostics Run<br/>- Anomalies Detected"]
    Dashboard --> History["📋 Recent Jobs Table:<br/>Job ID | Score | Status"]
    Dashboard --> NavChoice{Next Action?}
    
    NavChoice -->|"Upload Dataset"| Upload["📤 HDFS DATASETS TAB<br/>Upload & Ingestion"]
    NavChoice -->|"Run Analysis"| Analytics["🔍 PYSPARK DIAGNOSTICS<br/>Drift Detection"]
    NavChoice -->|"View Results"| Summary["🤖 LLM SUMMARY TAB<br/>AI Explanations"]
    
    Upload --> UploadArea["📁 Upload Area:<br/>Drag & Drop CSV<br/>Max: 2GB"]
    Upload --> IndexTable["📑 Indexed Blocks Table:<br/>- HDFS Path<br/>- Timestamp<br/>- Size<br/>- Status"]
    Upload --> BackToAction{Next?}
    BackToAction -->|"Analyze"| Analytics
    BackToAction -->|"Dashboard"| Dashboard
    
    Analytics --> Config["⚙️ Configuration:<br/>- Reference (T0)<br/>- Target (T1)<br/>- Strategy"]
    Analytics --> Dispatch["🚀 Dispatch Job"]
    Analytics --> Results["📊 Results:<br/>Feature Metrics Table"]
    Analytics --> AnalyticsAction{Next?}
    AnalyticsAction -->|"Generate Report"| Summary
    AnalyticsAction -->|"Dashboard"| Dashboard
    
    Summary --> Select["📋 Select Result:<br/>Previous Job IDs"]
    Summary --> LLMChoice["🤖 Select Model:<br/>Gemini 2.5 Flash or 1.5 Pro"]
    Summary --> Generate["✨ Get Summary"]
    Summary --> Report["📝 AI Report Display:<br/>Markdown Format"]
    Summary --> SummaryAction{Next?}
    SummaryAction -->|"Dashboard"| Dashboard
    SummaryAction -->|"Another Analysis"| Analytics
    
    style Dashboard fill:#4caf50
    style Upload fill:#2196f3
    style Analytics fill:#ff9800
    style Summary fill:#9c27b0
    style Report fill:#e91e63
```

## Dashboard Tabs Explained

### Tab 1: Dashboard
- **Purpose:** Overview and monitoring
- **Shows:**
  - Total available datasets count
  - Number of diagnostics runs completed
  - Number of anomalies detected
  - Table of recent Spark jobs with status
  - Refresh button to reload data
- **Actions:** Can refresh data, navigate to other tabs

### Tab 2: HDFS Datasets (Upload)
- **Purpose:** Dataset ingestion and management
- **Shows:**
  - Drag-and-drop upload area
  - Target HDFS path: `hdfs://namenode:9000/datasets/`
  - Max file size: 2GB per transaction
  - Table of indexed data blocks with metadata
  - Upload button and status
- **Actions:** Upload CSV files, view file catalog

### Tab 3: PySpark Diagnostics
- **Purpose:** Configure and run drift analysis
- **Shows:**
  - Dropdown to select reference dataset
  - Dropdown to select target dataset
  - Analysis strategy selector
  - "Dispatch PySpark Job" button
  - Cluster provisioning details (master, memory, datastore)
  - Results table showing feature metric deltas after job completes
  - Link to summarize with LLM
- **Actions:** Select datasets, run analysis, view metrics

### Tab 4: LLM Summary
- **Purpose:** Get AI-powered explanations of drift
- **Shows:**
  - Dropdown to select previous drift results
  - LLM model selector (Gemini 2.5 Flash / 1.5 Pro)
  - "Get Summary" button
  - AI-generated explanation in markdown format
- **Actions:** Select result, generate report, read explanation

---

## Environment Configuration

**.env file required for Docker deployment:**
```env
GEMINI_API_KEY="your_google_gemini_api_key_here"
```

**Optional environment variables in backend container:**
- `HDFS_URL` - Default: `http://namenode:9870`
- `HDFS_USER` - Default: `root`

---

## API Response Examples

### POST /compute-drift Response
```json
{
  "result": "success",
  "score": 0.25,
  "status": "Complete",
  "id": "job-1713024123",
  "reference": "loan_data_2023.csv",
  "target": "loan_data_2024.csv",
  "metrics": [
    {
      "feature": "income",
      "mean_shift": "+15.3%",
      "var_shift": "+2.5",
      "null_shift": "0.0%"
    },
    {
      "feature": "age",
      "mean_shift": "-2.1%",
      "var_shift": "-0.8",
      "null_shift": "0.0%"
    }
  ]
}
```

### POST /generate-report Response
```json
{
  "explanation": "# Dataset Drift Analysis Report\n\n... AI-generated markdown explanation ..."
}
```

---

## Performance Considerations

- **Dataset Size:** Tested with multi-GB files in HDFS
- **Computation Time:** Depends on dataset size and number of features (typically seconds to minutes)
- **Memory:** 2GB Spark driver configured; scale based on dataset size
- **Scalability:** PySpark distributed processing allows horizontal scaling
- **API Response:** Sub-second for metadata queries, seconds for computations

---

## Security Considerations

- **API:** CORS enabled for all origins (production should restrict)
- **File Upload:** Temporarily stored then moved to HDFS
- **API Keys:** Stored in .env file (not in version control)
- **HDFS:** Uses InsecureClient (development only)
- **Recommendations:** Use authentication layer in production, SSL/TLS, API key rotation

---

## Future Enhancements (Not Currently Implemented)

- Authentication and user management
- Advanced visualization (charts, graphs, heatmaps)
- Scheduling automatic drift checks
- Email alerts for anomalies
- Support for non-numeric data types
- Custom drift detection algorithms
- Multi-dataset comparisons
- Export reports to PDF/PowerPoint
- Database backend for historical tracking
- Real-time streaming data integration

---

## Troubleshooting & Common Issues

### Issue: Backend can't connect to HDFS
- **Check:** HDFS containers are running
- **Fix:** Ensure namenode and datanode containers are started

### Issue: Dataset doesn't appear after upload
- **Check:** File was uploaded successfully (check backend logs)
- **Fix:** Try uploading again, ensure filename has .csv extension

### Issue: Drift job fails
- **Check:** Both reference and target datasets exist
- **Fix:** Verify datasets are in /datasets/ directory in HDFS

### Issue: Google Gemini API error
- **Check:** GEMINI_API_KEY is set correctly in .env
- **Fix:** Verify API key is valid and has sufficient quota

---

## Contact & Support Points

- **Project Source:** Git repository with commit history
- **Documentation:** README.md in project root
- **Tech Stack:** React, FastAPI, PySpark, HDFS, Google Gemini
- **Deployment:** Docker Compose for easy setup
- **Monitoring:** Dashboard provides visibility into all operations

