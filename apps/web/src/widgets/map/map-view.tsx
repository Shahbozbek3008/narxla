'use client';

import dynamic from 'next/dynamic';
import type { MapViewProps } from './types';

export const MapView = dynamic<MapViewProps>(() => import('./leaflet-map'), {
  ssr: false,
  loading: () => <div className="absolute inset-0 animate-pulse bg-s2" />,
});

export type { MapMarker, MapViewProps } from './types';
