import { USER_ROLE } from "./user.controller";
export type UserRole = (typeof USER_ROLE)[number];

export interface IUser {
    id?: number;
    name: string;
    email: string;
    role?: UserRole;
    password: string;
}
