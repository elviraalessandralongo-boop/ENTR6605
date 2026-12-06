// Choices offered in onboarding. Stored as plain text so the lists can change
// without a migration.

export const JOB_FUNCTIONS = [
  "Accounting & audit",
  "Administration",
  "Consulting",
  "Customer success",
  "Data & analytics",
  "Design",
  "Engineering & IT",
  "Executive leadership",
  "Finance & banking",
  "HR & people",
  "Insurance & risk",
  "Legal & compliance",
  "Marketing & comms",
  "Operations",
  "Product",
  "Real estate",
  "Research",
  "Sales & business development",
  "Other",
] as const;

export const NEIGHBOURHOODS = [
  "The Annex",
  "Bloor West Village",
  "Cabbagetown",
  "CityPlace",
  "Church-Wellesley",
  "Corktown",
  "The Danforth",
  "Distillery District",
  "Downtown core",
  "East York",
  "Etobicoke",
  "Fort York",
  "High Park",
  "The Junction",
  "Kensington Market",
  "King West",
  "Leslieville",
  "Liberty Village",
  "Little Italy",
  "Little Portugal",
  "Midtown (Yonge & Eglinton)",
  "North York",
  "Regent Park",
  "Riverdale",
  "Roncesvalles",
  "Scarborough",
  "St. Lawrence",
  "Trinity Bellwoods",
  "Yorkville",
  "Outside Toronto (GTA)",
] as const;

export const INTERESTS = [
  "Baking",
  "Board games",
  "Books",
  "Climbing",
  "Coffee",
  "Cooking",
  "Cycling",
  "Design",
  "Dogs",
  "Film",
  "Gardening",
  "Hiking",
  "History",
  "Languages",
  "Live music",
  "Parenting",
  "Photography",
  "Podcasts",
  "Running",
  "Science",
  "Tech",
  "Theatre",
  "Toronto sports",
  "Travel",
  "Volunteering",
  "Wine",
  "Yoga",
] as const;

export const MIN_INTERESTS = 3;
export const MAX_INTERESTS = 5;

const WEEKDAYS = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** ISO weekday (1 = Monday) to name. */
export function weekdayName(isoWeekday: number, short = false) {
  const name = WEEKDAYS[isoWeekday] ?? "";
  return short ? name.slice(0, 3) : name;
}

/** "15:00:00" -> "3pm", "10:30:00" -> "10:30am" */
export function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m ? `${hour}:${String(m).padStart(2, "0")}${suffix}` : `${hour}${suffix}`;
}
