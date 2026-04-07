const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export async function api(path: string, options: RequestInit = {}) {
	const token = localStorage.getItem("token");
	const res = await fetch(`${API_URL}${path}`, {
		...options,
		headers: {
			"Content-Type": "application/json",
			...(options.headers || {}),
			...(token ? { Authorization: `Bearer ${token}` } : {}),
		},
		credentials: "include",
	});
	if (!res.ok) {
		let detail: unknown;
		try {
			detail = await res.json();
		} catch {
			// ignore
		}
		throw new Error((detail as any)?.error || `Request failed: ${res.status}`);
	}
	return res.json();
}

