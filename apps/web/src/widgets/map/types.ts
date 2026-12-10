import type { GeoPoint } from '@e-master/api';

export type MapMarker = {
  id: string;
  point: GeoPoint;
  label?: string;
  icon?: string;
  approximate?: boolean;
  active?: boolean;
  draggable?: boolean;
};

export type MapViewProps = {
  markers: MapMarker[];
  fitKey: string;
  zoom?: number;
  pickable?: boolean;
  followActive?: boolean;
  onMarkerClick?: (id: string) => void;
  onMarkerHover?: (id: string | null) => void;
  onMapClick?: () => void;
  onPick?: (point: GeoPoint) => void;
};
