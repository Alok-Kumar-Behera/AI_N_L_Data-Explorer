import os, json, asyncio
from google import genai
from google.genai import types
from .base import Planner

SCHEMA = {
 "type":"OBJECT","properties":{
  "operation":{"type":"STRING","enum":["aggregate","group","rank","trend","filter","describe"]},
  "value_column":{"type":"STRING","nullable":True},
  "group_by":{"type":"STRING","nullable":True},
  "date_column":{"type":"STRING","nullable":True},
  "aggregation":{"type":"STRING","enum":["sum","mean","median","count","min","max"]},
  "sort":{"type":"STRING","enum":["asc","desc"]},
  "limit":{"type":"INTEGER"},
  "filter_column":{"type":"STRING","nullable":True},
  "filter_operator":{"type":"STRING","enum":["eq","ne","gt","gte","lt","lte","contains"],"nullable":True},
  "filter_value":{"type":"STRING","nullable":True}
 }, "required":["operation","aggregation","sort","limit"]
}
class GeminiPlanner(Planner):
 def __init__(self):
  key=os.getenv("GEMINI_API_KEY")
  if not key: raise RuntimeError("GEMINI_API_KEY is not configured")
  self.client=genai.Client(api_key=key)
 async def make_plan(self, question, columns):
  prompt=("Return one analytical plan JSON only. Choose columns exactly from this schema. "
          "Do not invent columns. Never return code. If unclear choose describe. "
          f"Columns: {json.dumps(columns)}\\nQuestion: {question}")
  def call():
   return self.client.models.generate_content(
    model=os.getenv("GEMINI_MODEL","gemini-3.5-flash-lite"),
    contents=prompt,
    config=types.GenerateContentConfig(response_mime_type="application/json", response_schema=SCHEMA, temperature=0.1)
   )
  response=await asyncio.wait_for(asyncio.to_thread(call), timeout=float(os.getenv("AI_TIMEOUT_SECONDS","25")))
  return json.loads(response.text)
