import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Role, User } from "../types";

type AuthState = {
	user: User | null;
	token: string | null;
	login: (u: User, t: string) => void;
	logout: () => void;
};

const AuthCtx = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [token, setToken] = useState<string | null>(null);

	useEffect(() => {
		const t = localStorage.getItem("token");
		const u = localStorage.getItem("user");
		if (t && u) {
			setToken(t);
			setUser(JSON.parse(u));
		}
	}, []);

	const value = useMemo(
		() => ({
			user,
			token,
			login: (u: User, t: string) => {
				setUser(u);
				setToken(t);
				localStorage.setItem("token", t);
				localStorage.setItem("user", JSON.stringify(u));
			},
			logout: () => {
				setUser(null);
				setToken(null);
				localStorage.removeItem("token");
				localStorage.removeItem("user");
			},
		}),
		[user, token]
	);

	return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
	const ctx = useContext(AuthCtx);
	if (!ctx) throw new Error("useAuth must be used within AuthProvider");
	return ctx;
}

export function useRole() {
	const { user } = useAuth();
	return user?.role ?? Role.USER;
}

