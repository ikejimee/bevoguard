import re
from sqlalchemy import or_, and_, func
from sqlalchemy import case


def _tokenize(q):
    q = (q or "").strip()
    phrase = q.lower()
    terms = [t for t in re.split(r"\s+", phrase) if t]
    return phrase, terms

def apply_search(query, model, q, fields, weights=None):
    q = (q or "").strip()
    if not q:
        return query, fields

    phrase, terms = _tokenize(q)
    if weights is None:
        weights = {fields[0]: 3}
        if len(fields) > 1:
            weights[fields[1]] = 2
        for f in fields[2:]:
            weights[f] = 1

    # PHRASE search
    phrase_conditions = [getattr(model, f).ilike(f"%{phrase}%") for f in fields]
    phrase_q = query.filter(or_(*phrase_conditions))
    if phrase_q.first():
        ranked = phrase_q
    else:
        # AND search
        and_conditions = and_(*[
            or_(*[getattr(model, f).ilike(f"%{t}%") for f in fields])
            for t in terms
        ])
        and_q = query.filter(and_conditions)
        if and_q.count() > 0:
            ranked = and_q
        else:
            # OR search
            or_conditions = or_(*[
                getattr(model, f).ilike(f"%{t}%")
                for t in terms
                for f in fields
            ])
            ranked = query.filter(or_conditions)

    # Weighted score calculation
    score_expr = None
    for f in fields:
        for t in terms:
            expr = case(
                [(func.lower(getattr(model, f)).like(f"%{t}%"), weights.get(f, 1))],
                else_=0
            )
            score_expr = expr if score_expr is None else score_expr + expr
    ranked = ranked.order_by(score_expr.desc())
    return ranked, fields


def build_highlights(items, q, fields):
    phrase, terms = _tokenize(q)
    if not terms:
        return {}

    highlights = {}
    mark_re = re.compile("(" + "|".join(map(re.escape, terms)) + ")", re.IGNORECASE)

    def snippet(text):
        if not text:
            return None
        match = mark_re.search(text)
        if not match:
            return None
        start = max(0, match.start() - 40)
        end = min(len(text), match.end() + 40)
        region = text[start:end]
        return mark_re.sub(r"<mark>\1</mark>", region)

    for item in items:
        item_id = str(item.id)
        for field in fields:
            value = getattr(item, field, "")
            snip = snippet(str(value))
            if snip:
                highlights.setdefault(item_id, []).append({
                    "field": field,
                    "snippet": snip
                })

    return highlights
