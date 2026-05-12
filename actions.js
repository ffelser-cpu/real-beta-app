export const openActionTypes = [
  { type: "appointment", example: "Schedule visit" },
  { type: "insurance", example: "Follow up on prior authorization or other insurance-related issue" },
  { type: "claim", example: "Appeal denied claim" },
  { type: "medication refill", example: "Refill prescription" },
  { type: "records", example: "Send records to specialist" },
  { type: "lab/imaging", example: "Complete bloodwork" },
  { type: "care team message", example: "Message provider" },
  { type: "cost", example: "Find lower-cost option" },
  { type: "caregiver", example: "Assign caregiver task" },
];

export const openActionStatuses = ["new", "in progress", "waiting on user", "waiting on provider", "waiting on payer"];
export const closedActionStatuses = ["completed", "cancelled", "resolved", "duplicate"];

export const demoDetectedActions = [
  {
    title: "Book both specialist visits and ask what to do first",
    detail: "Ask which specialist should be scheduled first and what needs to happen before the visit.",
    level: "urgent",
    actionType: "appointment",
    owner: "patient",
    status: "new",
    dueDate: "2026-05-13",
    foundFrom: "Voithos360 found this by comparing the referral plan with upcoming scheduled visits.",
  },
  {
    title: "Get repeat blood work at an in-network lab",
    detail: "Voithos360 can help prepare the lab call and track the result.",
    level: "soon",
    actionType: "lab/imaging",
    owner: "care team",
    status: "waiting on user",
    dueDate: "2026-05-15",
    foundFrom: "Voithos360 found this in the recent lab follow-up plan.",
  },
  {
    title: "Share the visit plan with your caregiver",
    detail: "A plain-English update can be reviewed before it is sent.",
    level: "normal",
    actionType: "caregiver",
    owner: "patient",
    status: "new",
    dueDate: "2026-05-16",
    foundFrom: "Voithos360 found this from the visit plan and caregiver permissions.",
  },
];

export const demoHealthGaps = [
  "Referral status needs confirmation.",
  "Recent lab follow-up needs a clear next step.",
  "Insurance coverage should be checked before scheduling.",
];

export function buildActionHelpSummary(action = {}) {
  const actionType = String(action.actionType || "").toLowerCase();

  const summaries = {
    appointment: {
      title: "Voithos360 prepared the scheduling step.",
      steps: [
        "Found the provider or referral owner.",
        "Prepared the call or portal message with the reason for the visit.",
        "Pulled the questions to ask before choosing the appointment date.",
      ],
      next: "Ready for you to approve the scheduling message or place the call.",
    },
    insurance: {
      title: "Voithos360 prepared the insurance follow-up.",
      steps: [
        "Identified the plan question or approval issue.",
        "Prepared a plain-English benefits message.",
        "Listed what to ask about coverage, authorization, and patient cost.",
      ],
      next: "Ready for you to approve the insurance message.",
    },
    claim: {
      title: "Voithos360 prepared the claim appeal step.",
      steps: [
        "Flagged the denial or claim issue.",
        "Drafted the appeal question in plain English.",
        "Listed the documents that may be needed to support the appeal.",
      ],
      next: "Ready for you to review before sending or escalating.",
    },
    "medication refill": {
      title: "Voithos360 prepared the refill request.",
      steps: [
        "Checked for likely refill blockers.",
        "Prepared a provider message asking what is needed.",
        "Added safety checks or lab requirements when relevant.",
      ],
      next: "Ready for you to approve the refill message.",
    },
    records: {
      title: "Voithos360 prepared the records request.",
      steps: [
        "Identified which record or report is needed.",
        "Prepared the request for the sending office.",
        "Added the receiving provider or specialist as the destination.",
      ],
      next: "Ready for you to approve the records request.",
    },
    "lab/imaging": {
      title: "Voithos360 prepared the lab or imaging next step.",
      steps: [
        "Identified the test or result that needs follow-up.",
        "Prepared the lab call or portal message.",
        "Checked whether scheduling or an order confirmation is needed.",
      ],
      next: "Ready for you to approve the lab follow-up.",
    },
    "care team message": {
      title: "Voithos360 drafted the provider message.",
      steps: [
        "Turned the issue into a short plain-English message.",
        "Included the key question and requested next step.",
        "Marked who should respond.",
      ],
      next: "Ready for you to review and send.",
    },
    cost: {
      title: "Voithos360 prepared the cost check.",
      steps: [
        "Identified the lower-cost question.",
        "Prepared the benefits or provider cost message.",
        "Flagged in-network and out-of-network questions.",
      ],
      next: "Ready for you to approve the cost check.",
    },
    caregiver: {
      title: "Voithos360 drafted the caregiver update.",
      steps: [
        "Summarized what changed in plain English.",
        "Listed what needs to be scheduled or watched.",
        "Prepared the update for the caregiver you named.",
      ],
      next: "Ready for you to approve before sharing.",
    },
  };

  return summaries[actionType] || {
    title: "Voithos360 prepared the next step.",
    steps: [
      "Reviewed the action details.",
      "Identified who likely needs to act.",
      "Prepared the next message, call script, or advocacy request.",
    ],
    next: "Ready for you to review.",
  };
}

export function isOpenAction(action) {
  return openActionStatuses.includes(String(action.status || "").toLowerCase());
}

export function buildActionCounts(actions = demoDetectedActions) {
  const openActions = actions.filter(isOpenAction);
  const closedCount = actions.length - openActions.length;

  return {
    openCount: openActions.length,
    closedCount,
    categoryCounts: openActions.reduce((counts, action) => {
      const key = action.actionType || "other";
      return { ...counts, [key]: (counts[key] || 0) + 1 };
    }, {}),
  };
}

export function buildDemoActionDetectionRun(actions = demoDetectedActions) {
  const counts = buildActionCounts(actions);

  return {
    totalPulled: actions.length + 3,
    openCount: counts.openCount,
    closedCount: counts.closedCount,
    excludedCount: 3,
    groupedCount: actions.length,
    sourceInputs: {
      tasks: "Mocked until EHR and care-plan APIs are connected",
      messages: "Mocked until portal messages are connected",
      forms: "Mocked until forms are connected",
      claims: "Mocked until payer data is connected",
      appointments: "Mocked until appointment feeds are connected",
      visitRecording: "Mocked until Visit Copilot extraction is connected",
    },
    categoryCounts: counts.categoryCounts,
    algorithmVersion: "open-action-detection-v1",
  };
}

export function daysUntilNextVisit(appointmentDate = "2026-05-13") {
  const today = new Date();
  const target = new Date(`${appointmentDate}T00:00:00`);
  const diffMs = target.getTime() - today.setHours(0, 0, 0, 0);
  const days = Math.max(Math.ceil(diffMs / 86400000), 0);
  return `${days}d`;
}
