import { FormEvent, useEffect, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../state/AuthContext";
import RatingInput from "../components/RatingInput";

type StoreItem = {
	id: string;
	name: string;
	address: string;
	averageRating: number | null;
	totalRatings: number;
	userRating: number | null;
};

export default function StoresPage() {
	const [q, setQ] = useState("");
	const [items, setItems] = useState<StoreItem[]>([]);
	const [error, setError] = useState<string | null>(null);
	const { user } = useAuth();

	async function load() {
		setError(null);
		try {
			const res = await api(`/api/stores?q=${encodeURIComponent(q)}`);
			setItems(res.items);
		} catch (err: any) {
			setError(err.message || "Failed to load");
		}
	}
	useEffect(() => {
		load();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	async function rate(storeId: string, value: number) {
		try {
			await api(`/api/stores/${storeId}/rating`, {
				method: "POST",
				body: JSON.stringify({ value }),
			});
			load();
		} catch (err: any) {
			alert(err.message || "Failed to submit rating");
		}
	}

	function onSearch(e: FormEvent) {
		e.preventDefault();
		load();
	}

	return (
		<div>
			<h2>Stores</h2>
			<form onSubmit={onSearch} style={{ marginBottom: 12 }}>
				<input placeholder="Search by name/address" value={q} onChange={(e) => setQ(e.target.value)} />
				<button type="submit">Search</button>
			</form>
			{error && <p style={{ color: "red" }}>{error}</p>}
			<table border={1} cellPadding={6} cellSpacing={0}>
				<thead>
					<tr>
						<th>Name</th>
						<th>Address</th>
						<th>Average Rating</th>
						<th>Total Ratings</th>
						<th>Your Rating</th>
					</tr>
				</thead>
				<tbody>
					{items.map((s) => (
						<tr key={s.id}>
							<td>{s.name}</td>
							<td>{s.address}</td>
							<td>{s.averageRating ? s.averageRating.toFixed(2) : "-"}</td>
							<td>{s.totalRatings}</td>
							<td>
								{user ? (
									<RatingInput value={s.userRating} onChange={(v) => rate(s.id, v)} />
								) : (
									<span>Login to rate</span>
								)}
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

