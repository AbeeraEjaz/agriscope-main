import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Layers,
  ArrowRight,
  CheckCircle2,
  MapPin,
  X,
  AlertCircle,
  Droplets,
  Sun,
  Thermometer,
  Wind,
  CloudSun,
} from 'lucide-react';
import { cropAiApi, CropSampleCard, CropClassificationResult } from '../../api/cropAi';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

export const SamplesPage: React.FC = () => {
  const [samples, setSamples] = useState<CropSampleCard[]>([]);
  const [isLoadingSamples, setIsLoadingSamples] = useState(true);
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);
  const [isInferring, setIsInferring] = useState(false);
  const [result, setResult] = useState<CropClassificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSamples = async () => {
      try {
        const res = await cropAiApi.getSamples();
        setSamples(res.samples);
      } catch (err) {
        console.error('Failed to load crop samples:', err);
      } finally {
        setIsLoadingSamples(false);
      }
    };
    fetchSamples();
  }, []);

  const handleTestSample = async (crop: string) => {
    setSelectedCrop(crop);
    setIsInferring(true);
    setError(null);
    try {
      const res = await cropAiApi.predictSample(crop);
      setResult(res);
    } catch (err: any) {
      setError(err?.response?.data?.detail || `Failed to evaluate sample for ${crop}`);
    } finally {
      setIsInferring(false);
    }
  };

  const handleCloseModal = () => {
    setSelectedCrop(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Layers className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          Interactive Crop Sample Gallery
        </h1>
        <p className="text-sm text-muted-foreground">
          Explore benchmark aerial and field sample datasets representing each of our 6 supported agricultural crop classes. Click any card to test real-time CNN inference.
        </p>
      </div>

      {isLoadingSamples ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="p-4 space-y-3 animate-pulse">
              <div className="h-44 bg-muted rounded-lg" />
              <div className="h-4 bg-muted rounded w-2/3" />
              <div className="h-3 bg-muted rounded w-full" />
              <div className="h-3 bg-muted rounded w-4/5" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {samples.map((s) => (
            <Card
              key={s.crop}
              className="overflow-hidden hover:border-emerald-500 transition-all duration-300 flex flex-col justify-between group shadow-sm hover:shadow-md"
            >
              <div>
                <div className="relative aspect-[4/3] bg-muted overflow-hidden">
                  <img
                    src={s.url}
                    alt={s.crop}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&auto=format&fit=crop&q=80';
                    }}
                  />
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-black/60 backdrop-blur-md text-white border-none font-medium">
                      Kc: {s.kc}
                    </Badge>
                  </div>
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-foreground">{s.crop}</h3>
                    <Badge variant="outline" className="text-xs">
                      {s.season}
                    </Badge>
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                    {s.description}
                  </p>

                  <div className="pt-2 text-xs text-muted-foreground flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{s.regions}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0">
                <Button
                  onClick={() => handleTestSample(s.crop)}
                  disabled={isInferring && selectedCrop === s.crop}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium flex items-center justify-center gap-2"
                >
                  {isInferring && selectedCrop === s.crop ? (
                    <>
                      <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                      Classifying...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      Test Sample Inference
                      <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </>
                  )}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Inference Modal */}
      {(isInferring || result || error) && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-card border border-border rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-muted text-muted-foreground transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {isInferring && (
              <div className="p-10 flex flex-col items-center justify-center text-center space-y-4">
                <div className="relative">
                  <div className="animate-spin rounded-full h-14 w-14 border-4 border-emerald-200 border-t-emerald-600" />
                  <Sparkles className="h-5 w-5 text-emerald-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <h3 className="text-base font-semibold text-foreground">
                  Running Inference on {selectedCrop}...
                </h3>
                <p className="text-xs text-muted-foreground">
                  Evaluating neural activation layers across 6 crop classes.
                </p>
              </div>
            )}

            {error && (
              <div className="p-6 text-center space-y-3">
                <AlertCircle className="h-10 w-10 text-destructive mx-auto" />
                <h3 className="text-base font-semibold text-foreground">Inference Error</h3>
                <p className="text-sm text-destructive">{error}</p>
                <Button variant="outline" onClick={handleCloseModal}>
                  Close
                </Button>
              </div>
            )}

            {!isInferring && result && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 border-b border-border pb-4">
                  <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">
                      Sample Classification Result
                    </span>
                    <h2 className="text-2xl font-bold text-foreground">
                      {result.predicted_crop}
                    </h2>
                  </div>
                  <Badge className="ml-auto bg-emerald-600 text-white text-sm px-3 py-1 font-bold">
                    {result.confidence}% Match
                  </Badge>
                </div>

                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {result.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-muted/40 border border-border">
                      <span className="text-muted-foreground block">Growing Season</span>
                      <strong className="text-foreground">{result.season}</strong>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/40 border border-border">
                      <span className="text-muted-foreground block">Major Belts</span>
                      <strong className="text-foreground">{result.regions}</strong>
                    </div>
                  </div>
                </div>

                {/* Probabilities */}
                <div className="space-y-2.5 pt-2 border-t border-border">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                    Class Probabilities Breakdown
                  </h4>
                  {result.probabilities.map((item) => {
                    const isTop = item.crop === result.predicted_crop;
                    return (
                      <div key={item.crop} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className={isTop ? 'text-emerald-600 font-bold' : 'text-foreground'}>
                            {item.crop}
                          </span>
                          <span className={isTop ? 'text-emerald-600 font-bold' : 'text-muted-foreground'}>
                            {item.probability}%
                          </span>
                        </div>
                        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isTop ? 'bg-emerald-600' : 'bg-emerald-400/30'
                            }`}
                            style={{ width: `${Math.max(2, item.probability)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Evaporation State & Hydrological Water Balance */}
                {result.evapotranspiration && (
                  <div className="space-y-3 pt-3 border-t border-border">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                        <Droplets className="h-4 w-4 text-blue-600" />
                        Sample Evaporation & Water State
                      </h4>
                      {result.location && (
                        <span className="text-[11px] font-mono text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-emerald-600" />
                          {result.location.lat.toFixed(2)}°, {result.location.lng.toFixed(2)}°
                        </span>
                      )}
                    </div>

                    {/* Atmospheric Weather Factors Used */}
                    {result.evapotranspiration.weather_snapshot && (
                      <div className="p-3 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                          <span className="flex items-center gap-1 text-amber-700 dark:text-amber-400">
                            <CloudSun className="h-3.5 w-3.5" /> Atmospheric Factors (NASA POWER / Solar)
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {(result.evapotranspiration.weather_snapshot as any)?.condition || 'Agro-Climatology'}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-center">
                          <div className="p-1.5 rounded-lg bg-background/80 border border-border">
                            <span className="text-[10px] text-muted-foreground block flex items-center justify-center gap-0.5">
                              <Sun className="h-2.5 w-2.5 text-amber-500" /> Light
                            </span>
                            <span className="text-xs font-bold text-foreground">
                              {result.evapotranspiration.weather_snapshot.solar_radiation_mj}
                            </span>
                            <span className="text-[9px] text-muted-foreground block">MJ/m²</span>
                          </div>
                          <div className="p-1.5 rounded-lg bg-background/80 border border-border">
                            <span className="text-[10px] text-muted-foreground block flex items-center justify-center gap-0.5">
                              <Thermometer className="h-2.5 w-2.5 text-red-500" /> Temp
                            </span>
                            <span className="text-xs font-bold text-foreground">
                              {result.evapotranspiration.weather_snapshot.temperature_c}°C
                            </span>
                            <span className="text-[9px] text-muted-foreground block">Air</span>
                          </div>
                          <div className="p-1.5 rounded-lg bg-background/80 border border-border">
                            <span className="text-[10px] text-muted-foreground block flex items-center justify-center gap-0.5">
                              <Droplets className="h-2.5 w-2.5 text-blue-500" /> RH
                            </span>
                            <span className="text-xs font-bold text-foreground">
                              {result.evapotranspiration.weather_snapshot.humidity_pct}%
                            </span>
                            <span className="text-[9px] text-muted-foreground block">VPD</span>
                          </div>
                          <div className="p-1.5 rounded-lg bg-background/80 border border-border">
                            <span className="text-[10px] text-muted-foreground block flex items-center justify-center gap-0.5">
                              <Wind className="h-2.5 w-2.5 text-teal-500" /> Wind
                            </span>
                            <span className="text-xs font-bold text-foreground">
                              {result.evapotranspiration.weather_snapshot.wind_speed_ms}
                            </span>
                            <span className="text-[9px] text-muted-foreground block">m/s</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                        <p className="text-[11px] text-muted-foreground font-medium">Reference ET0</p>
                        <p className="text-lg font-bold text-blue-700 dark:text-blue-300">
                          {result.evapotranspiration.reference_et0_mm_day} <span className="text-xs font-normal">mm/d</span>
                        </p>
                        <p className="text-[10px] text-muted-foreground">Atmospheric Baseline</p>
                      </div>

                      <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                        <p className="text-[11px] text-muted-foreground font-medium">Crop ETc</p>
                        <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                          {result.evapotranspiration.crop_evapotranspiration_etc_mm_day} <span className="text-xs font-normal">mm/d</span>
                        </p>
                        <p className="text-[10px] text-muted-foreground">Kc × ET0 Actual Loss</p>
                      </div>

                      <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                        <p className="text-[11px] text-muted-foreground font-medium">Daily Water Need</p>
                        <p className="text-lg font-bold text-amber-700 dark:text-amber-300">
                          {result.evapotranspiration.water_requirement_liters_per_acre.toLocaleString()} <span className="text-xs font-normal">L/ac</span>
                        </p>
                        <p className="text-[10px] text-muted-foreground">{result.evapotranspiration.water_requirement_liters_per_hectare.toLocaleString()} L/ha</p>
                      </div>
                    </div>

                    {/* Multi-Horizon Irrigation Schedule */}
                    {result.evapotranspiration.irrigation_schedule_horizons && (
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 rounded-lg bg-muted/40 border border-border">
                          <span className="text-[10px] text-muted-foreground block">Day-Wise</span>
                          <span className="text-xs font-bold text-foreground">
                            {result.evapotranspiration.irrigation_schedule_horizons.daily.runtime_minutes} mins
                          </span>
                        </div>
                        <div className="p-2 rounded-lg bg-muted/40 border border-border">
                          <span className="text-[10px] text-muted-foreground block">Week-Wise (7d)</span>
                          <span className="text-xs font-bold text-foreground">
                            {result.evapotranspiration.irrigation_schedule_horizons.weekly.runtime_hours} hrs
                          </span>
                        </div>
                        <div className="p-2 rounded-lg bg-muted/40 border border-border">
                          <span className="text-[10px] text-muted-foreground block">Month-Wise (30d)</span>
                          <span className="text-xs font-bold text-foreground">
                            {result.evapotranspiration.irrigation_schedule_horizons.monthly.runtime_hours} hrs
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Farmer Irrigation Advisory Banner */}
                    {result.evapotranspiration.irrigation_advice && (
                      <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-500/10 via-blue-500/10 to-transparent border border-emerald-500/30 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                            🌾 Farmer Irrigation Guidance
                          </span>
                          <Badge className="bg-emerald-600 text-white font-mono text-[11px] px-2 py-0.5">
                            {result.evapotranspiration.irrigation_advice.recommended_duration_minutes} min pump runtime
                          </Badge>
                        </div>
                        <p className="text-xs text-foreground font-medium">
                          <strong>Optimal Timing:</strong> {result.evapotranspiration.irrigation_advice.timing}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          <strong>Field Tip:</strong> {result.evapotranspiration.irrigation_advice.efficiency_tip}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <Button onClick={handleCloseModal} className="bg-emerald-600 text-white hover:bg-emerald-700">
                    Done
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
export default SamplesPage;
