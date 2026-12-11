'use client';

import { APPROXIMATE_RADIUS_METERS, DEFAULT_REGION, getRegion } from '@e-master/api';
import { useDocumentTheme, useIsMobile } from '@e-master/ui';
import L from 'leaflet';
import { Minus, Plus, Scan } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AttributionControl, Circle, MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { useRegion } from '@/shared/region';
import type { MapMarker, MapViewProps } from './types';

// With no markers the map frames the visitor's region: the capital is a city, the rest are whole regions.
const CITY_ZOOM = 11;
const REGION_ZOOM = 9;
const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
const HINT_MS = 1400;
const FALLBACK_ACCENT = '#F4A93B';

// Leaflet paths take a literal color, so the accent token is re-read whenever the theme flips.
function useAccent() {
  const theme = useDocumentTheme();
  return useMemo(
    () => (theme && getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()) || FALLBACK_ACCENT,
    [theme],
  );
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const LEAFLET_CREDIT = '<a href="https://leafletjs.com" target="_blank" rel="noopener noreferrer">Leaflet</a>';

const glyphHtml = (path: string) =>
  `<svg class="map-pin__icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${escapeHtml(path)}"/></svg>`;

// A price tag whose tail points at the spot, so the tag never hides the approximate-area circle under it.
const pinHtml = (label: string, icon: string | undefined, active: boolean) =>
  `<div class="map-pin${active ? ' is-active' : ''}"><div class="map-pin__tag${icon ? ' has-icon' : ''}">${icon ? glyphHtml(icon) : ''}${escapeHtml(label)}</div><div class="map-pin__tail"></div></div>`;

const DOT_HTML = '<div class="map-dot"></div>';

const FIT_PADDING_X = 64;
// Room for the notice at the top plus the tag that rises above each point.
const FIT_PADDING_TOP = 104;
const FIT_PADDING_BOTTOM = 32;

// A map taller than the window (the mobile catalog) never shows its bottom edge, so markers stay out of that strip.
// A map that fits the window gets nothing: on the landing it starts below the fold, and that distance is not padding.
function offscreenBelow(container: HTMLElement) {
  const rect = container.getBoundingClientRect();
  if (rect.height <= window.innerHeight) return 0;
  return Math.min(Math.max(0, rect.bottom - window.innerHeight), rect.height / 2);
}

const iconFor = (marker: MapMarker) =>
  L.divIcon({ className: '', iconSize: [0, 0], html: marker.label ? pinHtml(marker.label, marker.icon, !!marker.active) : DOT_HTML });

function ThemedTiles() {
  const theme = useDocumentTheme();
  if (theme === 'dark') {
    return (
      <>
        <TileLayer key="dark-base" url={`${ESRI}Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`} attribution="Tiles © Esri" maxZoom={16} />
        <TileLayer key="dark-ref" url={`${ESRI}Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`} maxZoom={16} />
      </>
    );
  }
  return <TileLayer key="light" url={`${ESRI}World_Street_Map/MapServer/tile/{z}/{y}/{x}`} attribution="Tiles © Esri" maxZoom={19} />;
}

function frameMarkers(map: L.Map, markers: MapMarker[], zoom?: number) {
  const points = markers.map((marker) => L.latLng(marker.point.lat, marker.point.lng));
  if (points.length > 1) {
    map.fitBounds(L.latLngBounds(points), {
      paddingTopLeft: L.point(FIT_PADDING_X, FIT_PADDING_TOP),
      paddingBottomRight: L.point(FIT_PADDING_X, FIT_PADDING_BOTTOM + offscreenBelow(map.getContainer())),
      maxZoom: 13,
    });
  } else if (points[0]) {
    map.setView(points[0], zoom ?? 14);
  }
}

function Viewport({ markers, fitKey, zoom }: Pick<MapViewProps, 'markers' | 'fitKey' | 'zoom'>) {
  const map = useMap();
  const fitted = useRef<string | null>(null);
  const latest = useRef({ markers, zoom });

  useEffect(() => {
    latest.current = { markers, zoom };
  }, [markers, zoom]);

  useEffect(() => {
    if (fitted.current === fitKey) return;
    fitted.current = fitKey;
    frameMarkers(map, markers, zoom);
  }, [map, markers, fitKey, zoom]);

  // Empty result after switching region: move to the new region instead of staying on the old one.
  const { region } = useRegion();
  useEffect(() => {
    if (markers.length > 0) return;
    const { center } = getRegion(region);
    map.setView([center.lat, center.lng], region === DEFAULT_REGION ? CITY_ZOOM : REGION_ZOOM);
  }, [map, region, markers.length]);

  useEffect(() => {
    const container = map.getContainer();
    let hidden = container.clientWidth === 0;
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
      const shown = hidden && container.clientWidth > 0;
      hidden = container.clientWidth === 0;
      if (shown) frameMarkers(map, latest.current.markers, latest.current.zoom);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  return null;
}

function ActiveFollower({ markers }: { markers: MapMarker[] }) {
  const map = useMap();
  const active = markers.find((marker) => marker.active);

  useEffect(() => {
    if (active) map.panInside(L.latLng(active.point.lat, active.point.lng), { padding: [64, 64] });
  }, [map, active]);

  return null;
}

function Picker({ onPick }: { onPick: NonNullable<MapViewProps['onPick']> }) {
  useMapEvents({ click: (event) => onPick({ lat: event.latlng.lat, lng: event.latlng.lng }) });
  return null;
}

function BackgroundClick({ onClick }: { onClick: () => void }) {
  useMapEvents({ click: onClick });
  return null;
}

function ControlButton({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-9 place-items-center text-fg-2 transition-colors duration-150 hover:bg-s3 hover:text-fg focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent active:bg-s3 disabled:pointer-events-none disabled:opacity-35 md:size-8"
    >
      {children}
    </button>
  );
}

const CONTROL_GROUP = 'flex flex-col overflow-hidden rounded-[10px] border border-line-2 bg-s1 shadow-2';

function MapControls({ markers, zoom }: Pick<MapViewProps, 'markers' | 'zoom'>) {
  const t = useTranslations('map');
  const map = useMap();
  const ref = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState(() => map.getZoom());
  useMapEvents({ zoomend: () => setLevel(map.getZoom()) });

  // Clicks and wheel on the controls must not reach the map (no stray map clicks or double-click zoom).
  useEffect(() => {
    if (!ref.current) return;
    L.DomEvent.disableClickPropagation(ref.current);
    L.DomEvent.disableScrollPropagation(ref.current);
  }, []);

  return (
    <div ref={ref} className="absolute top-3 right-3 z-[800] flex flex-col gap-2">
      <div className={CONTROL_GROUP}>
        <ControlButton label={t('zoomIn')} disabled={level >= map.getMaxZoom()} onClick={() => map.zoomIn()}>
          <Plus size={16} strokeWidth={1.75} />
        </ControlButton>
        <span aria-hidden className="mx-2 h-px bg-line" />
        <ControlButton label={t('zoomOut')} disabled={level <= map.getMinZoom()} onClick={() => map.zoomOut()}>
          <Minus size={16} strokeWidth={1.75} />
        </ControlButton>
      </div>
      {markers.length > 0 && (
        <div className={CONTROL_GROUP}>
          <ControlButton label={markers.length > 1 ? t('showAll') : t('recenter')} onClick={() => frameMarkers(map, markers, zoom)}>
            <Scan size={16} strokeWidth={1.75} />
          </ControlButton>
        </div>
      )}
    </div>
  );
}

function TwoFingerHint() {
  const t = useTranslations('map');
  const map = useMap();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const container = map.getContainer();
    let timer = 0;
    const onTouch = (event: TouchEvent) => {
      if (event.touches.length !== 1) return setVisible(false);
      setVisible(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setVisible(false), HINT_MS);
    };
    container.addEventListener('touchmove', onTouch, { passive: true });
    return () => {
      container.removeEventListener('touchmove', onTouch);
      window.clearTimeout(timer);
    };
  }, [map]);

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 z-[600] grid place-items-center bg-black/45 px-6 text-center text-sm font-medium text-white transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`}
    >
      {t('twoFingers')}
    </div>
  );
}

// Below this zoom the approximate-area circle is a few pixels wide and reads as a stray ring under the pin.
const AREA_MIN_ZOOM = 13;

function ApproximateAreas({ markers }: { markers: MapMarker[] }) {
  const map = useMap();
  const accent = useAccent();
  const [level, setLevel] = useState(() => map.getZoom());
  useMapEvents({ zoomend: () => setLevel(map.getZoom()) });
  if (level < AREA_MIN_ZOOM) return null;

  return markers
    .filter((marker) => marker.approximate)
    .map((marker) => (
      <Circle
        key={marker.id}
        center={[marker.point.lat, marker.point.lng]}
        radius={APPROXIMATE_RADIUS_METERS}
        pathOptions={{
          color: accent,
          weight: 1,
          opacity: marker.active ? 0.9 : 0.5,
          dashArray: '3 4',
          fillColor: accent,
          fillOpacity: marker.active ? 0.2 : 0.08,
        }}
      />
    ));
}

export default function LeafletMap({
  markers,
  fitKey,
  zoom,
  pickable,
  followActive,
  onMarkerClick,
  onMarkerHover,
  onMapClick,
  onPick,
}: MapViewProps) {
  const mobile = useIsMobile();
  const touch = useMemo(() => L.Browser.mobile, []);
  const { region } = useRegion();
  const { center } = getRegion(region);

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={region === DEFAULT_REGION ? CITY_ZOOM : REGION_ZOOM}
      zoomControl={false}
      attributionControl={false}
      zoomSnap={0.25}
      scrollWheelZoom={!mobile}
      dragging={!touch}
      className={`absolute inset-0 z-0 ${pickable ? 'cursor-crosshair' : ''}`}
    >
      <AttributionControl position="bottomright" prefix={LEAFLET_CREDIT} />
      <MapControls markers={markers} zoom={zoom} />
      <ThemedTiles />
      <Viewport markers={markers} fitKey={fitKey} zoom={zoom} />
      {followActive && <ActiveFollower markers={markers} />}
      {pickable && onPick && <Picker onPick={onPick} />}
      {onMapClick && <BackgroundClick onClick={onMapClick} />}
      {touch && <TwoFingerHint />}
      <ApproximateAreas markers={markers} />
      {markers.map((marker) => (
        <Marker
        key={marker.id}
          position={[marker.point.lat, marker.point.lng]}
          icon={iconFor(marker)}
          draggable={marker.draggable}
          zIndexOffset={marker.active ? 1000 : 0}
          eventHandlers={{
            click: () => onMarkerClick?.(marker.id),
            mouseover: () => onMarkerHover?.(marker.id),
            mouseout: () => onMarkerHover?.(null),
            dragend: (event) => {
              const point = (event.target as L.Marker).getLatLng();
              onPick?.({ lat: point.lat, lng: point.lng });
            },
          }}
        />
      ))}
    </MapContainer>
  );
}
