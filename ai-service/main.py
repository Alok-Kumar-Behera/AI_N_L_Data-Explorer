import os, asyncio, logging
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models.schemas import AnalyzeRequest, Plan
from analytics.engine import execute
from analytics.insights import generate_insights
from providers.gemini import GeminiPlanner
from providers.groq import GroqPlanner

load_dotenv()
logging.basicConfig(level=logging.INFO)
app=FastAPI(title="Data Explorer AI", version="1.0.0")
# Service-to-service deployment should be private; no browser CORS is enabled by default.
@app.get("/health")
async def health(): return {"status":"ok"}
def planner():
    return GroqPlanner() if os.getenv("AI_PROVIDER","gemini").lower()=="groq" else GeminiPlanner()

@app.post("/analyze")
async def analyze(req: AnalyzeRequest):
    if not req.rows: raise HTTPException(400,"Dataset has no rows")
    if len(req.columns)>100: raise HTTPException(400,"Too many columns")
    try:
        plan=await planner().make_plan(req.question,[c.model_dump() for c in req.columns])
        validated=Plan.model_validate(plan)
        # Reject hallucinated columns before executing the deterministic engine.
        valid={c.name for c in req.columns}
        for field in ["value_column","group_by","date_column","filter_column"]:
            col=getattr(validated,field)
            if col and col not in valid: raise ValueError(f"Unknown column: {col}")
        result=execute(req.rows,validated.model_dump())
        insights=generate_insights(result)
        explanation=" ".join(insights)
        return {"plan":validated.model_dump(),"result":result,"insights":insights,"explanation":explanation}
    except asyncio.TimeoutError:
        raise HTTPException(504,"AI provider timed out. Please retry.")
    except HTTPException: raise
    except Exception as exc:
        logging.warning("Analysis request failed: %s",type(exc).__name__)
        raise HTTPException(502,"Unable to analyze this question. Check AI configuration and try a more specific question.")
