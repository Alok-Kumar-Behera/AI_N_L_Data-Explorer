import pandas as pd
import numpy as np
from pydantic import ValidationError
from models.schemas import Plan

def _validate_columns(plan: Plan, columns: set[str]):
    for name in [plan.value_column, plan.group_by, plan.date_column, plan.filter_column]:
        if name and name not in columns:
            raise ValueError(f"Unknown column in analytical plan: {name}")
    if plan.operation in {"aggregate","group","rank","trend"} and plan.aggregation != "count":
        if not plan.value_column: raise ValueError("This operation needs a numeric value column")
    if plan.operation in {"group","rank"} and not plan.group_by:
        raise ValueError("This operation needs a group-by column")
    if plan.operation == "trend" and not plan.date_column:
        raise ValueError("Trend analysis needs a date column")

def _apply_filter(df, p):
    if not p.filter_column or not p.filter_operator: return df
    s=df[p.filter_column]; v=p.filter_value
    if p.filter_operator=="eq": mask=s.astype(str)==str(v)
    elif p.filter_operator=="ne": mask=s.astype(str)!=str(v)
    elif p.filter_operator=="contains": mask=s.astype(str).str.contains(str(v), case=False, regex=False, na=False)
    else:
        numeric=pd.to_numeric(s, errors="coerce"); target=float(v)
        mask={"gt":numeric>target,"gte":numeric>=target,"lt":numeric<target,"lte":numeric<=target}[p.filter_operator]
    return df[mask]

def execute(rows: list[dict], raw_plan: dict):
    plan=Plan.model_validate(raw_plan)
    df=pd.DataFrame(rows)
    _validate_columns(plan,set(df.columns))
    df=_apply_filter(df,plan)
    result={"columns":[],"rows":[],"chart_type":"bar","title":"Dataset analysis","metrics":{}}
    agg=plan.aggregation
    if plan.operation=="describe":
        numeric=df.select_dtypes(include="number")
        result["rows"]=[{"column":c,"count":int(numeric[c].count()),"mean":_num(numeric[c].mean()),"min":_num(numeric[c].min()),"max":_num(numeric[c].max())} for c in numeric.columns]
        result["columns"]=["column","count","mean","min","max"]; result["chart_type"]="none"; result["title"]="Dataset numeric summary"
    elif plan.operation=="aggregate":
        if agg=="count": value=int(df[plan.value_column].count()) if plan.value_column else len(df)
        else:
            s=pd.to_numeric(df[plan.value_column],errors="coerce")
            value={"sum":s.sum,"mean":s.mean,"median":s.median,"min":s.min,"max":s.max}[agg]()
        result["rows"]=[{"metric":f"{agg} of {plan.value_column or 'rows'}","value":_num(value)}]
        result["columns"]=["metric","value"]; result["chart_type"]="none"; result["metrics"]={"value":_num(value)}
    elif plan.operation in {"group","rank","trend"}:
        group=plan.group_by
        if plan.operation=="trend":
            df[plan.date_column]=pd.to_datetime(df[plan.date_column],errors="coerce")
            df=df.dropna(subset=[plan.date_column])
            df["_period"]=df[plan.date_column].dt.to_period("M").astype(str)
            group="_period"
            result["chart_type"]="line"; result["title"]=f"{agg.title()} by month"
        else: result["title"]=f"{agg.title()} of {plan.value_column or 'rows'} by {group}"
        if agg=="count":
            grouped=df.groupby(group,dropna=False).size().reset_index(name="value")
        else:
            df[plan.value_column]=pd.to_numeric(df[plan.value_column],errors="coerce")
            grouped=df.groupby(group,dropna=False)[plan.value_column].agg(agg).reset_index(name="value")
        grouped=grouped.sort_values("value",ascending=plan.sort=="asc").head(plan.limit)
        result["rows"]=[{ "label":str(r.iloc[0]), "value":_num(r["value"])} for _,r in grouped.iterrows()]
        result["columns"]=["label","value"]
        if plan.operation=="rank": result["chart_type"]="bar"
    elif plan.operation=="filter":
        result["rows"]=df.head(plan.limit).replace({np.nan:None}).to_dict(orient="records")
        result["columns"]=list(df.columns); result["chart_type"]="none"; result["title"]="Filtered records"
    # Deterministic insights: only derive from returned numeric values.
    vals=[r.get("value") for r in result["rows"] if isinstance(r.get("value"),(int,float)) and np.isfinite(r.get("value"))]
    if vals:
        result["metrics"].update({"highest":max(vals),"lowest":min(vals),"returned_points":len(vals)})
    return result

def _num(value):
    if pd.isna(value): return None
    return round(float(value),4)
