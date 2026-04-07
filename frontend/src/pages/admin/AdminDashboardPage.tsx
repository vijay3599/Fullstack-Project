import { useEffect, useState } from "react";
import { api } from "../../lib/api";

export default function AdminDashboardPage() {
	const [data, setData] = useState<{ totalUsers: number; totalStores: number; totalRatings: number } | null>(null);
	const [error, setError] = useState<string | null>(null);
	useEffect(() => {
		api("/api/admin/dashboard")
			.then(setData)
			.catch((e) => setError(e.message || "Failed"));
	}, []);
	if (error) return <p style={{ color: "red" }}>{error}</p>;
	if (!data) return <p>Loading...</p>;
	return (
		<div>
			<h2>Admin Dashboard</h2>
			<ul>
				<li>Total Users: {data.totalUsers}</li>
				<li>Total Stores: {data.totalStores}</li>
				<li>Total Ratings: {data.totalRatings}</li>
			</ul>
		</div>
	);
}

