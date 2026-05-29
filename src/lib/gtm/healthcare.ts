export function scoreHealthcareLead(input: {
  headline: string;
  company: string;
}) {
  const text = `${input.headline} ${input.company}`.toLowerCase();

  const icpSignals = [
    "clinic",
    "hospital",
    "health",
    "care",
    "telehealth",
    "healthtech",
    "provider",
    "med",
  ];
  const powerSignals = ["founder", "ceo", "coo", "director", "vp", "head"];
  const needSignals = ["growth", "operations", "revenue", "patient", "access", "outreach", "automation"];
  const negativeSignals = ["student", "intern", "recruiter", "job seeker"];

  const icp = icpSignals.some((s) => text.includes(s)) ? 4 : 1;
  const power = powerSignals.some((s) => text.includes(s)) ? 2 : 0;
  const need = needSignals.filter((s) => text.includes(s)).length >= 2 ? 3 : 1;
  const risk = negativeSignals.some((s) => text.includes(s)) ? -3 : 1;

  const raw = icp + power + need + risk;
  const score = Math.max(1, Math.min(10, raw));

  return {
    score,
    qualified: score >= 7,
  };
}

export function personalizeHealthcareMessage(input: {
  fullName: string;
  company: string;
  headline: string;
}) {
  const firstName = input.fullName.split(" ")[0] || "there";
  return `Hey ${firstName}, noticed your work at ${input.company}. I help healthcare teams turn LinkedIn engagement into qualified pipeline without manual follow-ups. If useful, I can share the exact workflow in 2 minutes.`;
}
