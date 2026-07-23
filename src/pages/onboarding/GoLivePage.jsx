import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";

import { PrimaryButton } from "../../components/ui/Button";
import { FullPageLoader } from "../../components/ui/Spinner";
import { useGetClinicQuery } from "../../store/apis/clinicsApi";
import { useListRosterQuery } from "../../store/apis/staffApi";

export default function GoLivePage() {
  const { clinicId } = useParams();
  const navigate = useNavigate();

  const { data: clinic, isLoading: clinicLoading } = useGetClinicQuery(clinicId);
  const { data: roster = [], isLoading: rosterLoading } = useListRosterQuery(clinicId);

  if (clinicLoading || rosterLoading || !clinic) return <FullPageLoader label="Finalizing…" />;

  const named = roster.filter((r) => r.name.trim());
  const withPhone = named.filter((r) => r.phone.replace(/\D/g, "").length === 10);

  return (
    <motion.div
      className="card mb-0 text-center py-11"
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <div className="inline-flex items-center justify-center w-[84px] h-[84px] rounded-full bg-green/10 ring-pulse">
        <i className="ti ti-circle-check text-[44px] text-green icon-pop" />
      </div>
      <h2 className="text-xl font-bold mt-3.5 mb-2">Clinic live</h2>
      <p className="text-sm text-ink-2 leading-relaxed">
        <b>{clinic.name}</b> is live at <b>signn.live/c/{clinic.short_code}</b>
      </p>
      <div className="flex flex-col gap-2 items-center text-sm text-ink-2 mt-3">
        <span>
          <i className="ti ti-users text-blue mr-1.5" />
          {named.length} staff logins created · enrolment forms sent to {withPhone.length} numbers
        </span>
        <span>
          <i className="ti ti-phone text-teal mr-1.5" />
          Field ops will call {clinic.contact_phone} within 24 hours to schedule installation
        </span>
      </div>
      <div className="code-box">{clinic.clinic_code}</div>
      <p className="text-xs text-ink-3 mt-3.5">Quote this clinic ID on any support call.</p>
      <PrimaryButton
        type="button"
        className="!flex-none mt-6 px-8"
        onClick={() => navigate(`/onboarding/${clinicId}/installation`)}
      >
        Start installation checklist
      </PrimaryButton>
    </motion.div>
  );
}
