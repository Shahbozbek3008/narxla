export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const COLLAPSE_EXIT = { opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, transition: { duration: 0.32, ease: EASE_OUT } };
