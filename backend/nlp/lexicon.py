"""
Clinical lexicon: canonical terms → synonym lists.
Three categories: symptom, medication, history.

Each entry:
  canonical (str): the standardised term stored in the Fact.value
  synonyms (list[str]): substrings to match in the transcript (case-insensitive)
  category (str): "symptom" | "medication" | "history"
  dose_pattern (str | None): regex hint for extracting dose (medications only)
  freq_pattern (str | None): regex hint for frequency (medications only)
"""

from typing import TypedDict, Optional, List

class LexiconEntry(TypedDict):
    canonical: str
    synonyms: List[str]
    category: str
    dose_pattern: Optional[str]
    freq_pattern: Optional[str]


LEXICON: List[LexiconEntry] = [
    # ── SYMPTOMS ──────────────────────────────────────────────────────────
    {
        "canonical": "Fever",
        "synonyms": ["fever", "high temperature", "pyrexia", "febrile", "temperature", "bukhaar"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Headache",
        "synonyms": ["headache", "head pain", "head ache", "cephalgia", "migraine", "sir dard"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Cough",
        "synonyms": ["cough", "coughing", "dry cough", "wet cough", "productive cough", "khasi"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Chest Pain",
        "synonyms": [
            "chest pain", "chest discomfort", "chest tightness", "chest pressure",
            "heart pain", "cardiac pain", "angina", "seene mein dard"
        ],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Nausea",
        "synonyms": ["nausea", "nauseated", "feel like vomiting", "queasy", "nauseous", "ji machlana"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Vomiting",
        "synonyms": ["vomiting", "vomit", "throwing up", "puking", "emesis", "ulti"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Breathlessness",
        "synonyms": [
            "breathlessness", "shortness of breath", "difficulty breathing", "dyspnea",
            "breathless", "can't breathe", "saans lene mein takleef"
        ],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Fatigue",
        "synonyms": ["fatigue", "tiredness", "tired", "weakness", "exhaustion", "exhausted", "lethargy", "kamzori"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Diarrhea",
        "synonyms": ["diarrhea", "diarrhoea", "loose motions", "loose stools", "watery stools", "dast"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Abdominal Pain",
        "synonyms": [
            "abdominal pain", "stomach pain", "stomach ache", "belly pain",
            "tummy ache", "abdomen pain", "pet mein dard"
        ],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Dizziness",
        "synonyms": ["dizziness", "dizzy", "vertigo", "lightheaded", "light headed", "giddiness", "chakkar"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Sore Throat",
        "synonyms": ["sore throat", "throat pain", "throat ache", "pharyngitis", "gale mein dard"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Skin Rash",
        "synonyms": ["rash", "skin rash", "hives", "urticaria", "itching", "itchy skin", "eruption"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Joint Pain",
        "synonyms": ["joint pain", "arthralgia", "joint ache", "knee pain", "knee ache", "jodo mein dard"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Back Pain",
        "synonyms": ["back pain", "backache", "back ache", "lumbar pain", "lower back pain", "kamar dard"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Loss of Appetite",
        "synonyms": ["loss of appetite", "no appetite", "not eating", "anorexia", "bhook nahi"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Swelling",
        "synonyms": ["swelling", "swollen", "edema", "oedema", "puffiness", "bloating"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Runny Nose",
        "synonyms": ["runny nose", "nasal discharge", "rhinorrhea", "naak behna"],
        "category": "symptom",
        "dose_pattern": None,
        "freq_pattern": None,
    },

    # ── MEDICATIONS ───────────────────────────────────────────────────────
    {
        "canonical": "Paracetamol",
        "synonyms": ["paracetamol", "acetaminophen", "crocin", "dolo", "tylenol", "p 500"],
        "category": "medication",
        "dose_pattern": r"(\d+(?:\.\d+)?\s*(?:mg|g|ml))",
        "freq_pattern": r"(once|twice|thrice|\d+\s*times?)\s*(a\s*day|daily|per\s*day|at\s*night|morning|evening)",
    },
    {
        "canonical": "Ibuprofen",
        "synonyms": ["ibuprofen", "brufen", "advil", "nurofen", "combiflam"],
        "category": "medication",
        "dose_pattern": r"(\d+(?:\.\d+)?\s*(?:mg|g|ml))",
        "freq_pattern": r"(once|twice|thrice|\d+\s*times?)\s*(a\s*day|daily|per\s*day|at\s*night|morning|evening)",
    },
    {
        "canonical": "Metformin",
        "synonyms": ["metformin", "glucophage", "glycomet", "met 500"],
        "category": "medication",
        "dose_pattern": r"(\d+(?:\.\d+)?\s*(?:mg|g))",
        "freq_pattern": r"(once|twice|thrice|\d+\s*times?)\s*(a\s*day|daily|per\s*day|morning|evening)",
    },
    {
        "canonical": "Aspirin",
        "synonyms": ["aspirin", "ecosprin", "disprin"],
        "category": "medication",
        "dose_pattern": r"(\d+(?:\.\d+)?\s*(?:mg|g))",
        "freq_pattern": r"(once|twice|thrice|\d+\s*times?)\s*(a\s*day|daily|per\s*day)",
    },
    {
        "canonical": "Amlodipine",
        "synonyms": ["amlodipine", "norvasc", "amlong", "stamlo"],
        "category": "medication",
        "dose_pattern": r"(\d+(?:\.\d+)?\s*(?:mg))",
        "freq_pattern": r"(once|twice|\d+\s*times?)\s*(a\s*day|daily|per\s*day|morning|evening)",
    },
    {
        "canonical": "Atorvastatin",
        "synonyms": ["atorvastatin", "lipitor", "atorva", "tonact"],
        "category": "medication",
        "dose_pattern": r"(\d+(?:\.\d+)?\s*(?:mg))",
        "freq_pattern": r"(once|at\s*night|bedtime|morning)",
    },
    {
        "canonical": "Omeprazole",
        "synonyms": ["omeprazole", "omez", "prilosec", "pantoprazole", "pan 40"],
        "category": "medication",
        "dose_pattern": r"(\d+(?:\.\d+)?\s*(?:mg))",
        "freq_pattern": r"(once|twice|before\s*meals?|morning|evening)",
    },
    {
        "canonical": "Cetirizine",
        "synonyms": ["cetirizine", "zyrtec", "alerid", "cetzine"],
        "category": "medication",
        "dose_pattern": r"(\d+(?:\.\d+)?\s*(?:mg))",
        "freq_pattern": r"(once|at\s*night|bedtime|morning)",
    },
    {
        "canonical": "Azithromycin",
        "synonyms": ["azithromycin", "zithromax", "azee", "azithral", "z-pak"],
        "category": "medication",
        "dose_pattern": r"(\d+(?:\.\d+)?\s*(?:mg|g))",
        "freq_pattern": r"(once\s*daily|\d+\s*times?)\s*(a\s*day|daily|per\s*day)?",
    },
    {
        "canonical": "Insulin",
        "synonyms": ["insulin", "actrapid", "lantus", "humulin", "mixtard"],
        "category": "medication",
        "dose_pattern": r"(\d+\s*(?:units?|IU))",
        "freq_pattern": r"(morning|evening|bedtime|twice|once|before\s*meals?)",
    },

    # ── HISTORY ───────────────────────────────────────────────────────────
    {
        "canonical": "Diabetes Mellitus",
        "synonyms": ["diabetes", "diabetic", "sugar", "blood sugar", "type 2 diabetes", "type 1 diabetes", "madhumeha"],
        "category": "history",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Hypertension",
        "synonyms": [
            "hypertension", "high blood pressure", "hbp", "blood pressure",
            "bp high", "elevated bp", "uchha bp"
        ],
        "category": "history",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Asthma",
        "synonyms": ["asthma", "asthmatic", "bronchial asthma", "daama"],
        "category": "history",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Coronary Artery Disease",
        "synonyms": [
            "heart disease", "coronary artery disease", "cad", "heart attack",
            "myocardial infarction", "mi", "angina", "ischemic heart disease"
        ],
        "category": "history",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Thyroid Disorder",
        "synonyms": [
            "thyroid", "hypothyroidism", "hyperthyroidism", "thyroid problem",
            "underactive thyroid", "overactive thyroid"
        ],
        "category": "history",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Chronic Kidney Disease",
        "synonyms": ["kidney disease", "ckd", "chronic kidney", "renal disease", "kidney problem"],
        "category": "history",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "COPD",
        "synonyms": ["copd", "chronic obstructive pulmonary disease", "emphysema", "chronic bronchitis"],
        "category": "history",
        "dose_pattern": None,
        "freq_pattern": None,
    },
    {
        "canonical": "Allergies",
        "synonyms": ["allergy", "allergies", "allergic", "atopy", "hay fever"],
        "category": "history",
        "dose_pattern": None,
        "freq_pattern": None,
    },
]
