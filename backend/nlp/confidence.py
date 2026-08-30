"""
Confidence scoring for extracted facts.

Score formula (from spec):
  score = negated ? 0.35
        : (exact_match ? 0.85 : 0.60) + (has_onset_date ? 0.10 : 0)
  capped at 0.98

Confidence bands:
  >= 0.75  -> "HIGH"
  0.50-0.74 -> "NEEDS_REVIEW"
  < 0.50   -> "LOW_CONFIDENCE"
"""

from typing import Literal

ConfidenceBand = Literal["HIGH", "NEEDS_REVIEW", "LOW_CONFIDENCE"]


def compute_confidence(
    *,
    negated: bool,
    exact_match: bool,
    has_onset_date: bool,
) -> float:
    """
    Returns a confidence score in [0, 0.98].

    Parameters
    ----------
    negated:       fact was found in a negation context
    exact_match:   the synonym matched exactly (not a substring of a longer word)
    has_onset_date: a duration expression was resolved to an onset date
    """
    if negated:
        return 0.35

    base = 0.85 if exact_match else 0.60
    bonus = 0.10 if has_onset_date else 0.0
    return min(0.98, base + bonus)


def get_band(confidence: float) -> ConfidenceBand:
    """Map a float confidence score to a visible band label."""
    if confidence >= 0.75:
        return "HIGH"
    elif confidence >= 0.50:
        return "NEEDS_REVIEW"
    else:
        return "LOW_CONFIDENCE"
