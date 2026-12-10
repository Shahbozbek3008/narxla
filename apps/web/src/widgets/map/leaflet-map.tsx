'use client';

import { APPROXIMATE_RADIUS_METERS, DEFAULT_REGION, getRegion } from '@e-master/api';
import { useDocumentTheme, useIsMobile } from '@e-master/ui';
import L from 'leaflet';
import { useTranslations } from 'next-intl';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Circle, MapContainer, Marker, TileLayer, useMap, useMapEvents, ZoomControl } from 'react-leaflet';
import { useRegion } from '@/shared/region';
import type { MapMarker, MapViewProps } from './types';

// With no markers the map frames the visitor's region: the capital is a city, the rest are whole regions.
const CITY_ZOOM = 11;
const REGION_ZOOM = 9;
const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
const AMBER = '#F4A93B';
const HINT_MS = 1400;

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const glyphHtml = (path: string, active: boolean) =>
  `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;color:${active ? 'var(--on-accent)' : 'var(--accent-text)'}"><path d="${escapeHtml(path)}"/></svg>`;

const pillHtml = (label: string, icon: string | undefined, active: boolean) =>
  `<div style="position:absolute;transform:translate(-50%,-50%);height:26px;padding:0 10px 0 ${icon ? 8 : 10}px;gap:5px;border-radius:999px;display:flex;align-items:center;white-space:nowrap;font:600 12px/1 var(--font-inter),Inter,system-ui,sans-serif;background:${active ? 'var(--accent)' : 'var(--s1)'};color:${active ? 'var(--on-accent)' : 'var(--fg)'};border:1px solid ${active ? 'var(--accent)' : 'var(--line-2)'};box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;${active ? 'scale:1.1;animation:pill-pop .32s cubic-bezier(.16,1,.3,1)' : ''}">${icon ? glyphHtml(icon, active) : ''}${escapeHtml(label)}</div>`;

const DOT_HTML =
  '<div style="position:absolute;transform:translate(-50%,-50%);width:20px;height:20px;border-radius:999px;background:var(--accent);border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.45)"></div>';

const FIT_PADDING_X = 64;
const FIT_PADDING_TOP = 80;
const FIT_PADDING_BOTTOM = 32;

const offscreenBelow = (container: HTMLElement) => Math.max(0, container.getBoundingClientRect().bottom - window.innerHeight);

const iconFor = (marker: MapMarker) =>
  L.divIcon({ className: '', iconSize: [0, 0], html: marker.label ? pillHtml(marker.label, marker.icon, !!marker.active) : DOT_HTML });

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
      zoomSnap={0.25}
      scrollWheelZoom={!mobile}
      dragging={!touch}
      className={`absolute inset-0 z-0 ${pickable ? 'cursor-crosshair' : ''}`}
    >
      <ZoomControl position="topright" />
      <ThemedTiles />
      <Viewport markers={markers} fitKey={fitKey} zoom={zoom} />
      {followActive && <ActiveFollower markers={markers} />}
      {pickable && onPick && <Picker onPick={onPick} />}
      {onMapClick && <BackgroundClick onClick={onMapClick} />}
      {touch && <TwoFingerHint />}
      {markers.map((marker) => (
        <Fragment key={marker.id}>
          {marker.approximate && (
            <Circle
              center={[marker.point.lat, marker.point.lng]}
              radius={APPROXIMATE_RADIUS_METERS}
              pathOptions={{ color: AMBER, weight: 1, fillColor: AMBER, fillOpacity: marker.active ? 0.25 : 0.12 }}
            />
          )}
          <Marker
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
        </Fragment>
      ))}
    </MapContainer>
  );
}
