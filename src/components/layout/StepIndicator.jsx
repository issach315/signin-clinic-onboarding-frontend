const STEPS = ["Facility details", "Staff logins", "Go live", "Installation"];

export function StepIndicator({ current }) {
  return (
    <div>
      <div className="flex justify-between items-baseline mb-[7px]">
        <span className="text-xs font-bold text-ink-3 tracking-wide uppercase">
          Step {current} of {STEPS.length} · {STEPS[current - 1]}
        </span>
        <span className="text-xs text-ink-3">
          {STEPS.filter((_, i) => i + 1 !== current).join(" → ")}
        </span>
      </div>
      <div className="steps">
        {STEPS.map((_, i) => (
          <div key={i} className={`sbar ${i < current ? "on" : ""}`} />
        ))}
      </div>
    </div>
  );
}
