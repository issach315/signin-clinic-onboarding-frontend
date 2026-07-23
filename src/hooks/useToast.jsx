import { AnimatePresence, motion } from "framer-motion";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { CheckCircleIcon, ExclamationCircleIcon, InformationCircleIcon } from "@heroicons/react/24/solid";
import { PrimaryButton } from "../components/ui/Button";

const ToastContext = createContext(null);

const KIND_CONFIG = {
  success: { icon: CheckCircleIcon, iconClass: "text-green", ringClass: "bg-green/10" },
  error: { icon: ExclamationCircleIcon, iconClass: "text-red", ringClass: "bg-red/10" },
  info: { icon: InformationCircleIcon, iconClass: "text-navy", ringClass: "bg-navy/10" },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message, kind = "info", { duration = 4000 } = {}) => {
      const id = ++idRef.current;
      setToasts((prev) => [...prev, { id, message, kind }]);
      if (duration) setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss],
  );

  const value = useMemo(
    () => ({
      toast: push,
      success: (msg, opts) => push(msg, "success", opts),
      error: (msg, opts) => push(msg, "error", opts),
      info: (msg, opts) => push(msg, "info", opts),
      dismiss,
    }),
    [push, dismiss],
  );

  const current = toasts[0];
  const config = current ? KIND_CONFIG[current.kind] : null;

  return (
    <ToastContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {current && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dismiss(current.id)}
          >
            <motion.div
              className="card w-full max-w-[380px] mb-0 text-center"
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              role="alertdialog"
              aria-live="assertive"
              aria-modal="true"
            >
              <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full ${config.ringClass}`}>
                <config.icon className={`h-7 w-7 ${config.iconClass}`} />
              </div>
              <p className="text-sm font-medium text-ink leading-relaxed">{current.message}</p>
              <div className="actions mt-5">
                <PrimaryButton onClick={() => dismiss(current.id)}>OK</PrimaryButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
