import { FormEvent, useEffect, useState } from "react";
import { api } from "../../lib/api";
import { Role } from "../../types";

type AdminUser = { id: string; name: string; email: string; address: string; role: Role };

export default function AdminUsersPage() {
	const [items, setItems] = useState<AdminUser[]>([]);
	const [q, setQ] = useState("");
	const [role, setRole] = useState<string>("");
	const [error, setError] = useState<string | null>(null);

	async function load() {
		setError(null);
		try {
			const params = new URLSearchParams();
			if (q) params.set("q", q);
			if (role) params.set("role", role);
			const res = await api(`/api/admin/users?${params.toString()}`);
			setItems(res.items);
		} catch (e: any) {
			setError(e.message || "Failed");
		}
	}
	useEffect(() => {
		load();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	function onSearch(e: FormEvent) {
		e.preventDefault();
		load();
	}

	return (
		<div>
			<h2>Admin: Users</h2>
			<form onSubmit={onSearch} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
				<input placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
				<select value={role} onChange={(e) => setRole(e.target.value)}>
					<option value="">All roles</option>
					<option value="ADMIN">Admin</option>
					<option value="USER">User</option>
					<option value="OWNER">Owner</option>
				</select>
				<button type="submit">Filter</button>
			</form>
			{error && <p style={{ color: "red" }}>{error}</p>}
			<table border={1} cellPadding={6} cellSpacing={0}>
				<thead>
					<tr>
						<th>Name</th>
						<th>Email</th>
						<th>Address</th>
						<th>Role</th>
					</tr>
				</thead>
				<tbody>
					{items.map((u) => (
						<tr key={u.id}>
							<td>{u.name}</td>
							<td>{u.email}</td>
							<td>{u.address}</td>
							<td>{u.role}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

