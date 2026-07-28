import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

import { PrimaryButton } from "../../components/ui/Button";
import { useAuth } from "../../hooks/useAuth";
import { formatInr } from "../../utils/format";

export default function InvoicedCard({ clinic, invoice }) {
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const isSales = hasRole("sales_intern", "sales_representative");

  return (
    <motion.div
      className="card mb-0 text-center py-11"
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <div className="inline-flex items-center justify-center w-[84px] h-[84px] rounded-full bg-green/10 ring-pulse">
        <i className="ti ti-receipt text-[44px] text-green icon-pop" />
      </div>
      <h2 className="text-xl font-bold mt-3.5 mb-2">Invoice raised</h2>
      <p className="text-sm text-ink-2 leading-relaxed">
        <b>{clinic.name}</b> — installation signed off.
      </p>
      <div className="flex flex-col gap-2 items-center text-sm text-ink-2 mt-3">
        <span>
          <i className="ti ti-cash text-teal mr-1.5" />
          Flat install fee {formatInr(invoice.install_fee)} + GST ={" "}
          <b>{formatInr(invoice.total_amount)}</b>
        </span>
        <span>
          <i className="ti ti-calendar-event text-blue mr-1.5" />
          {invoice.pilot_days}-day pilot starts today for {clinic.staff_total} staff
        </span>
      </div>
      <div className="code-box">{invoice.invoice_number}</div>
      <p className="text-xs text-ink-3 mt-3.5">A copy has been emailed to the clinic contact.</p>
      <PrimaryButton
        type="button"
        className="!flex-none mt-6 px-8"
        onClick={() => navigate(isSales ? "/onboarding/new" : "/dashboard")}
      >
        {isSales ? "Onboard next clinic" : "Back to home"}
      </PrimaryButton>
    </motion.div>
  );
}
