import os, json, asyncio
from openai import AsyncOpenAI
from .base import Planner
class GroqPlanner(Planner):
 def __init__(self):
  key=os.getenv("GROQ_API_KEY")
  if not key: raise RuntimeError("GROQ_API_KEY is not configured")
  self.client=AsyncOpenAI(api_key=key, base_url="https://api.groq.com/openai/v1")
 async def make_plan(self, question, columns):
  schema={"type":"object","additionalProperties":False,"properties":{
   "operation":{"type":"string","enum":["aggregate","group","rank","trend","filter","describe"]},
   "value_column":{"type":["string","null"]},"group_by":{"type":["string","null"]},"date_column":{"type":["string","null"]},
   "aggregation":{"type":"string","enum":["sum","mean","median","count","min","max"]},
   "sort":{"type":"string","enum":["asc","desc"]},"limit":{"type":"integer"},
   "filter_column":{"type":["string","null"]},"filter_operator":{"type":["string","null"],"enum":["eq","ne","gt","gte","lt","lte","contains",None]},
   "filter_value":{"type":["string","null"]}
  },"required":["operation","value_column","group_by","date_column","aggregation","sort","limit","filter_column","filter_operator","filter_value"]}
  response=await asyncio.wait_for(self.client.chat.completions.create(
   model=os.getenv("GROQ_MODEL","openai/gpt-oss-20b"),
   messages=[{"role":"system","content":"Return a safe JSON analytical plan only. Never return code. Use exact provided column names; unclear requests use describe."},
    {"role":"user","content":f"Columns: {json.dumps(columns)}\\nQuestion: {question}"}],
   response_format={"type":"json_schema","json_schema":{"name":"analysis_plan","strict":True,"schema":schema}},
   temperature=0.1), timeout=float(os.getenv("AI_TIMEOUT_SECONDS","25")))
  return json.loads(response.choices[0].message.content)
