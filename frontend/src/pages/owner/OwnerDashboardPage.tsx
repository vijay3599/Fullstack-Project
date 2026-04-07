import { useEffect, useState } from "react";
import { api } from "../../lib/api";

type Rater = { id: string; name: string; email: string; address: string; value: number };
type Data = {
	store: { id: string; name: string; address: string };
	averageRating: number | null;
	totalRatings: number;
	raters: Rater[];
};

export default function OwnerDashboardPage() {
	const [data, setData] = useState<Data | null>(null);
	const [error, setError] = useState<string | null>(null);
	useEffect(() => {
		api("/api/owner/dashboard")
			.then(setData)
			.catch((e) => setError(e.message || "Failed"));
	}, []);
	if (error) return <p style={{ color: "red" }}>{error}</p>;
	if (!data) return <p>Loading...</p>;
	return (
		<div>
			<h2>Owner Dashboard</h2>
			<p>
				<strong>{data.store.name}</strong> — {data.store.address}
			</p>
			<p>
				Average: {data.averageRating ? data.averageRating.toFixed(2) : "-"} ({data.totalRatings} ratings)
			</p>
			<table border={1} cellPadding={6} cellSpacing={0}>
				<thead>
					<tr>
						<th>Name</th>
						<th>Email</th>
						<th>Address</th>
						<th>Rating</th>
					</tr>
				</thead>
				<tbody>
					{data.raters.map((r) => (
						<tr key={r.id}>
							<td>{r.name}</td>
							<td>{r.email}</td>
							<td>{r.address}</td>
							<td>{r.value}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

