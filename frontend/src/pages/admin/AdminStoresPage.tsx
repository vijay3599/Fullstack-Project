import { FormEvent, useEffect, useState } from "react";
import { api } from "../../lib/api";

type AdminStore = {
	id: string;
	name: string;
	email: string;
	address: string;
	averageRating: number | null;
	totalRatings: number;
};

export default function AdminStoresPage() {
	const [items, setItems] = useState<AdminStore[]>([]);
	const [q, setQ] = useState("");
	const [error, setError] = useState<string | null>(null);

	async function load() {
		setError(null);
		try {
			const params = new URLSearchParams();
			if (q) params.set("q", q);
			const res = await api(`/api/admin/stores?${params.toString()}`);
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
			<h2>Admin: Stores</h2>
			<form onSubmit={onSearch} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
				<input placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
				<button type="submit">Filter</button>
			</form>
			{error && <p style={{ color: "red" }}>{error}</p>}
			<table border={1} cellPadding={6} cellSpacing={0}>
				<thead>
					<tr>
						<th>Name</th>
						<th>Email</th>
						<th>Address</th>
						<th>Average Rating</th>
						<th>Total Ratings</th>
					</tr>
				</thead>
				<tbody>
					{items.map((s) => (
						<tr key={s.id}>
							<td>{s.name}</td>
							<td>{s.email}</td>
							<td>{s.address}</td>
							<td>{s.averageRating ? s.averageRating.toFixed(2) : "-"}</td>
							<td>{s.totalRatings}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

