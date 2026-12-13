from analytics.engine import execute
from analytics.insights import generate_insights

def test_group_rank_is_deterministic():
    rows=[{"team":"A","sales":10},{"team":"A","sales":20},{"team":"B","sales":15}]
    plan={"operation":"rank","value_column":"sales","group_by":"team","aggregation":"sum","sort":"desc","limit":5}
    result=execute(rows,plan)
    assert result["rows"][0] == {"label":"A","value":30.0}

def test_unknown_column_rejected():
    try:
        execute([{"x":1}],{"operation":"aggregate","value_column":"secret","aggregation":"sum","sort":"desc","limit":5})
        assert False
    except ValueError:
        assert True

def test_insights_are_based_on_values():
    out=generate_insights({"rows":[{"value":2},{"value":8},{"value":4}]})
    assert "Highest returned value: 8" in out[0]
