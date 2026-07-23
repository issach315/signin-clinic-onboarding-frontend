import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { fileUrl } from "../../api/client";
import { PageHeader } from "../../components/layout/PageHeader";
import { StepIndicator } from "../../components/layout/StepIndicator";
import { GhostButton, PrimaryButton } from "../../components/ui/Button";
import { FullPageLoader, Spinner } from "../../components/ui/Spinner";
import { useToast } from "../../hooks/useToast";
import { useGetClinicQuery } from "../../store/apis/clinicsApi";
import {
  useGetInstallationQuery,
  useRemoveGroupPhotoMutation,
  useRemovePhotoMutation,
  useUpdateChecklistMutation,
  useUploadGroupPhotoMutation,
  useUploadPhotoMutation,
} from "../../store/apis/installationApi";
import { useGenerateInvoiceMutation, useGetInvoiceQuery } from "../../store/apis/invoicesApi";
import { formatInr } from "../../utils/format";
import InvoicedCard from "./InvoicedCard";

const CHECKS = [
  { key: "qr_done", icon: "qrcode", name: "QR code posters generated and printed",
    det: "One per entry point. Laminate before mounting — clinic corridors get humid." },
  { key: "standee_done", icon: "flag-3", name: "Readiness standee installed",
    det: "Chest height, inside the geofence, away from direct glare so the camera can read faces." },
  { key: "monitor_done", icon: "device-tv", name: "Live monitor setup done",
    det: "TV wallboard pointed at the clinic dashboard, kiosk mode, display sleep disabled." },
  { key: "enrol_done", icon: "users", name: "User enrolment walkthrough",
    det: "Walk staff through their first scan. Enrolment completes on their own device — don't enrol on their behalf." },
  { key: "handover_done", icon: "user-check", name: "MD handover and dashboard login",
    det: "Show the MD the readiness gauge and what a missed scan looks like. Hand over the clinic ID." },
];

// Validated single-shot slots: each is checked against a reference photo
// (object presence + similarity) before it's accepted — see
// image_validation_service.py.
const SHOTS = [
  { key: "standee", label: "Standee installed", shortName: "Standee photo" },
  { key: "monitor", label: "Live monitor running", shortName: "Dashboard photo" },
];

const FEE = 4999;
const GST_RATE = 0.18;

export default function InstallationPage() {
  const { clinicId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const fileInputRef = useRef(null);
  const groupFileInputRef = useRef(null);
  const pendingShotKey = useRef(null);
  const [uploadingKey, setUploadingKey] = useState(null);
  const [uploadingGroup, setUploadingGroup] = useState(false);

  const { data: clinic, isLoading: clinicLoading } = useGetClinicQuery(clinicId);
  const { data: installation, isLoading: installationLoading } = useGetInstallationQuery(clinicId);
  const { data: invoice } = useGetInvoiceQuery(clinicId);

  const [updateChecklist] = useUpdateChecklistMutation();
  const [uploadPhoto] = useUploadPhotoMutation();
  const [removePhoto] = useRemovePhotoMutation();
  const [uploadGroupPhoto] = useUploadGroupPhotoMutation();
  const [removeGroupPhoto] = useRemoveGroupPhotoMutation();
  const [generateInvoice, { isLoading: isGeneratingInvoice }] = useGenerateInvoiceMutation();

  if (clinicLoading || installationLoading || !clinic || !installation)
    return <FullPageLoader label="Loading installation checklist…" />;

  if (invoice) {
    return <InvoicedCard clinic={clinic} invoice={invoice} />;
  }

  // Only ever one group photo — same singleton behavior as Standee/Monitor —
  // kept separate here only because it's not in SHOTS.
  const groupPhoto = installation.photos.find((p) => p.shot_key === "group");
  const photoByKey = Object.fromEntries(
    installation.photos.filter((p) => p.shot_key !== "group").map((p) => [p.shot_key, p]),
  );
  const doneCount = installation.done_count;
  const groupUnlocked = Boolean(photoByKey.monitor && photoByKey.standee);
  const ready = installation.is_checklist_complete && groupUnlocked && Boolean(groupPhoto);
  const outstandingPhotos = SHOTS.filter((s) => !photoByKey[s.key]).length + (groupPhoto ? 0 : 1);
  const qrPosters = Math.max(2, Math.ceil(clinic.staff_total / 25));

  const gst = Math.round(FEE * GST_RATE * 100) / 100;
  const total = Math.round((FEE + gst) * 100) / 100;

  const openFilePicker = (shotKey) => {
    if (photoByKey[shotKey] || uploadingKey) return;
    pendingShotKey.current = shotKey;
    fileInputRef.current?.click();
  };

  const onFileChosen = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    const shotKey = pendingShotKey.current;
    if (!file || !shotKey) return;
    if (file.size > 12e6) {
      toast.error("That photo is over 12 MB. Try again — the camera's default quality is fine.");
      return;
    }
    const shortName = SHOTS.find((s) => s.key === shotKey)?.shortName ?? "Photo";
    setUploadingKey(shotKey);
    uploadPhoto({ clinicId, shotKey, file })
      .unwrap()
      .then((updated) => {
        const photo = updated.photos.find((p) => p.shot_key === shotKey);
        if (photo?.similarity_score != null) {
          toast.success(`${shortName} verified — ${Math.round(photo.similarity_score)}% match.`);
        }
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setUploadingKey(null));
  };

  const onGroupFileChosen = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !groupUnlocked || groupPhoto || uploadingGroup) return;
    if (file.size > 12e6) {
      toast.error("That photo is over 12 MB. Try again — the camera's default quality is fine.");
      return;
    }
    setUploadingGroup(true);
    uploadGroupPhoto({ clinicId, file })
      .unwrap()
      .catch((err) => toast.error(err.message))
      .finally(() => setUploadingGroup(false));
  };

  return (
    <div>
      <PageHeader title="Installation" subtitle={`${clinic.name} · ${clinic.clinic_code}`} />
      <StepIndicator current={4} />

      <div className="card">
        <div className="ctitle justify-between">
          <span>
            <i className="ti ti-checklist" /> Field checklist
          </span>
          <span className="normal-case tracking-normal font-semibold">
            {doneCount} of {CHECKS.length} done
          </span>
        </div>
        <div className="pbar !my-0 !mb-[18px]">
          <div className="pfill" style={{ width: `${(doneCount / CHECKS.length) * 100}%` }} />
        </div>

        <div>
          {CHECKS.map((c, i) => {
            const on = installation[c.key];
            const qty =
              c.key === "qr_done"
                ? `${qrPosters} posters`
                : c.key === "enrol_done"
                ? `${clinic.staff_total} staff`
                : "1 item";
            return (
              <motion.div
                key={c.key}
                className={`ck ${on ? "on" : ""}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: i * 0.05, ease: "easeOut" }}
              >
                <div
                  className="ckbox"
                  onClick={() => updateChecklist({ clinicId, payload: { [c.key]: !on } })}
                >
                  <i className="ti ti-check" />
                </div>
                <div
                  className="ckmain"
                  onClick={() => updateChecklist({ clinicId, payload: { [c.key]: !on } })}
                >
                  <div className="ckname">
                    <i className={`ti ti-${c.icon} ckicon`} />
                    {c.name}
                  </div>
                  <div className="ckdet">{c.det}</div>
                </div>
                <span className="ckqty">{qty}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="ctitle">
          <i className="ti ti-camera" /> Proof of installation
        </div>
        <p className="hint -mt-2 mb-3.5">
          Photograph the installed standee, the live monitor, and the staff group. Each standee
          and monitor photo is checked against a reference image before it's accepted — this is
          what field ops audits against.
        </p>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          ref={fileInputRef}
          className="hidden"
          onChange={onFileChosen}
        />
        <input
          type="file"
          accept="image/*"
          capture="environment"
          ref={groupFileInputRef}
          className="hidden"
          onChange={onGroupFileChosen}
        />
        <div className="shots">
          {SHOTS.map((s, i) => {
            const photo = photoByKey[s.key];
            const isUploading = uploadingKey === s.key;
            return (
              <motion.div
                key={s.key}
                className={`shot ${photo ? "has" : ""} ${isUploading ? "opacity-70 pointer-events-none" : ""}`}
                onClick={() => openFilePicker(s.key)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.06, ease: "easeOut" }}
              >
                <AnimatePresence mode="wait">
                  {isUploading ? (
                    <motion.div
                      key="uploading"
                      className="contents"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <Spinner className="text-xl" />
                      <div className="text-[11px] font-bold leading-tight">Uploading…</div>
                    </motion.div>
                  ) : photo ? (
                    <motion.div
                      key="photo"
                      className="contents"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.25 }}
                    >
                      <img src={fileUrl(photo.file_path)} alt={s.label} />
                      <div className="tick icon-pop">
                        <i className="ti ti-check" />
                      </div>
                      <button
                        type="button"
                        className="rm"
                        onClick={(e) => {
                          e.stopPropagation();
                          removePhoto({ clinicId, shotKey: s.key });
                        }}
                      >
                        Remove
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      className="contents"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <i className="ti ti-camera-plus text-xl" />
                      <div className="text-[11px] font-bold leading-tight">{s.label}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}

          <motion.div
            className={`shot ${groupPhoto ? "has" : ""} ${groupUnlocked ? "" : "opacity-50 pointer-events-none"} ${uploadingGroup ? "opacity-70 pointer-events-none" : ""}`}
            onClick={() => groupUnlocked && !groupPhoto && !uploadingGroup && groupFileInputRef.current?.click()}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: SHOTS.length * 0.06, ease: "easeOut" }}
          >
            <AnimatePresence mode="wait">
              {uploadingGroup ? (
                <motion.div
                  key="uploading"
                  className="contents"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Spinner className="text-xl" />
                  <div className="text-[11px] font-bold leading-tight">Uploading…</div>
                </motion.div>
              ) : groupPhoto ? (
                <motion.div
                  key="photo"
                  className="contents"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25 }}
                >
                  <img src={fileUrl(groupPhoto.file_path)} alt="Staff group photo" />
                  <div className="tick icon-pop">
                    <i className="ti ti-check" />
                  </div>
                  <button
                    type="button"
                    className="rm"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeGroupPhoto({ clinicId, photoId: groupPhoto.id });
                    }}
                  >
                    Remove
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  className="contents"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <i className="ti ti-camera-plus text-xl" />
                  <div className="text-[11px] font-bold leading-tight">Staff group photo</div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      <div className={`est ${ready ? "" : "locked"}`}>
        <h3>Invoice</h3>
        <div className="eline">
          <span>Installation &amp; setup — flat fee</span>
          <span>{formatInr(FEE)}</span>
        </div>
        <div className="eline">
          <span>Pilot — 12 days · {clinic.staff_total} staff</span>
          <span>Free</span>
        </div>
        <div className="eline">
          <span>GST @ 18%</span>
          <span>{formatInr(gst)}</span>
        </div>
        <div className="eline etot">
          <span>Total payable</span>
          <span>{formatInr(total)}</span>
        </div>
        <p className="urlhint !mt-3">
          <i className={`ti ti-${ready ? "lock-open" : "lock"}`} />{" "}
          {ready
            ? "Checklist complete — invoice ready to raise."
            : `Locked — ${CHECKS.length - doneCount} checklist item(s) and ${outstandingPhotos} photo requirement(s) outstanding.`}
        </p>
      </div>

      <div className="actions">
        <GhostButton type="button" onClick={() => navigate(`/onboarding/${clinicId}/go-live`)}>
          Back
        </GhostButton>
        <PrimaryButton
          type="button"
          disabled={!ready || isGeneratingInvoice}
          className={isGeneratingInvoice ? "!inline-flex items-center justify-center gap-2" : ""}
          onClick={() =>
            generateInvoice(clinicId)
              .unwrap()
              .then((inv) =>
                toast.success(
                  inv.email_sent_at
                    ? "Invoice generated — emailed to the clinic contact."
                    : "Invoice generated.",
                ),
              )
              .catch((err) => toast.error(err.message))
          }
        >
          {isGeneratingInvoice ? (
            <>
              <Spinner className="text-lg" />
              Generating & emailing…
            </>
          ) : (
            "Generate invoice"
          )}
        </PrimaryButton>
      </div>
      <p className="foot">
        Photos are stored as installation evidence only, per DPDP Act 2023.
        <br />
        SIGNN Intelligent Systems Pvt Ltd · Miyapur, Hyderabad
      </p>
    </div>
  );
}
