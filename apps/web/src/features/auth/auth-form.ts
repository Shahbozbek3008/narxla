import type { SignUpRole } from './auth-context';

export type AuthStep = 'phone' | 'code' | 'role';

export type AuthValues = { phone: string; code: string; role: SignUpRole };

export const CODE_LENGTH = 6;
export const PHONE_LENGTH = 9;
