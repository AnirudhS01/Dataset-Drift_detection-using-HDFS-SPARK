from fastapi import APIRouter
from pydantic import BaseModel
import os
import json
import google.generativeai as genai

router = APIRouter()

class SummaryRequest(BaseModel):
    job_id: str
    model: str = "gemini-2.5-flash"

@router.post("/generate-report")
def generate_report(payload: SummaryRequest):
    result_file = f"/app/drift_results/{payload.job_id}.json"
    if not os.path.exists(result_file):
        return {"error": "Result file not found."}
        
    try:
        with open(result_file, "r") as f:
            job_data = json.load(f)
            
        genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
        model_name = "gemini-1.5-pro" if payload.model == "gemini-1.5-pro" else "gemini-2.5-flash"
        
        model = genai.GenerativeModel(model_name)
        
        prompt = f"""
You are an AI tasked with explaining complex data drift metrics to non-technical stakeholders (laymen). We ran a diagnostic comparing an old dataset "{job_data.get('reference')}" to a new dataset "{job_data.get('target')}".

The overall drift score is {job_data.get('score')} (anything above 0.3 means something has changed significantly).

Here are the mathematical feature metric changes:
{json.dumps(job_data.get('metrics'), indent=2)}

Please provide a clear and conversational explanation using GitHub flavored markdown. 
1. Explain what these numbers actually mean in the real world. For example, if there is a huge mean shift in 'Income', explain that "the average income of people in the new dataset has increased significantly compared to the past." 
2. Do not use overly complex mathematical jargon (like "variance", "statistical shift", "standard deviation") without explaining it simply.
3. State whether the dataset as a whole is behaving strangely.
4. Conclude with a clear, simple 'Resolution Directive' telling business analysts or ML engineers what they should do next to fix the issue.
"""
        response = model.generate_content(prompt)
        
        return {
            "explanation": response.text
        }
    except Exception as e:
        return {"error": str(e)}
