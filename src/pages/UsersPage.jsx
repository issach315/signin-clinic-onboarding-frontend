import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { AppNav } from "../components/layout/AppNav";
import { GhostButton, PrimaryButton } from "../components/ui/Button";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { Modal } from "../components/ui/Modal";
import { SkeletonRows } from "../components/ui/Skeleton";
import { useToast } from "../hooks/useToast";
import {
  useDeactivateUserMutation,
  useListUsersQuery,
  useProvisionUserMutation,
  useUpdateUserMutation,
} from "../store/apis/usersApi";

const ROLES = ["super_admin", "admin", "clinic_admin", "staff", "sales_intern", "sales_representative"];

const provisionSchema = z.object({
  email: z.string().email("Enter a valid email"),
  full_name: z.string().min(2, "Required"),
  role: z.enum(ROLES),
});

export default function UsersPage() {
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [deactivateTarget, setDeactivateTarget] = useState(null);

  const { data: usersData, isLoading } = useListUsersQuery({ page: 1, page_size: 50 });

  const [provisionUser, { isLoading: isProvisioning }] = useProvisionUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const [deactivateUser] = useDeactivateUserMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(provisionSchema),
    defaultValues: { email: "", full_name: "", role: "staff" },
  });

  const onProvision = async (values) => {
    try {
      await provisionUser(values).unwrap();
      toast.success("User provisioned.");
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <AppNav />

      <div className="card">
        <div className="ctitle justify-between">
          <span>
            <i className="ti ti-users-group" /> User management
          </span>
          <button
            type="button"
            className="btn-primary !flex-none !h-9 !text-xs !px-3.5 normal-case tracking-normal inline-flex items-center gap-1.5 whitespace-nowrap"
            onClick={() => {
              reset();
              setModalOpen(true);
            }}
          >
            <i className="ti ti-user-plus" /> Provision user
          </button>
        </div>

        {isLoading ? (
          <SkeletonRows rows={5} />
        ) : (
          <div className="tblwrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th style={{ width: 140 }}>Role</th>
                  <th style={{ width: 90 }}>Active</th>
                  <th style={{ width: 100 }} />
                </tr>
              </thead>
              <tbody>
                {(usersData?.data ?? []).map((u) => (
                  <tr key={u.id}>
                    <td className="font-semibold text-sm">{u.full_name}</td>
                    <td className="text-xs text-ink-2">{u.email}</td>
                    <td>
                      <select
                        className="select"
                        defaultValue={u.role}
                        onChange={(e) =>
                          updateUser({ userId: u.id, payload: { role: e.target.value } })
                            .unwrap()
                            .catch((err) => toast.error(err.message))
                        }
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r.replace("_", " ")}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <span className={`ckqty ${u.is_active ? "" : "!bg-red/10 !text-red"}`}>
                        {u.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      {u.is_active && (
                        <button
                          type="button"
                          className="del-btn"
                          aria-label="Deactivate"
                          onClick={() => setDeactivateTarget(u)}
                        >
                          <i className="ti ti-user-off" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Provision user">
        <form onSubmit={handleSubmit(onProvision)} noValidate>
          <div className="field">
            <label className="label">Email</label>
            <input type="email" className={`input ${errors.email ? "bad" : ""}`} {...register("email")} />
            {errors.email && <div className="err show">{errors.email.message}</div>}
          </div>
          <div className="field">
            <label className="label">Full name</label>
            <input type="text" className={`input ${errors.full_name ? "bad" : ""}`} {...register("full_name")} />
            {errors.full_name && <div className="err show">{errors.full_name.message}</div>}
          </div>
          <div className="field">
            <label className="label">Role</label>
            <select className="select" {...register("role")}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <div className="actions mt-5">
            <GhostButton type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </GhostButton>
            <PrimaryButton type="submit" disabled={isProvisioning}>
              {isProvisioning ? "Saving…" : "Provision"}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        title="Deactivate user?"
        message={`${deactivateTarget?.full_name} will immediately lose access. This can be reversed by re-activating their role later.`}
        confirmLabel="Deactivate"
        danger
        onConfirm={async () => {
          try {
            await deactivateUser(deactivateTarget.id).unwrap();
            toast.success("User deactivated.");
            setDeactivateTarget(null);
          } catch (err) {
            toast.error(err.message);
          }
        }}
        onCancel={() => setDeactivateTarget(null)}
      />
    </div>
  );
}
