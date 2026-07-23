import { Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="wrap !max-w-[420px] w-full">
        <Outlet />
      </div>
    </div>
  );
}
