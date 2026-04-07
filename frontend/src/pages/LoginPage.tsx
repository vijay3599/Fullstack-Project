import { FormEvent, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext";
import { api } from "../lib/api";

export default function LoginPage() {
	const { login } = useAuth();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const navigate = useNavigate();
	const location = useLocation() as any;
	async function onSubmit(e: FormEvent) {
		e.preventDefault();
		setError(null);
		try {
			const res = await api("/api/auth/login", {
				method: "POST",
				body: JSON.stringify({ email, password }),
			});
			login(res.user, res.token);
			const to = location.state?.from?.pathname || "/";
			navigate(to, { replace: true });
		} catch (err: any) {
			setError(err.message || "Login failed");
		}
	}
	return (
		<div style={{ maxWidth: 400 }}>
			<h2>Login</h2>
			<form onSubmit={onSubmit}>
				<div>
					<label>Email</label>
					<input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" />
				</div>
				<div>
					<label>Password</label>
					<input value={password} onChange={(e) => setPassword(e.target.value)} required type="password" />
				</div>
				<button type="submit">Login</button>
			</form>
			{error && <p style={{ color: "red" }}>{error}</p>}
		</div>
	);
}

