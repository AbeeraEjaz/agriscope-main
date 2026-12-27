import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Satellite,
  Layers,
  Calendar,
  Crosshair,
  Sparkles,
  CheckCircle2,
  Droplets,
  X,
  AlertCircle,
  Clock,
  Sun,
  Thermometer,
  Wind,
  CloudSun,
  Search,
  MapPin,
  Maximize2,
  Lock,
  Unlock,
} from 'lucide-react';
import { cropAiApi, CropClassificationResult } from '../../api/cropAi';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

export const LiveSatellitePage: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayerRef = useRef<L.TileLayer | null>(null);
  const overlayLayerRef = useRef<L.TileLayer | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const patchBoxRef = useRef<L.Rectangle | null>(null);

  const [searchParams] = useSearchParams();
  const queryLat = parseFloat(searchParams.get('lat') || '');
  const queryLng = parseFloat(searchParams.get('lng') || '');
  const initialLat = !isNaN(queryLat) ? queryLat : 38.4851;
  const initialLng = !isNaN(queryLng) ? queryLng : -98.2341;

  // Controls state
  const [selectedCoord, setSelectedCoord] = useState<{ lat: number; lng: number }>({
    lat: initialLat,
    lng: initialLng,
  });
  const [showLocationLabels, setShowLocationLabels] = useState<boolean>(true);
  const [dateRange, setDateRange] = useState<string>('18/06/2025');
  const [areaMode, setAreaMode] = useState<string>('Field Parcel (Custom Patch)');

  // Flexible Patch Size (meters)
  const [patchWidthM, setPatchWidthM] = useState<number>(240);
  const [patchHeightM, setPatchHeightM] = useState<number>(240);
  const [lockSquare, setLockSquare] = useState<boolean>(false);

  // Location Search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchResults, setSearchResults] = useState<
    Array<{ id: number; name: string; admin1?: string; country?: string; latitude: number; longitude: number }>
  >([]);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Inference state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<CropClassificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Apply USDA NAIP / Esri High-Res satellite imagery + optional location labels overlay
  const applySatelliteLayer = (map: L.Map, showLabels: boolean) => {
    if (baseLayerRef.current) {
      map.removeLayer(baseLayerRef.current);
      baseLayerRef.current = null;
    }
    if (overlayLayerRef.current) {
      map.removeLayer(overlayLayerRef.current);
      overlayLayerRef.current = null;
    }

    const esriUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    const esriAttrib =
      'Tiles &copy; Esri &mdash; Source: Esri, USDA NAIP, USGS, GeoEye, Getmapping, IGN, IGP';

    // Global high-resolution satellite base
    baseLayerRef.current = L.tileLayer(esriUrl, {
      attribution: esriAttrib,
      maxZoom: 19,
    }).addTo(map);

    // Optional location names & boundaries filter overlay
    if (showLabels) {
      overlayLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 19,
        }
      ).addTo(map);
    }
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapRef.current) return;

    delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    const initialCenter: [number, number] = [initialLat, initialLng];
    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: 14,
      zoomControl: true,
    });
    mapRef.current = map;

    applySatelliteLayer(map, showLocationLabels);

    // Map Click Listener
    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      setSelectedCoord({ lat, lng });
      setError(null);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Re-apply labels filter whenever toggled
  useEffect(() => {
    if (!mapRef.current) return;
    applySatelliteLayer(mapRef.current, showLocationLabels);
  }, [showLocationLabels]);

  // Redraw marker and flexible patch box whenever coordinates or patch size changes
  useEffect(() => {
    drawPatch(selectedCoord.lat, selectedCoord.lng, patchWidthM, patchHeightM);
  }, [selectedCoord, patchWidthM, patchHeightM, areaMode]);

  const drawPatch = (lat: number, lng: number, widthM: number, heightM: number) => {
    if (!mapRef.current) return;

    // Remove existing marker & patch
    if (markerRef.current) {
      mapRef.current.removeLayer(markerRef.current);
    }
    if (patchBoxRef.current) {
      mapRef.current.removeLayer(patchBoxRef.current);
    }

    // Custom Target Pin Icon
    const customIcon = L.divIcon({
      className: 'custom-satellite-pin',
      html: `
        <div style="position: relative; width: 32px; height: 32px; transform: translate(-16px, -16px);">
          <div style="position: absolute; inset: 0; background: rgba(16, 185, 129, 0.35); border-radius: 9999px; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          <div style="position: absolute; top: 6px; left: 6px; width: 20px; height: 20px; background: #059669; border: 2.5px solid #ffffff; border-radius: 9999px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.4);"></div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    markerRef.current = L.marker([lat, lng], { icon: customIcon }).addTo(mapRef.current);

    // Accurate meters-to-degrees conversion at current latitude
    const effectiveH = areaMode === 'Single Point' ? 40 : heightM;
    const effectiveW = areaMode === 'Single Point' ? 40 : widthM;
    const deltaLat = (effectiveH / 2) / 111320;
    const cosLat = Math.max(0.15, Math.cos((lat * Math.PI) / 180));
    const deltaLng = (effectiveW / 2) / (111320 * cosLat);

    const bounds: L.LatLngBoundsExpression = [
      [lat - deltaLat, lng - deltaLng],
      [lat + deltaLat, lng + deltaLng],
    ];

    patchBoxRef.current = L.rectangle(bounds, {
      color: '#10b981',
      weight: 2.5,
      dashArray: '6, 6',
      fillColor: '#10b981',
      fillOpacity: 0.18,
    }).addTo(mapRef.current);
  };

  const handleLocationSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    setIsSearching(true);
    setSearchError(null);
    try {
      const resp = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`
      );
      const data = await resp.json();
      if (data.results && data.results.length > 0) {
        setSearchResults(data.results);
      } else {
        setSearchResults([]);
        setSearchError('No matching location found.');
      }
    } catch {
      setSearchError('Location search service unavailable.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSearchResult = (loc: { latitude: number; longitude: number; name: string }) => {
    setSelectedCoord({ lat: loc.latitude, lng: loc.longitude });
    setSearchResults([]);
    setSearchQuery(loc.name);
    if (mapRef.current) {
      mapRef.current.flyTo([loc.latitude, loc.longitude], 14, { duration: 1.2 });
    }
  };

  const handleWidthChange = (val: number) => {
    const clamped = Math.max(50, Math.min(2000, val));
    setPatchWidthM(clamped);
    if (lockSquare) setPatchHeightM(clamped);
  };

  const handleHeightChange = (val: number) => {
    const clamped = Math.max(50, Math.min(2000, val));
    setPatchHeightM(clamped);
    if (lockSquare) setPatchWidthM(clamped);
  };

  const handleClassifyArea = async () => {
    // Automatically turn off location labels filter so pure USDA NAIP satellite imagery is shown and used
    setShowLocationLabels(false);
    setIsAnalyzing(true);
    setError(null);
    const effectiveW = areaMode === 'Single Point' ? 40 : patchWidthM;
    const effectiveH = areaMode === 'Single Point' ? 40 : patchHeightM;
    try {
      const res = await cropAiApi.classifySatelliteArea({
        lat: selectedCoord.lat,
        lng: selectedCoord.lng,
        layer: 'USDA NAIP',
        date: dateRange,
        area_mode: `${areaMode} (${effectiveW}x${effectiveH}m)`,
        patch_width_m: effectiveW,
        patch_height_m: effectiveH,
      });
      setResult(res);
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to classify satellite area.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Satellite className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            Live Satellite Map Classification
          </h1>
          <p className="text-sm text-muted-foreground">
            Search any location or click an agricultural field to place a flexible patch box, switch satellite layers, classify the crop, and calculate water loss.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs px-2.5 py-1 flex items-center gap-1.5 bg-background">
            <Crosshair className="h-3.5 w-3.5 text-emerald-600" />
            {selectedCoord.lat.toFixed(4)}, {selectedCoord.lng.toFixed(4)}
          </Badge>
        </div>
      </div>

      {/* Location Search Bar */}
      <div className="relative z-30">
        <form onSubmit={handleLocationSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any city, state, country, or farm region (e.g. Punjab, Fresno, Nile Delta, Kansas)..."
              className="w-full text-sm bg-card border border-border rounded-lg pl-9 pr-3 py-2 text-foreground focus:ring-2 focus:ring-emerald-500 focus:outline-none shadow-xs"
            />
          </div>
          <Button
            type="submit"
            disabled={isSearching}
            variant="outline"
            className="px-4 font-semibold text-xs gap-1.5 bg-card"
          >
            {isSearching ? 'Searching...' : 'Find Location'}
          </Button>
        </form>

        {searchError && (
          <p className="text-xs text-destructive mt-1">{searchError}</p>
        )}

        {searchResults.length > 0 && (
          <div className="absolute left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-xl overflow-hidden divide-y divide-border max-h-60 overflow-y-auto">
            {searchResults.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelectSearchResult(loc)}
                className="w-full text-left px-3.5 py-2.5 text-xs hover:bg-accent flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span className="font-semibold text-foreground">{loc.name}</span>
                  <span className="text-muted-foreground">
                    {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {loc.latitude.toFixed(2)}, {loc.longitude.toFixed(2)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Map View Column */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <Card className="overflow-hidden border border-border shadow-md relative">
            <div ref={mapContainerRef} className="h-[640px] w-full z-10" />

            {/* In-Map Guide Banner */}
            <div className="absolute top-4 left-4 z-20 bg-background/90 backdrop-blur-md border border-border p-3 rounded-xl shadow-lg max-w-xs pointer-events-none">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-foreground">
                <span className="flex items-center gap-1.5">
                  <Crosshair className="h-4 w-4 text-emerald-600" />
                  {areaMode === 'Single Point' ? '40×40m Point Target' : `${patchWidthM}×${patchHeightM}m Patch`}
                </span>
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                  USDA NAIP {showLocationLabels ? '• Labels ON' : '• Pure Satellite'}
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Click anywhere on an agricultural parcel to move the green selection box, or resize it in the sidebar.
              </p>
            </div>
          </Card>
        </div>

        {/* Control Sidebar Column */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Layers className="h-5 w-5 text-emerald-600" />
              <h2 className="text-base font-bold text-foreground">Satellite & Patch Controls</h2>
            </div>

            {/* Satellite Source & Location Names Filter */}
            <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Satellite className="h-3.5 w-3.5 text-emerald-600" />
                  Satellite Imagery
                </span>
                <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
                  USDA NAIP / Esri
                </Badge>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border/60">
                <div>
                  <span className="text-xs font-medium text-foreground block">
                    Location Names Filter
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    Auto-turns OFF on prediction for pure USDA imagery
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLocationLabels((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    showLocationLabels ? 'bg-emerald-600' : 'bg-muted-foreground/30'
                  }`}
                  role="switch"
                  aria-checked={showLocationLabels}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                      showLocationLabels ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Date Range */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                Observation Date
              </label>
              <input
                type="text"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                placeholder="DD/MM/YYYY"
                className="w-full text-sm bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <span className="text-[11px] text-muted-foreground">Used for MODIS daily imagery & weather window</span>
            </div>

            {/* Area Mode */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Crosshair className="h-3.5 w-3.5 text-emerald-600" />
                Classification Area Mode
              </label>
              <select
                value={areaMode}
                onChange={(e) => {
                  const mode = e.target.value;
                  setAreaMode(mode);
                  if (mode === 'Regional Grid') {
                    setPatchWidthM(1000);
                    setPatchHeightM(1000);
                  } else if (mode === 'Field Parcel (240x240)') {
                    setPatchWidthM(240);
                    setPatchHeightM(240);
                  }
                }}
                className="w-full text-sm bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="Single Point">Single Point Coordinate (40×40m)</option>
                <option value="Field Parcel (Custom Patch)">Flexible Field Patch (Custom Size)</option>
                <option value="Field Parcel (240x240)">Standard CNN Parcel (240×240m)</option>
                <option value="Regional Grid">Regional Grid (1000×1000m)</option>
              </select>
            </div>

            {/* Flexible Patch Resizer */}
            {areaMode !== 'Single Point' && (
              <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <Maximize2 className="h-3.5 w-3.5 text-emerald-600" />
                    Flexible Patch Size
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !lockSquare;
                      setLockSquare(next);
                      if (next) setPatchHeightM(patchWidthM);
                    }}
                    className={`text-[10px] px-2 py-0.5 rounded border flex items-center gap-1 transition-colors ${
                      lockSquare
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-background text-muted-foreground border-border hover:text-foreground'
                    }`}
                  >
                    {lockSquare ? <Lock className="h-2.5 w-2.5" /> : <Unlock className="h-2.5 w-2.5" />}
                    {lockSquare ? '1:1 Locked' : 'Free Crop'}
                  </button>
                </div>

                {/* Quick Presets */}
                <div className="grid grid-cols-4 gap-1.5">
                  {[120, 240, 500, 1000].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        setPatchWidthM(sz);
                        setPatchHeightM(sz);
                      }}
                      className={`text-[10px] py-1 rounded border font-medium transition-colors ${
                        patchWidthM === sz && patchHeightM === sz
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-background text-foreground border-border hover:bg-accent'
                      }`}
                    >
                      {sz}m
                    </button>
                  ))}
                </div>

                {/* Width Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-foreground">Width</span>
                    <span className="font-mono font-semibold text-foreground">{patchWidthM} m</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={2000}
                    step={10}
                    value={patchWidthM}
                    onChange={(e) => handleWidthChange(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>

                {/* Height Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-foreground">Height</span>
                    <span className="font-mono font-semibold text-foreground">{patchHeightM} m</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={2000}
                    step={10}
                    value={patchHeightM}
                    onChange={(e) => handleHeightChange(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>

                <div className="flex justify-between text-[11px] pt-1 border-t border-border/60 text-muted-foreground">
                  <span>Patch Coverage:</span>
                  <span className="font-semibold text-foreground">
                    {((patchWidthM * patchHeightM) / 10000).toFixed(2)} ha ({(((patchWidthM * patchHeightM) / 10000) * 2.471).toFixed(2)} ac)
                  </span>
                </div>
              </div>
            )}

            {/* Coordinates Display */}
            <div className="p-3 rounded-lg bg-muted/40 border border-border space-y-1">
              <span className="text-[11px] text-muted-foreground block font-medium">Selected Field Coordinates:</span>
              <div className="font-mono text-xs text-foreground font-semibold flex justify-between">
                <span>Lat: {selectedCoord.lat.toFixed(5)}°</span>
                <span>Lng: {selectedCoord.lng.toFixed(5)}°</span>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Action Trigger */}
            <Button
              onClick={handleClassifyArea}
              disabled={isAnalyzing}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 flex items-center justify-center gap-2 shadow-sm"
            >
              {isAnalyzing ? (
                <>
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Classifying Selected Area...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Classify Selected Area
                </>
              )}
            </Button>
          </Card>

          {/* Quick System Note */}
          <Card className="p-4 bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 text-xs text-muted-foreground space-y-1.5">
            <span className="font-semibold text-emerald-800 dark:text-emerald-300 block">
              Satellite & Hydrology Fusion:
            </span>
            <p>
              When an area is classified, AgriScope automatically fuses the identified crop's FAO-56 crop factor (Kc) with local solar and temperature conditions to recommend exact irrigation depth.
            </p>
          </Card>
        </div>
      </div>

      {/* Satellite Analysis Results Modal */}
      {(isAnalyzing || result) && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-card border border-border rounded-2xl max-w-3xl w-full p-6 shadow-2xl relative max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setResult(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-muted text-muted-foreground transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {isAnalyzing && (
              <div className="p-12 flex flex-col items-center justify-center text-center space-y-4">
                <div className="relative">
                  <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600" />
                  <Satellite className="h-6 w-6 text-emerald-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <h3 className="text-lg font-bold text-foreground">Analyzing Selected Field Area...</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Extracting {patchWidthM}×{patchHeightM}m high-resolution aerial patch from USDA NAIP / Esri Imagery and running custom CNN inference.
                </p>
              </div>
            )}

            {!isAnalyzing && result && (
              <div className="space-y-6">
                {/* Header Result */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">
                        Satellite Crop Analysis Results
                      </span>
                      <h2 className="text-2xl font-black text-foreground">
                        {result.predicted_crop}
                      </h2>
                    </div>
                  </div>

                  <div className="text-right">
                    <Badge className="bg-emerald-600 text-white text-sm px-3.5 py-1 font-bold">
                      {result.confidence}% Model Confidence
                    </Badge>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Mode: {result.area_mode}
                    </p>
                  </div>
                </div>

                {/* Patch & Agronomic Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                      Agronomic Information
                    </h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {result.description}
                    </p>
                    <div className="pt-2 text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Growing Season:</span>
                        <span className="font-semibold text-foreground">{result.season}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Primary Belts:</span>
                        <span className="font-semibold text-foreground">{result.regions}</span>
                      </div>
                    </div>
                  </div>

                  {/* Class Probabilities */}
                  <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                      Class Probabilities
                    </h4>
                    <div className="space-y-1.5">
                      {result.probabilities.slice(0, 4).map((item) => (
                        <div key={item.crop} className="space-y-0.5">
                          <div className="flex justify-between text-xs">
                            <span className={item.crop === result.predicted_crop ? 'font-bold text-emerald-600' : 'text-foreground'}>
                              {item.crop}
                            </span>
                            <span className="font-medium text-muted-foreground">{item.probability}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                item.crop === result.predicted_crop ? 'bg-emerald-600' : 'bg-emerald-400/30'
                              }`}
                              style={{ width: `${item.probability}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Atmospheric & Solar Weather Conditions Detected */}
                {result.evapotranspiration?.weather_snapshot && (
                  <div className="p-4 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 space-y-3">
                    <div className="flex items-center justify-between border-b border-amber-200/60 dark:border-amber-800/40 pb-2">
                      <div className="flex items-center gap-2">
                        <CloudSun className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                          Detected Atmospheric & Solar Conditions (Live Patch Feed)
                        </h4>
                      </div>
                      <Badge className="bg-amber-600 text-white text-[11px] px-2 py-0.5 font-medium">
                        {(result.evapotranspiration.weather_snapshot as any)?.condition || 'Clear Sky / Sunny'}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div className="p-2.5 rounded-lg bg-background/80 border border-border">
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-medium">
                          <Sun className="h-3 w-3 text-amber-500" /> Solar Irradiance
                        </span>
                        <span className="text-base font-bold text-foreground">
                          {result.evapotranspiration.weather_snapshot.solar_radiation_mj} <span className="text-xs font-normal text-muted-foreground">MJ/m²/d</span>
                        </span>
                        <span className="text-[9px] text-muted-foreground block">Thermodynamic energy</span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-background/80 border border-border">
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-medium">
                          <Thermometer className="h-3 w-3 text-red-500" /> Air Temperature
                        </span>
                        <span className="text-base font-bold text-foreground">
                          {result.evapotranspiration.weather_snapshot.temperature_c}°C
                        </span>
                        <span className="text-[9px] text-muted-foreground block">Thermal heat drive</span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-background/80 border border-border">
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-medium">
                          <Droplets className="h-3 w-3 text-blue-500" /> Relative Humidity
                        </span>
                        <span className="text-base font-bold text-foreground">
                          {result.evapotranspiration.weather_snapshot.humidity_pct}%
                        </span>
                        <span className="text-[9px] text-muted-foreground block">Atmospheric thirst (VPD)</span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-background/80 border border-border">
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-medium">
                          <Wind className="h-3 w-3 text-teal-500" /> Wind Velocity
                        </span>
                        <span className="text-base font-bold text-foreground">
                          {result.evapotranspiration.weather_snapshot.wind_speed_ms} <span className="text-xs font-normal text-muted-foreground">m/s</span>
                        </span>
                        <span className="text-[9px] text-muted-foreground block">Vapor transport speed</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Hydrological Water Loss & Irrigation Advisory (The Key Fusion!) */}
                {result.evapotranspiration && (
                  <div className="p-5 rounded-xl bg-gradient-to-br from-blue-50/70 to-emerald-50/70 dark:from-blue-950/20 dark:to-emerald-950/20 border border-blue-200 dark:border-blue-900/60 space-y-4">
                    <div className="flex items-center justify-between border-b border-blue-200/60 dark:border-blue-800/40 pb-2">
                      <div className="flex items-center gap-2">
                        <Droplets className="h-5 w-5 text-blue-600" />
                        <h4 className="text-sm font-bold text-foreground">
                          Fused Satellite & Weather Water Advisory
                        </h4>
                      </div>
                      <Badge variant="outline" className="text-xs bg-background text-blue-700 dark:text-blue-300 border-blue-300">
                        Kc: {result.evapotranspiration.crop_coefficient_kc}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-3 rounded-lg bg-background/80 border border-border">
                        <span className="text-[11px] text-muted-foreground block">Daily Crop Evaporation (ETc)</span>
                        <span className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
                          {result.evapotranspiration.crop_evapotranspiration_etc_mm_day} mm/day
                        </span>
                        <span className="text-[10px] text-muted-foreground block">
                          Ref ET0: {result.evapotranspiration.reference_et0_mm_day} mm
                        </span>
                      </div>

                      <div className="p-3 rounded-lg bg-background/80 border border-border">
                        <span className="text-[11px] text-muted-foreground block">Water Depletion Rate</span>
                        <span className="text-lg font-extrabold text-foreground">
                          {result.evapotranspiration.water_requirement_liters_per_hectare.toLocaleString()} L/ha
                        </span>
                        <span className="text-[10px] text-muted-foreground block">
                          ~{result.evapotranspiration.water_requirement_liters_per_acre.toLocaleString()} L/acre
                        </span>
                      </div>

                      <div className="p-3 rounded-lg bg-background/80 border border-border">
                        <span className="text-[11px] text-muted-foreground block">Recommended Irrigation</span>
                        <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {result.evapotranspiration.irrigation_advice.recommended_duration_minutes} mins
                        </span>
                        <span className="text-[10px] text-muted-foreground block">
                          At 7.5 mm/hr discharge
                        </span>
                      </div>
                    </div>

                    {result.patch_dimensions && (
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-background/70 border border-border text-xs">
                        <span className="text-muted-foreground">
                          Selected Patch: <strong className="text-foreground">{result.patch_dimensions.width_m}m × {result.patch_dimensions.height_m}m</strong> ({result.patch_dimensions.area_ha} ha / {result.patch_dimensions.area_acres} ac)
                        </span>
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          Total Patch Water Need: {result.patch_dimensions.total_patch_liters_day.toLocaleString()} L/day
                        </span>
                      </div>
                    )}

                    {/* Multi-Horizon Irrigation Schedule (Day / Week / Month) */}
                    {result.evapotranspiration.irrigation_schedule_horizons && (
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 rounded-lg bg-background/70 border border-border">
                          <span className="text-[10px] text-muted-foreground block">Day-Wise</span>
                          <span className="text-xs font-bold text-foreground">
                            {result.evapotranspiration.irrigation_schedule_horizons.daily.runtime_minutes} mins
                          </span>
                          <span className="text-[10px] text-blue-600 block">
                            {result.evapotranspiration.irrigation_schedule_horizons.daily.liters_per_acre.toLocaleString()} L/ac
                          </span>
                        </div>
                        <div className="p-2 rounded-lg bg-background/70 border border-border">
                          <span className="text-[10px] text-muted-foreground block">Week-Wise (7d)</span>
                          <span className="text-xs font-bold text-foreground">
                            {result.evapotranspiration.irrigation_schedule_horizons.weekly.runtime_hours} hrs
                          </span>
                          <span className="text-[10px] text-blue-600 block">
                            {result.evapotranspiration.irrigation_schedule_horizons.weekly.liters_per_acre.toLocaleString()} L/ac
                          </span>
                        </div>
                        <div className="p-2 rounded-lg bg-background/70 border border-border">
                          <span className="text-[10px] text-muted-foreground block">Month-Wise (30d)</span>
                          <span className="text-xs font-bold text-foreground">
                            {result.evapotranspiration.irrigation_schedule_horizons.monthly.runtime_hours} hrs
                          </span>
                          <span className="text-[10px] text-blue-600 block">
                            {result.evapotranspiration.irrigation_schedule_horizons.monthly.liters_per_acre.toLocaleString()} L/ac
                          </span>
                        </div>
                      </div>
                    )}

                    <p className="text-xs text-muted-foreground bg-background/50 p-2.5 rounded-lg border border-border">
                      <strong className="text-foreground">Field Advisory:</strong>{' '}
                      {result.evapotranspiration.irrigation_advice.timing}{' '}
                      {result.evapotranspiration.irrigation_advice.efficiency_tip}
                    </p>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <Button
                    onClick={() => setResult(null)}
                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    Close & Return to Map
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export default LiveSatellitePage;
