"""
Core clinical NLP extraction pipeline.

Runs:
  1. Lexicon scan (case-insensitive substring search for each synonym)
  2. Negation detection (lookback window)
  3. Duration / onset-date parsing (lookahead window)
  4. Dose + frequency extraction (medications)
  5. Confidence scoring
  6. Deduplication (by canonical + span_start)
  7. Returns list of ExtractedFact dicts, sorted by span_start
"""

import re
from dataclasses import dataclass, field
from datetime import date
from typing import List, Optional

from .lexicon import LEXICON
from .negation import is_negated
from .duration_parser import parse_onset_date
from .confidence import compute_confidence


@dataclass
class ExtractedFact:
    type: str                    # symptom | medication | history
    value: str                   # canonical term
    evidence: str                # quoted source text (the matched synonym phrase)
    span_start: int
    span_end: int
    negated: bool
    onset_date: Optional[date]
    dose: Optional[str]
    frequency: Optional[str]
    confidence: float

    def to_dict(self):
        return {
            "type": self.type,
            "value": self.value,
            "evidence": self.evidence,
            "span_start": self.span_start,
            "span_end": self.span_end,
            "negated": self.negated,
            "onset_date": self.onset_date.isoformat() if self.onset_date else None,
            "dose": self.dose,
            "frequency": self.frequency,
            "confidence": self.confidence,
            "status": "pending",
        }


def _extract_dose(text_after: str, pattern: Optional[str]) -> Optional[str]:
    """Extract a dose string from the text following the match."""
    if not pattern:
        return None
    m = re.search(pattern, text_after[:80], re.IGNORECASE)
    return m.group(0).strip() if m else None


def _extract_frequency(text_after: str, pattern: Optional[str]) -> Optional[str]:
    """Extract a frequency string from the text following the match."""
    if not pattern:
        return None
    m = re.search(pattern, text_after[:120], re.IGNORECASE)
    return m.group(0).strip() if m else None


def _is_word_boundary(transcript: str, start: int, end: int) -> bool:
    """
    Returns True if the match is surrounded by word boundaries (not inside another word).
    This determines the 'exact_match' flag for confidence scoring.
    """
    before = transcript[start - 1] if start > 0 else " "
    after = transcript[end] if end < len(transcript) else " "
    return not (before.isalnum() or after.isalnum())


def extract(transcript: str, reference_date: date) -> List[ExtractedFact]:
    """
    Main extraction function.
    
    Parameters
    ----------
    transcript:      raw patient transcript string
    reference_date:  the "today" date used to resolve relative durations

    Returns
    -------
    List of ExtractedFact objects, deduplicated and sorted by span_start.
    """
    results: List[ExtractedFact] = []
    seen: set = set()   # (canonical, span_start) deduplication key

    lower_transcript = transcript.lower()

    for entry in LEXICON:
        canonical = entry["canonical"]
        category = entry["category"]
        dose_pat = entry.get("dose_pattern")
        freq_pat = entry.get("freq_pattern")

        for synonym in entry["synonyms"]:
            syn_lower = synonym.lower()
            start = 0

            while True:
                idx = lower_transcript.find(syn_lower, start)
                if idx == -1:
                    break

                span_start = idx
                span_end = idx + len(synonym)
                dedup_key = (canonical, span_start)

                if dedup_key not in seen:
                    seen.add(dedup_key)

                    evidence = transcript[span_start:span_end]
                    negated = is_negated(transcript, span_start)
                    onset_date = parse_onset_date(transcript, span_end, reference_date)
                    text_after = transcript[span_end:]

                    dose = _extract_dose(text_after, dose_pat) if category == "medication" else None
                    frequency = _extract_frequency(text_after, freq_pat) if category == "medication" else None

                    exact_match = _is_word_boundary(transcript, span_start, span_end)
                    confidence = compute_confidence(
                        negated=negated,
                        exact_match=exact_match,
                        has_onset_date=onset_date is not None,
                    )

                    results.append(ExtractedFact(
                        type=category,
                        value=canonical,
                        evidence=evidence,
                        span_start=span_start,
                        span_end=span_end,
                        negated=negated,
                        onset_date=onset_date,
                        dose=dose,
                        frequency=frequency,
                        confidence=confidence,
                    ))

                start = idx + 1  # advance past this occurrence

    # Sort by position in transcript
    results.sort(key=lambda f: f.span_start)
    return results


def compose_story(facts: List[dict], patient_name: str) -> str:
    """
    Compose a natural-language verified patient story from approved facts only.
    Input: list of Fact ORM dicts/objects with status == 'approved'.
    """
    positive_symptoms = [
        f for f in facts
        if f["type"] == "symptom" and not f["negated"]
    ]
    denied_symptoms = [
        f for f in facts
        if f["type"] == "symptom" and f["negated"]
    ]
    history = [f for f in facts if f["type"] == "history"]
    medications = [f for f in facts if f["type"] == "medication"]

    parts = []

    # Chief complaints
    if positive_symptoms:
        symptom_strs = []
        for s in positive_symptoms:
            entry = s["value"]
            if s.get("onset_date"):
                entry += f" (onset: {s['onset_date']})"
            symptom_strs.append(entry)
        parts.append(f"Patient {patient_name} presents with {', '.join(symptom_strs)}.")

    # Denied symptoms
    if denied_symptoms:
        denied_strs = [s["value"] for s in denied_symptoms]
        parts.append(f"Patient denies {', '.join(denied_strs)}.")

    # History
    if history:
        hist_strs = [h["value"] for h in history]
        parts.append(f"Relevant medical history includes: {', '.join(hist_strs)}.")

    # Medications
    if medications:
        med_strs = []
        for m in medications:
            entry = m["value"]
            if m.get("dose"):
                entry += f" {m['dose']}"
            if m.get("frequency"):
                entry += f" {m['frequency']}"
            med_strs.append(entry)
        parts.append(f"Current medications: {', '.join(med_strs)}.")

    if not parts:
        return f"Patient {patient_name} — no approved findings."

    return " ".join(parts)
