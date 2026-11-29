# CareConnect Clinical Assessment & Triage Engine

## 1. Ethical Principles & Non-Diagnostic Guarantee

1. **Non-Diagnostic:** The CareConnect Assessment Engine provides preliminary, informational triage guidance only. It is **not** a diagnostic device, does not prescribe medications, and explicitly advises users to consult licensed medical practitioners.
2. **Deterministic & Transparent:** Clinical conclusions are generated from verifiable, peer-reviewed clinical rules rather than uninspected black-box statistical guesses.
3. **Emergency Escalation First:** If any red-flag emergency symptoms are reported, the engine halts standard multi-step delay and triggers immediate emergency guidance (Calling 112/108 and proceeding to the nearest emergency hospital).

---

## 2. Assessment Workflow

```mermaid
flowchart TD
    Start["User Submits Assessment Inputs"] --> Validate["Validate Input: Age, Symptoms, Duration, Severity"]
    Validate --> RedFlagCheck{"Any Emergency Red-Flag Symptoms Present?"}

    RedFlagCheck -- YES --> EmergencyOutput["🚨 URGENT EMERGENCY ESCALATION<br/>- Urgency: EMERGENCY<br/>- Display 112 / 108 Hotlines<br/>- Immediate Emergency ER Direction<br/>- Suppress Standard Self-Care advice"]
    
    RedFlagCheck -- NO --> RuleEvaluation["Evaluate Disease-Symptom Rule Matrix<br/>Compute Weighted Symptom Correlation"]
    
    RuleEvaluation --> ThresholdCheck{"Any condition match >= 35%?"}
    
    ThresholdCheck -- YES --> ConditionRanking["Rank Potential Conditions<br/>Generate Precautions & Warning Signs<br/>Determine Triage Level (Urgent / Routine / Self-Care)"]
    ThresholdCheck -- NO --> NonSpecificAdvice["Display Non-Specific Guidance<br/>Recommend In-Person General Physician Consultation"]
    
    ConditionRanking --> FacilityRecommendation["Recommend Relevant Facility Types & Specialist Disciplines"]
    NonSpecificAdvice --> FacilityRecommendation
    
    FacilityRecommendation --> FinalReport["Generate Structured Assessment Report & PDF"]
```

---

## 3. Emergency Red-Flag Trigger Matrix

The following clinical indicators trigger immediate **EMERGENCY** triage:

| Symptom Key | Clinical Presentation | Escalation Directive |
|---|---|---|
| `chest_pain_severe` | Crushing or heavy chest pressure, radiating to left arm or jaw | Suspected Acute Coronary Syndrome. Call 112 / 108 immediately. |
| `shortness_of_breath_acute` | Inability to complete a sentence, blue lips/fingertips, resting stridor | Acute Respiratory Distress. Seek immediate emergency room. |
| `stroke_symptoms` | Sudden facial drooping, arm weakness, slurred speech (FAST) | Suspected Stroke. Immediate hospital with CT/Neurology unit. |
| `hemoptysis` | Coughing up frank blood | Potential pulmonary emergency. Immediate evaluation. |
| `fever_stiff_neck` | High fever accompanied by neck rigidity or confusion | Suspected Meningitis / Encephalitis. Urgent emergency care. |
| `severe_abdominal_rigid` | Sudden agonizing abdominal pain with board-like rigidity | Suspected Peritonitis / Acute Abdomen. Immediate surgical evaluation. |

---

## 4. Scoring & Ranking Algorithm

For non-emergency presentations, the engine evaluates each disease $D$ in the curated database against the user's reported symptom set $U$:

$$Score(D) = \min\left(100, \frac{\sum_{s \in (U \cap S_D)} w_{s, D} \times M_{sev}(s) \times M_{prog}(s)}{\sum_{s \in S_D} w_{s, D}} \times 100\right)$$

Where:
- $S_D$ is the set of recognized symptoms for Disease $D$.
- $w_{s, D} \in [0.1, 1.0]$ is the clinical weight assigned to symptom $s$ for condition $D$.
- $M_{sev}(s) \in \{1.0 \text{ (mild)}, 1.15 \text{ (moderate)}, 1.30 \text{ (severe)}\}$.
- $M_{prog}(s) \in \{1.0 \text{ (improving/stable)}, 1.20 \text{ (worsening)}\}$.

### Match Confidence Categories
- **Score $\ge 70\%$:** Strong correlation with documented pattern.
- **Score $50\% - 69\%$:** Moderate correlation; several overlapping symptoms present.
- **Score $35\% - 49\%$:** Low-moderate correlation; possible differential condition to discuss.
- **Score $< 35\%$:** Filtered out to avoid confusing or misleading the user.

---

## 5. Triage Urgency Levels

1. **EMERGENCY:** High-risk red-flag detected. Immediate emergency room attendance or 112/108 call required.
2. **URGENT:** High severity, prolonged duration (>7 days worsening), or vulnerable age (<2 or >65 with fever). Consultation within 24 hours recommended.
3. **ROUTINE:** Moderate symptoms without red flags. Schedule an appointment with a clinic or relevant specialist.
4. **SELF_CARE:** Mild, short-duration common symptoms (e.g. mild cold). Hydration, rest, and monitoring for escalation recommended.
