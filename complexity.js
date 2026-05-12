export const complexityWeights = {
  clinicalBurden: 0.25,
  careCoordinationBurden: 0.25,
  insuranceAdminBurden: 0.2,
  medicationBurden: 0.1,
  socialAccessBarriers: 0.1,
  caregiverBurden: 0.1,
};

export const demoComplexityInputs = {
  activeConditions: 3,
  medications: 6,
  specialists: 3,
  recentEmergencyOrHospitalVisits: 0,
  activePriorAuthorization: true,
  claimDenial: false,
  missedAppointment: false,
  caregiverInvolved: true,
  transportationOrAccessBarrier: false,
  costConcern: true,
  patientConfusionOrRepeatedQuestions: true,
  openCareGaps: 3,
  unresolvedTasks: 4,
};

export function classifyComplexity(score) {
  if (score >= 75) {
    return {
      label: "Very High Complexity",
      color: "red",
      recommendedSupportLevel: "High-touch navigation with urgent follow-up and caregiver alignment",
    };
  }

  if (score >= 50) {
    return {
      label: "High Complexity",
      color: "light red",
      recommendedSupportLevel: "Active navigation, task tracking, and help closing care gaps",
    };
  }

  if (score >= 25) {
    return {
      label: "Moderate Complexity",
      color: "yellow",
      recommendedSupportLevel: "Reminders, appointment preparation, and light coordination support",
    };
  }

  return {
    label: "Low Complexity",
    color: "green",
    recommendedSupportLevel: "Routine reminders and simple self-service support",
  };
}

export function scoreCareComplexity(inputs = demoComplexityInputs) {
  const documentationPoints = [
    { key: "activeConditions", points: inputs.activeConditions >= 3 ? 10 : 0, driver: "3 or more active conditions" },
    { key: "medications", points: inputs.medications >= 5 ? 10 : 0, driver: "5 or more medications" },
    { key: "activePriorAuthorization", points: inputs.activePriorAuthorization ? 15 : 0, driver: "Active prior authorization" },
    { key: "claimDenial", points: inputs.claimDenial ? 15 : 0, driver: "Claim denial" },
    { key: "specialists", points: inputs.specialists >= 3 ? 10 : 0, driver: "3 or more specialists" },
    { key: "missedAppointment", points: inputs.missedAppointment ? 10 : 0, driver: "Missed appointment" },
    { key: "caregiverInvolved", points: inputs.caregiverInvolved ? 10 : 0, driver: "Caregiver involved" },
    { key: "openCareGaps", points: inputs.openCareGaps > 0 ? 10 : 0, driver: "Open care gap" },
    { key: "costConcern", points: inputs.costConcern ? 10 : 0, driver: "Cost concern" },
  ];

  const rawDocumentationScore = documentationPoints.reduce((total, item) => total + item.points, 0);
  const score = Math.min(rawDocumentationScore, 100);
  const classification = classifyComplexity(score);

  const domainScores = {
    clinicalBurden: Math.min((inputs.activeConditions || 0) * 8 + (inputs.recentEmergencyOrHospitalVisits || 0) * 8, 25),
    careCoordinationBurden: Math.min((inputs.specialists || 0) * 6 + (inputs.unresolvedTasks || 0) * 2 + (inputs.openCareGaps || 0) * 2, 25),
    insuranceAdminBurden: Math.min((inputs.activePriorAuthorization ? 10 : 0) + (inputs.claimDenial ? 10 : 0) + (inputs.costConcern ? 5 : 0), 20),
    medicationBurden: Math.min((inputs.medications || 0) * 2, 10),
    socialAccessBarriers: Math.min((inputs.transportationOrAccessBarrier ? 7 : 0) + (inputs.costConcern ? 3 : 0), 10),
    caregiverBurden: Math.min((inputs.caregiverInvolved ? 6 : 0) + (inputs.patientConfusionOrRepeatedQuestions ? 4 : 0), 10),
  };

  const topDrivers = documentationPoints
    .filter((item) => item.points > 0)
    .sort((a, b) => b.points - a.points)
    .slice(0, 4)
    .map((item) => item.driver);

  return {
    score,
    label: classification.label,
    color: classification.color,
    confidenceScore: 0.72,
    recommendedSupportLevel: classification.recommendedSupportLevel,
    topDrivers,
    scoringInputs: inputs,
    domainScores,
    algorithmVersion: "care-complexity-v1",
  };
}

export function buildDemoOverviewSummary(firstName = "This patient") {
  return `${firstName} has several active health needs, including repeat blood work, specialist referrals, medication follow-up, and insurance questions. Voithos360 is tracking the most important next steps so appointments, lab work, coverage checks, and caregiver updates do not get missed.`;
}
