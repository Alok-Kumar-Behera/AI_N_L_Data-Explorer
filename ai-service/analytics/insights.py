import numpy as np
def generate_insights(result: dict) -> list[str]:
    rows=result.get("rows",[])
    vals=[r.get("value") for r in rows if isinstance(r.get("value"),(int,float)) and np.isfinite(r.get("value"))]
    if not vals: return ["No numeric series was produced for this question."]
    out=[f"Highest returned value: {max(vals):,.4g}.",f"Lowest returned value: {min(vals):,.4g}."]
    if len(vals)>=3:
        q1,q3=np.percentile(vals,[25,75]); iqr=q3-q1
        anomalies=[v for v in vals if v<q1-1.5*iqr or v>q3+1.5*iqr]
        out.append(f"Potential statistical outliers in returned values: {len(anomalies)} (IQR rule).")
    return out
