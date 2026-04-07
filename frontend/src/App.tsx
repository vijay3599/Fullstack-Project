import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import StoresPage from "./pages/StoresPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminStoresPage from "./pages/admin/AdminStoresPage";
import OwnerDashboardPage from "./pages/owner/OwnerDashboardPage";
import { Protected, RoleGuard } from "./components/Protected";
import Layout from "./components/Layout";
import { Role } from "./types";

export default function App() {
	return (
		<Layout>
			<Routes>
				<Route path="/" element={<Navigate to="/stores" />} />
				<Route path="/login" element={<LoginPage />} />
				<Route path="/signup" element={<SignupPage />} />
				<Route
					path="/change-password"
					element={
						<Protected>
							<ChangePasswordPage />
						</Protected>
					}
				/>
				<Route path="/stores" element={<StoresPage />} />
				<Route
					path="/admin"
					element={
						<Protected>
							<RoleGuard roles={[Role.ADMIN]}>
								<AdminDashboardPage />
							</RoleGuard>
						</Protected>
					}
				/>
				<Route
					path="/admin/users"
					element={
						<Protected>
							<RoleGuard roles={[Role.ADMIN]}>
								<AdminUsersPage />
							</RoleGuard>
						</Protected>
					}
				/>
				<Route
					path="/admin/stores"
					element={
						<Protected>
							<RoleGuard roles={[Role.ADMIN]}>
								<AdminStoresPage />
							</RoleGuard>
						</Protected>
					}
				/>
				<Route
					path="/owner"
					element={
						<Protected>
							<RoleGuard roles={[Role.OWNER]}>
								<OwnerDashboardPage />
							</RoleGuard>
						</Protected>
					}
				/>
				<Route path="*" element={<Navigate to="/" />} />
			</Routes>
		</Layout>
	);
}

