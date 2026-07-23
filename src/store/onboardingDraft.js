const DRAFT_KEY = "signn.onboarding.draft";

/** Autosaves the step-1 clinic form to localStorage before a clinic row
 * exists on the backend (once created, the clinic_id in the URL is the
 * resume mechanism — see OnboardingLayout/DashboardPage). Plain functions,
 * not a React context: the form owns when to read/write it. */
export function saveDraft(values) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ values, savedAt: new Date().toISOString() }));
  } catch {
    // localStorage unavailable (private mode, quota) — draft save is best-effort
  }
}

export function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}
