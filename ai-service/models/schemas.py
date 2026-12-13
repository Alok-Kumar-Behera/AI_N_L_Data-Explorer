from typing import Any, Literal
from pydantic import BaseModel, Field, ConfigDict

class Column(BaseModel):
    name: str
    dtype: str

class Plan(BaseModel):
    model_config = ConfigDict(extra="forbid")
    operation: Literal["aggregate", "group", "rank", "trend", "filter", "describe"]
    value_column: str | None = None
    group_by: str | None = None
    date_column: str | None = None
    aggregation: Literal["sum", "mean", "median", "count", "min", "max"] = "count"
    sort: Literal["asc", "desc"] = "desc"
    limit: int = Field(default=10, ge=1, le=50)
    filter_column: str | None = None
    filter_operator: Literal["eq", "ne", "gt", "gte", "lt", "lte", "contains"] | None = None
    filter_value: Any = None

class AnalyzeRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1000)
    columns: list[Column]
    rows: list[dict[str, Any]] = Field(max_length=10000)
