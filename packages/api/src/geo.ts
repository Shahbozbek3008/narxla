import type { GeoPoint } from './model';

const METERS_PER_DEGREE = 111_320;
const MIN_OFFSET = 350;
const OFFSET_SPREAD = 100;

function seeded(seed: string, salt: number) {
  let hash = 2166136261 ^ salt;
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return ((hash >>> 0) % 10_000) / 10_000;
}

export function approximatePoint(id: string, point: GeoPoint): GeoPoint {
  const angle = seeded(id, 1) * Math.PI * 2;
  const distance = MIN_OFFSET + seeded(id, 2) * OFFSET_SPREAD;
  return {
    lat: point.lat + (distance / METERS_PER_DEGREE) * Math.sin(angle),
    lng: point.lng + (distance / (METERS_PER_DEGREE * Math.cos((point.lat * Math.PI) / 180))) * Math.cos(angle),
  };
}

export const APPROXIMATE_RADIUS_METERS = 700;
