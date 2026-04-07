export enum Role {
	ADMIN = "ADMIN",
	USER = "USER",
	OWNER = "OWNER",
}

export type User = {
	id: string;
	name: string;
	email: string;
	address: string;
	role: Role;
};

