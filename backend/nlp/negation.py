"""
Negation detection: look back ~25 characters before a match for cue words.
Returns True if the matched span appears to be negated.
"""

import re

# Negation cues — in order of specificity (longer first to avoid partial matches)
NEGATION_CUES = [
    "never had",
    "does not have",
    "does not",
    "did not",
    "do not",
    "without",
    "denies",
    "denied",
    "absent",
    "no h/o",
    "no history",
    "no h/o",
    "ruled out",
    "not",
    "no",
]

LOOKBACK_WINDOW = 30  # characters to look back before the match start


def is_negated(transcript: str, span_start: int) -> bool:
    """
    Returns True if the token at span_start appears to be negated.

    Strategy:
    - Extract the window of text immediately before span_start
    - Check if any negation cue appears in that window
    - Respect sentence boundaries (stop at '.' or ';')
    """
    window_start = max(0, span_start - LOOKBACK_WINDOW)
    window = transcript[window_start:span_start].lower()

    # Stop at sentence boundary (last '.', ';', or '?')
    for sep in [".", ";", "?", "!"]:
        idx = window.rfind(sep)
        if idx != -1:
            window = window[idx + 1 :]

    window = window.strip()

    for cue in NEGATION_CUES:
        if cue in window:
            return True

    return False
