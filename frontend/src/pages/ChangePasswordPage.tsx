import { FormEvent, useState } from "react";
import { api } from "../lib/api";

export default function ChangePasswordPage() {
	const [oldPassword, setOldPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [msg, setMsg] = useState<string | null>(null);
	async function onSubmit(e: FormEvent) {
		e.preventDefault();
		setMsg(null);
		try {
			await api("/api/auth/change-password", {
				method: "POST",
				body: JSON.stringify({ oldPassword, newPassword }),
			});
			setMsg("Password updated.");
			setOldPassword("");
			setNewPassword("");
		} catch (err: any) {
			setMsg(err.message || "Failed");
		}
	}
	return (
		<div style={{ maxWidth: 480 }}>
			<h2>Change Password</h2>
			<form onSubmit={onSubmit}>
				<div>
					<label>Old Password</label>
					<input value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required type="password" />
				</div>
				<div>
					<label>New Password</label>
					<input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required type="password" />
				</div>
				<button type="submit">Update</button>
			</form>
			{msg && <p>{msg}</p>}
		</div>
	);
}

