import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../state/AuthContext";
import { Role } from "../types";

export function Protected({ children }: { children: React.ReactNode }) {
	const { user } = useAuth();
	const location = useLocation();
	if (!user) {
		return <Navigate to="/login" replace state={{ from: location }} />;
	}
	return <>{children}</>;
}

export function RoleGuard({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
	const { user } = useAuth();
	if (!user) return null;
	if (!roles.includes(user.role)) {
		return <Navigate to="/" replace />;
	}
	return <>{children}</>;
}

