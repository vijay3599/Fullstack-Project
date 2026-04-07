import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../state/AuthContext";

export default function SignupPage() {
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [address, setAddress] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const { login } = useAuth();
	const navigate = useNavigate();

	async function onSubmit(e: FormEvent) {
		e.preventDefault();
		setError(null);
		try {
			const res = await api("/api/auth/signup", {
				method: "POST",
				body: JSON.stringify({ name, email, address, password }),
			});
			login(res.user, res.token);
			navigate("/");
		} catch (err: any) {
			setError(err.message || "Signup failed");
		}
	}
	return (
		<div style={{ maxWidth: 480 }}>
			<h2>Signup</h2>
			<form onSubmit={onSubmit}>
				<div>
					<label>Name (20-60)</label>
					<input value={name} onChange={(e) => setName(e.target.value)} required minLength={20} maxLength={60} />
				</div>
				<div>
					<label>Email</label>
					<input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" />
				</div>
				<div>
					<label>Address (max 400)</label>
					<textarea value={address} onChange={(e) => setAddress(e.target.value)} required maxLength={400} />
				</div>
				<div>
					<label>Password (8-16, 1 uppercase, 1 special)</label>
					<input value={password} onChange={(e) => setPassword(e.target.value)} required type="password" />
				</div>
				<button type="submit">Create account</button>
			</form>
			{error && <p style={{ color: "red" }}>{error}</p>}
		</div>
	);
}

