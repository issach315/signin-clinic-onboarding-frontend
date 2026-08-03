import { motion } from "framer-motion";
import { useEffect, useState } from "react";

import { PageHeader } from "../layout/PageHeader";

const STEPS = [
  { key: "register", label: "Registering clinic" },
  { key: "staff_logins", label: "Creating staff logins" },
  { key: "enrolment_forms", label: "Generating enrolment forms" },
  { key: "qr_pack", label: "Building QR pack" },
];

const STEP_INTERVAL_MS = 1800;

/** Fake-progress screen shown while `promise` (the real go-live API call)
 * resolves in the background — the clinic is already registered by this
 * point, so step 0 starts done and the rest animate on a fixed timer to
 * fill the "about ten seconds" the subtitle promises. `onComplete` only
 * fires once BOTH the animation has reached the last step AND the promise
 * has actually resolved, whichever is later. */
export default function SetupProgress({ facilityName, subtitle, promise, onComplete, onError }) {
  const [activeIndex, setActiveIndex] = useState(1);
  const [apiDone, setApiDone] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((i) => Math.min(i + 1, STEPS.length - 1));
    }, STEP_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    promise
      .then(() => {
        if (!cancelled) setApiDone(true);
      })
      .catch((err) => {
        if (!cancelled) onError?.(err);
      });
    return () => {
      cancelled = true;
    };
  }, [promise, onError]);

  useEffect(() => {
    if (apiDone && activeIndex >= STEPS.length - 1) {
      const t = setTimeout(() => onComplete?.(), 600);
      return () => clearTimeout(t);
    }
  }, [apiDone, activeIndex, onComplete]);

  const doneCount = STEPS.filter((_, i) => i < activeIndex || (apiDone && i === activeIndex)).length;
  const pct = Math.round((doneCount / STEPS.length) * 100);
  const currentLabel = apiDone && activeIndex >= STEPS.length - 1 ? "Done" : `${STEPS[activeIndex].label}…`;

  const title = facilityName ? `Setting up ${facilityName}` : "Setting up your facility";

  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} />
      <div className="card !py-8">
        {STEPS.map((step, i) => {
          const isDone = i < activeIndex || (apiDone && i === activeIndex);
          const isActive = !isDone && i === activeIndex;
          return (
            <motion.div
              key={step.key}
              className="setup-step"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: i * 0.05, ease: "easeOut" }}
            >
              <span className={`setup-dot ${isDone ? "done" : isActive ? "active" : ""}`} />
              <div className={`setup-label ${isDone ? "done" : ""} ${isActive ? "active" : ""}`}>
                {step.label}
              </div>
            </motion.div>
          );
        })}

        <div className="pbar mt-4">
          <div className="pfill" style={{ width: `${pct}%` }} />
        </div>
        <p className="pnote">{currentLabel}</p>
      </div>
    </div>
  );
}
