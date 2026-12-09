import type { Locale } from '../config';
import { en } from './en';
import { ru } from './ru';
import { uz } from './uz';

export type Messages = typeof uz;

export const MESSAGES: Record<Locale, Messages> = { uz, ru, en };
