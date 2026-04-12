from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict
import os
import datetime
import json
from pydantic import BaseModel

from hdfs_client.client import HDFSBackend
from spark_jobs.drift_detector import detect_drift
from llm.generator import router as llm_router

app = FastAPI(title="HDFS Drift Analytics API")
app.include_router(llm_router, prefix="")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

dfs = HDFSBackend()

class DriftRequest(BaseModel):
    reference: str
    target: str

@app.get("/")
def read_root():
    return {"status": "backend online"}

@app.post("/upload-dataset")
async def upload_dataset(file: UploadFile = File(...)):
    temp_path = f"/tmp/{file.filename}"
    with open(temp_path, "wb") as f:
        f.write(await file.read())
    
    target_path = f"/datasets/{file.filename}"
    dfs.upload(temp_path, target_path)
    os.remove(temp_path)
    
    return {"message": "Dataset uploaded securely to HDFS", "filename": file.filename}

@app.get("/datasets")
def list_datasets() -> List[Dict]:
    files = dfs.list_files("/datasets")
    
    results = []

    for f in files:
        results.append({
            "id": f,
            "name": f,
            "date": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "size": "Unknown",
            "records": "Pending",
            "status": "Indexed"
        })
    return results

@app.post("/compute-drift")
def compute_drift(payload: DriftRequest):
    try:
        drift_score, metrics_table = detect_drift(payload.reference, payload.target)
        job_id = f"job-{int(datetime.datetime.now().timestamp())}"
        
        result_payload = {
            "result": "success",
            "score": drift_score,
            "status": "Anomalous" if drift_score > 0.3 else "Complete",
            "metrics": metrics_table,
            "id": job_id,
            "reference": payload.reference,
            "target": payload.target
        }
        
        os.makedirs("/app/drift_results", exist_ok=True)
        with open(f"/app/drift_results/{job_id}.json", "w") as f:
            json.dump(result_payload, f)
            
        return result_payload
    except Exception as e:
        return {"error": str(e), "status": "Failed"}

@app.get("/drift-results")
def list_drift_results():
    if not os.path.exists("/app/drift_results"):
        return []
    files = [f.replace('.json', '') for f in os.listdir("/app/drift_results") if f.endswith('.json')]
    files.sort(reverse=True)
    return files


