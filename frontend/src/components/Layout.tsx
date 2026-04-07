import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext";
import { Role } from "../types";

export default function Layout({ children }: { children: React.ReactNode }) {
	const { user, logout } = useAuth();
	const navigate = useNavigate();
	return (
		<div style={{ fontFamily: "system-ui, sans-serif", padding: 16 }}>
			<nav style={{ display: "flex", gap: 12, marginBottom: 16 }}>
				<Link to="/stores">Stores</Link>
				{user?.role === Role.ADMIN && (
					<>
						<Link to="/admin">Admin Dashboard</Link>
						<Link to="/admin/users">Users</Link>
						<Link to="/admin/stores">Stores (Admin)</Link>
					</>
				)}
				{user?.role === Role.OWNER && <Link to="/owner">Owner Dashboard</Link>}
				{user ? (
					<>
						<Link to="/change-password">Change Password</Link>
						<button
							onClick={() => {
								logout();
								navigate("/login");
							}}
						>
							Log out
						</button>
					</>
				) : (
					<>
						<Link to="/login">Login</Link>
						<Link to="/signup">Signup</Link>
					</>
				)}
			</nav>
			{children}
		</div>
	);
}

