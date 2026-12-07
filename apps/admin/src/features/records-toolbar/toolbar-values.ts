export const ALL_STATUSES = 'ALL';

export type ToolbarValues = { q: string; status: string };

export const EMPTY_TOOLBAR: ToolbarValues = { q: '', status: ALL_STATUSES };

export const activeToolbarCount = ({ q, status }: ToolbarValues) => [q.trim(), status !== ALL_STATUSES].filter(Boolean).length;
