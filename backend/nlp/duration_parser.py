"""
Duration parser: resolve relative time expressions in text following a symptom
mention into actual onset dates relative to a reference date.

Examples:
  "for 3 days"        -> reference_date - 3 days
  "for two weeks"     -> reference_date - 14 days
  "since yesterday"   -> reference_date - 1 day
  "since last week"   -> reference_date - 7 days
  "since last month"  -> reference_date - 30 days
  "2 months ago"      -> reference_date - 60 days
  "for a week"        -> reference_date - 7 days
"""

import re
from datetime import date, timedelta
from typing import Optional

# Lookahead window: characters after the symptom match to scan for duration
LOOKAHEAD_WINDOW = 60

WORD_TO_NUMBER = {
    "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
    "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10,
    "a": 1, "an": 1, "half": 0,
}

UNIT_TO_DAYS = {
    "day": 1, "days": 1,
    "week": 7, "weeks": 7,
    "month": 30, "months": 30,
    "year": 365, "years": 365,
}

# Ordered list of (pattern, extractor_fn) tuples
# Each extractor_fn receives the match object + reference_date -> date
PATTERNS = [
    # "for N (unit)(s)" / "past N (unit)(s)"
    (
        re.compile(
            r"\b(?:for|past|last)\s+(\w+|\d+)\s+(day|days|week|weeks|month|months|year|years)\b",
            re.IGNORECASE,
        ),
        lambda m, ref: _subtract(ref, m.group(1), m.group(2)),
    ),
    # "N (unit)(s) ago"
    (
        re.compile(
            r"\b(\w+|\d+)\s+(day|days|week|weeks|month|months|year|years)\s+ago\b",
            re.IGNORECASE,
        ),
        lambda m, ref: _subtract(ref, m.group(1), m.group(2)),
    ),
    # "since yesterday"
    (
        re.compile(r"\bsince\s+yesterday\b", re.IGNORECASE),
        lambda m, ref: ref - timedelta(days=1),
    ),
    # "since last week"
    (
        re.compile(r"\bsince\s+last\s+week\b", re.IGNORECASE),
        lambda m, ref: ref - timedelta(days=7),
    ),
    # "since last month"
    (
        re.compile(r"\bsince\s+last\s+month\b", re.IGNORECASE),
        lambda m, ref: ref - timedelta(days=30),
    ),
    # "since last year"
    (
        re.compile(r"\bsince\s+last\s+year\b", re.IGNORECASE),
        lambda m, ref: ref - timedelta(days=365),
    ),
    # "since morning" / "since today"
    (
        re.compile(r"\bsince\s+(?:this\s+)?morning\b|\bsince\s+today\b", re.IGNORECASE),
        lambda m, ref: ref,
    ),
    # "yesterday"
    (
        re.compile(r"\byesterday\b", re.IGNORECASE),
        lambda m, ref: ref - timedelta(days=1),
    ),
    # "today"
    (
        re.compile(r"\btoday\b", re.IGNORECASE),
        lambda m, ref: ref,
    ),
]


def _subtract(ref: date, qty_str: str, unit: str) -> date:
    qty_str = qty_str.lower()
    qty = WORD_TO_NUMBER.get(qty_str)
    if qty is None:
        try:
            qty = float(qty_str)
        except ValueError:
            qty = 1
    days = int(qty * UNIT_TO_DAYS.get(unit.lower(), 1))
    return ref - timedelta(days=days)


def parse_onset_date(transcript: str, span_end: int, reference_date: date) -> Optional[date]:
    """
    Scan LOOKAHEAD_WINDOW characters after span_end for duration expressions.
    Returns the resolved onset date or None if no expression found.
    """
    window = transcript[span_end: span_end + LOOKAHEAD_WINDOW]

    for pattern, extractor in PATTERNS:
        m = pattern.search(window)
        if m:
            try:
                return extractor(m, reference_date)
            except Exception:
                return None

    return None
