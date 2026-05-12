export const demoClinicalTimeline = [
  {
    type: "clinical",
    title: "Blood work needs follow-up",
    detail:
      "Recent blood work suggests your iron level and liver-related tests need another look. Voithos360 grouped the related results together so the next step is easier to understand.",
    source: "lab_interpretation",
  },
  {
    type: "clinical",
    title: "Imaging follow-up may be needed",
    detail:
      "A recent imaging report should be reviewed in plain English with your care team, especially if the report recommends follow-up or comparison with an older scan.",
    source: "imaging_interpretation",
  },
];

export const demoClinicalActions = [
  {
    title: "Ask which blood tests need to be repeated",
    detail:
      "Voithos360 grouped the lab results into one plain-English picture and prepared the question to ask your provider.",
    level: "soon",
    actionType: "lab/imaging",
    owner: "care team",
    status: "new",
    dueDate: "2026-05-15",
    foundFrom: "Voithos360 found this by reading recent lab results together instead of one test at a time.",
  },
  {
    title: "Review imaging follow-up instructions",
    detail:
      "Voithos360 found an imaging report that may need a plain-English explanation or follow-up plan.",
    level: "soon",
    actionType: "lab/imaging",
    owner: "care team",
    status: "new",
    dueDate: "2026-05-18",
    foundFrom: "Voithos360 found this from the radiology report impression and comparison section.",
  },
];

export function classifyImagingFinding({ findingClass = "", trend = "", urgency = "" } = {}) {
  return {
    findingClass,
    trend,
    urgency,
    patientFacing:
      "Voithos360 summarizes imaging reports in plain English and adds next steps when the report suggests follow-up, urgent review, or comparison with prior imaging.",
  };
}

export function buildClinicalInterpretationSummary() {
  return {
    confidenceScore: 0.72,
    evidenceScore: 0.68,
    rationale:
      "Demo interpretation combines lab trends, imaging report sections, comparison language, and whether follow-up is recommended. Rationale is stored for audit and quality review, not shown to the patient.",
  };
}
