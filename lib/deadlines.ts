export const TODAY = "2027-01-11";

const workingDaysByService = {
  POLICE_CERT: 10,
  APOSTILLE: 7,
  FINGERPRINT: 3,
};

type Service = keyof typeof workingDaysByService;

// Use UTC throughout so the computer's timezone cannot change the calendar day.
function parseDate(value: string): Date {
  const date = new Date(value + "T00:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new RangeError(`Invalid calendar date: ${value}`);
  }
  return date;
}

export function addWorkingDays(start: string, days: number): string {
  if (!Number.isSafeInteger(days) || days < 0) {
    throw new RangeError("Expected a non-negative whole number of working days");
  }

  const date = parseDate(start);
  while (days > 0) {
    // Advance first because the day of receipt never counts.
    date.setUTCDate(date.getUTCDate() + 1);
    const weekday = date.getUTCDay();
    if (weekday !== 0 && weekday !== 6) days--;
  }
  return date.toISOString().slice(0, 10);
}

export function dueDate(receivedOn: string, service: Service): string {
  return addWorkingDays(receivedOn, workingDaysByService[service]);
}

export function deadlineStatus(due: string, stage: string, today: string = TODAY) {
  parseDate(due);
  const riskWindowEnd = addWorkingDays(today, 2);

  // Valid YYYY-MM-DD strings sort in calendar order. Holds keep the same deadline.
  if (stage === "DELIVERED") return null;
  if (due < today) return "late";
  if (due <= riskWindowEnd) return "at risk";
  return null;
}
