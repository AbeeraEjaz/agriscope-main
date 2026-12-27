import React, { useEffect, useState } from 'react';
import {
  Brain,
  Database,
  Droplets,
  Calculator,
  Clock,
  CheckCircle2,
  Sprout,
  ArrowRight,
  Layers,
  Award,
  Sun,
  Info,
} from 'lucide-react';
import { cropAiApi, SystemOverviewResponse } from '../../api/cropAi';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const FALLBACK_OVERVIEW: SystemOverviewResponse = {
  crops: [
    {
      name: 'Sugarcane',
      kc: 1.25,
      season: 'Annual / Perennial',
      ideal_temp: '25°C - 38°C',
      water_depth: '1500 - 2500 mm seasonal',
      regions: 'Florida Everglades, Louisiana Bayou, Upper Doab',
      description: 'Tall perennial grass requiring high solar radiation and water.',
    },
    {
      name: 'Rice',
      kc: 1.18,
      season: 'Kharif / Wet Season',
      ideal_temp: '24°C - 35°C',
      water_depth: '5 - 10 cm standing water',
      regions: 'Sacramento Valley CA, Arkansas Grand Prairie, Punjab Paddies',
      description: 'Staple cereal crop cultivated in flooded paddy fields.',
    },
    {
      name: 'Wheat',
      kc: 1.12,
      season: 'Rabi / Winter-Spring',
      ideal_temp: '15°C - 25°C',
      water_depth: '400 - 500 mm seasonal',
      regions: 'Kansas Wheat Belt, Nebraska, North Dakota, Indus Basin',
      description: 'Temperate cereal grain grown in extensive mechanized belts.',
    },
    {
      name: 'Pulses',
      kc: 1.05,
      season: 'Rabi & Kharif',
      ideal_temp: '18°C - 28°C',
      water_depth: '250 - 350 mm seasonal',
      regions: 'Champaign County IL, Iowa Legume Belt, Madhya Pradesh',
      description: 'Nitrogen-fixing leguminous crops rich in protein.',
    },
    {
      name: 'Jowar',
      kc: 0.92,
      season: 'Kharif & Rabi',
      ideal_temp: '26°C - 35°C',
      water_depth: '300 - 450 mm seasonal',
      regions: 'Dodge City KS Sorghum, Texas South Plains, Maharashtra',
      description: 'Versatile cereal crop with strong heat and drought resilience.',
    },
    {
      name: 'Bajra',
      kc: 0.85,
      season: 'Kharif / Dryland',
      ideal_temp: '28°C - 38°C',
      water_depth: '200 - 300 mm seasonal',
      regions: 'High Plains Millet, Texas, Rajasthan/Thar Basin',
      description: 'Hardy, drought-tolerant pearl millet suited to arid regions.',
    },
  ],
  cnn_metrics: {
    classes: ['Rice', 'Wheat', 'Pulses', 'Bajra', 'Jowar', 'Sugarcane'],
    dataset_name: 'Esri World Imagery / USGS NAIP Genuine Satellite Tiles (240x240 RGB)',
    total_images: 1144,
    class_distribution: { Rice: 296, Wheat: 248, Pulses: 150, Bajra: 150, Jowar: 150, Sugarcane: 150 },
    train_samples: 800,
    val_samples: 169,
    test_samples: 175,
    train_accuracy: 0.9038,
    val_accuracy: 0.9527,
    test_accuracy: 0.9086,
    train_loss: 0.619,
    val_loss: 0.5035,
    weighted_f1: 0.9078,
    architecture: '9-Layer Custom CNN',
  },
  evaporation_metrics: {
    model_name: 'Unified Stacking Ensemble (LightGBM + XGBoost + Random Forest)',
    r2_score: 0.9993,
    rmse_mm_day: 0.0367,
    mae_mm_day: 0.021,
    training_records: 27390,
    stations: 15,
    duration: '2018-2022 (5 Years Daily)',
  },
  data_sources: [
    {
      model: 'Model 1: Crop Classification CNN',
      data_type: '240x240 RGB Satellite Orthophotos',
      source: 'USDA NAIP / Esri World Imagery',
      granularity: 'Static Spatial Snapshot',
      duration: '1,144 Genuine Tiles (800 Train / 169 Val / 175 Test)',
    },
    {
      model: 'Model 2: Evaporation Stacking Ensemble (Training)',
      data_type: 'Temperature, Humidity, Wind, Solar Radiation (Rs)',
      source: 'NASA POWER Agroclimatology',
      granularity: 'Daily Records',
      duration: '5 Years (2018-2022) — 27,390 Records across 15 Stations',
    },
    {
      model: 'Live Satellite Patch Inference',
      data_type: 'Live Air Temp, RH%, Wind, Daily Shortwave Solar Radiation',
      source: 'Open-Meteo Real-Time Weather API',
      granularity: 'Real-Time (Live on Patch Click)',
      duration: 'Current + Daily Forecast',
    },
    {
      model: 'Remote Sensing Time-Series',
      data_type: 'Multispectral NDVI, EVI, NDWI + Cloud Mask',
      source: 'Sentinel-2 L2A / MODIS',
      granularity: 'Multi-Temporal Historical Window',
      duration: 'Selectable 14, 30, 60, or 90 Days',
    },
  ],
};

export const SystemIntelligencePage: React.FC = () => {
  const [overview, setOverview] = useState<SystemOverviewResponse>(FALLBACK_OVERVIEW);

  // Interactive Irrigation Horizon Simulator state
  const [simCrop, setSimCrop] = useState<string>('Rice');
  const [simEt0, setSimEt0] = useState<number>(5.5);
  const [simAcres, setSimAcres] = useState<number>(1.0);

  useEffect(() => {
    cropAiApi
      .getSystemOverview()
      .then((data) => {
        if (data && data.crops?.length) {
          setOverview(data);
        }
      })
      .catch(() => {
        // Keep fallback overview if offline
      });
  }, []);

  const selectedCropObj =
    overview.crops.find((c) => c.name === simCrop) || overview.crops[0];
  const kc = selectedCropObj.kc;
  const etcMmDay = Number((simEt0 * kc).toFixed(2));
  const dailyLitersPerAcre = Math.round(etcMmDay * 10000 * 0.404686 * simAcres);
  const dailyPumpMins = Math.round((etcMmDay / 7.5) * 60);

  const horizons = [
    { label: 'Day-Wise (1 Day)', days: 1, color: 'border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20' },
    { label: 'Week-Wise (7 Days)', days: 7, color: 'border-blue-500/40 bg-blue-50/40 dark:bg-blue-950/20' },
    { label: 'Month-Wise (30 Days)', days: 30, color: 'border-amber-500/40 bg-amber-50/40 dark:bg-amber-950/20' },
    { label: 'Season-Wise (120 Days)', days: 120, color: 'border-purple-500/40 bg-purple-50/40 dark:bg-purple-950/20' },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col gap-2 border-b border-border pb-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
            <Brain className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
            AI & Hydrology Transparency Hub
          </h1>
          <Badge className="bg-emerald-600 text-white text-xs px-3 py-1">
            Dual-Model Architecture • FAO-56 Standard
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground max-w-3xl">
          Complete reference explaining where Machine Learning is used, dataset sources & durations, model accuracies, FAO-56 Crop Coefficients (Kc), ET₀ vs ETc physics, exact formulas, and day/week/month irrigation durations.
        </p>
      </div>

      {/* Section 1: Project Accuracy Scorecard */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <Award className="h-5 w-5 text-emerald-600" />
          1. Project Model Accuracy & Verification Scorecard
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-5 border-emerald-500/30 bg-emerald-50/30 dark:bg-emerald-950/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Model 1 • Crop Classification Vision
              </span>
              <Badge variant="outline" className="text-[11px]">9-Layer Custom CNN</Badge>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded-lg bg-background border border-border">
                <span className="text-[11px] text-muted-foreground block">Test Accuracy</span>
                <span className="text-2xl font-black text-emerald-600">
                  {(overview.cnn_metrics.test_accuracy * 100).toFixed(2)}%
                </span>
              </div>
              <div className="p-3 rounded-lg bg-background border border-border">
                <span className="text-[11px] text-muted-foreground block">Val Accuracy</span>
                <span className="text-2xl font-black text-foreground">
                  {(overview.cnn_metrics.val_accuracy * 100).toFixed(2)}%
                </span>
              </div>
              <div className="p-3 rounded-lg bg-background border border-border">
                <span className="text-[11px] text-muted-foreground block">Weighted F1</span>
                <span className="text-2xl font-black text-foreground">
                  {(overview.cnn_metrics.weighted_f1 * 100).toFixed(2)}%
                </span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Trained for 75 epochs on <strong>{overview.cnn_metrics.total_images.toLocaleString()} genuine satellite orthophotos</strong> ({overview.cnn_metrics.train_samples} train / {overview.cnn_metrics.val_samples} val / {overview.cnn_metrics.test_samples} held-out test).
            </p>
          </Card>

          <Card className="p-5 border-blue-500/30 bg-blue-50/30 dark:bg-blue-950/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Model 2 • Evaporation Hydrological Model
              </span>
              <Badge variant="outline" className="text-[11px]">Stacking Ensemble</Badge>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded-lg bg-background border border-border">
                <span className="text-[11px] text-muted-foreground block">R² Score</span>
                <span className="text-2xl font-black text-blue-600">
                  {overview.evaporation_metrics.r2_score}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-background border border-border">
                <span className="text-[11px] text-muted-foreground block">RMSE</span>
                <span className="text-2xl font-black text-foreground">
                  {overview.evaporation_metrics.rmse_mm_day}
                </span>
                <span className="text-[10px] text-muted-foreground">mm/day</span>
              </div>
              <div className="p-3 rounded-lg bg-background border border-border">
                <span className="text-[11px] text-muted-foreground block">MAE</span>
                <span className="text-2xl font-black text-foreground">
                  {overview.evaporation_metrics.mae_mm_day}
                </span>
                <span className="text-[10px] text-muted-foreground">mm/day</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Single unified Stacking Regressor (LightGBM + XGBoost + Random Forest) trained on <strong>{overview.evaporation_metrics.training_records.toLocaleString()} daily records</strong> across {overview.evaporation_metrics.stations} global stations ({overview.evaporation_metrics.duration}).
            </p>
          </Card>
        </div>
      </div>

      {/* Section 2: Where ML is Used vs Physics */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <Layers className="h-5 w-5 text-emerald-600" />
          2. Where Machine Learning Is Used vs. Physics Formulas
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Card className="p-4 space-y-2 border-l-4 border-l-emerald-500">
            <Badge className="bg-emerald-600 text-white text-[10px]">ML Model #1 (CNN)</Badge>
            <h3 className="text-sm font-bold text-foreground">1. Crop Recognition</h3>
            <p className="text-xs text-muted-foreground">
              Takes a 240×240 satellite or uploaded crop photo and classifies it into 1 of 6 crop species using Deep Learning.
            </p>
          </Card>

          <Card className="p-4 space-y-2 border-l-4 border-l-amber-500">
            <Badge variant="outline" className="text-[10px] border-amber-500 text-amber-700 dark:text-amber-400">
              FAO-56 Standard
            </Badge>
            <h3 className="text-sm font-bold text-foreground">2. Kc Coefficient Lookup</h3>
            <p className="text-xs text-muted-foreground">
              Maps the predicted crop to its official FAO-56 Crop Coefficient (Kc) — the standard multiplier for evaporation.
            </p>
          </Card>

          <Card className="p-4 space-y-2 border-l-4 border-l-blue-500">
            <Badge className="bg-blue-600 text-white text-[10px]">ML Model #2 (Ensemble)</Badge>
            <h3 className="text-sm font-bold text-foreground">3. Reference ET₀</h3>
            <p className="text-xs text-muted-foreground">
              Uses live weather + solar radiation (from Open-Meteo or manual inputs) to predict baseline atmospheric ET₀ (mm/day).
            </p>
          </Card>

          <Card className="p-4 space-y-2 border-l-4 border-l-purple-500">
            <Badge variant="outline" className="text-[10px] border-purple-500 text-purple-700 dark:text-purple-400">
              Hydrology Equation
            </Badge>
            <h3 className="text-sm font-bold text-foreground">4. ETc & Irrigation Time</h3>
            <p className="text-xs text-muted-foreground">
              Multiplies Kc × ET₀ to get crop water loss (ETc), converts it to Liters/Acre, and calculates pump runtime minutes.
            </p>
          </Card>
        </div>
      </div>

      {/* Section 3: Data Sources & Time Durations */}
      <Card className="p-5 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Database className="h-5 w-5 text-emerald-600" />
            3. Dataset Types, Sources & Time Durations
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Shows exactly which data feeds each model, whether it is daily, multi-year historical, or real-time live.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-muted-foreground">
                <th className="p-3 font-semibold">Model / Module</th>
                <th className="p-3 font-semibold">Data Type</th>
                <th className="p-3 font-semibold">Source</th>
                <th className="p-3 font-semibold">Granularity</th>
                <th className="p-3 font-semibold">Duration / Volume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {overview.data_sources.map((row) => (
                <tr key={row.model} className="hover:bg-muted/30">
                  <td className="p-3 font-bold text-foreground">{row.model}</td>
                  <td className="p-3 text-muted-foreground">{row.data_type}</td>
                  <td className="p-3 font-medium text-emerald-700 dark:text-emerald-400">{row.source}</td>
                  <td className="p-3">
                    <Badge variant="secondary" className="text-[10px]">{row.granularity}</Badge>
                  </td>
                  <td className="p-3 font-medium text-foreground">{row.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Section 4: FAO-56 Crop Coefficients (Kc) Table */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Sprout className="h-5 w-5 text-emerald-600" />
              4. FAO-56 Crop Field Coefficients (Kc) — All 6 Crops
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              <strong>Kc (Crop Coefficient)</strong> is the international standard used to check evaporation for each crop: <code>ETc = Kc × ET₀</code>.
            </p>
          </div>
          <Badge variant="outline" className="text-xs">FAO-56 Standard</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-muted-foreground">
                <th className="p-3 font-semibold">Crop</th>
                <th className="p-3 font-semibold">Field Coefficient (Kc)</th>
                <th className="p-3 font-semibold">Growing Season</th>
                <th className="p-3 font-semibold">Ideal Temperature</th>
                <th className="p-3 font-semibold">Seasonal Water Depth</th>
                <th className="p-3 font-semibold">Primary Belts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {overview.crops.map((crop) => (
                <tr key={crop.name} className="hover:bg-muted/30">
                  <td className="p-3 font-bold text-foreground">{crop.name}</td>
                  <td className="p-3">
                    <Badge className="bg-blue-600 text-white font-mono text-xs px-2.5">
                      Kc = {crop.kc.toFixed(2)}
                    </Badge>
                  </td>
                  <td className="p-3 text-muted-foreground">{crop.season}</td>
                  <td className="p-3 text-foreground font-medium">{crop.ideal_temp}</td>
                  <td className="p-3 text-emerald-700 dark:text-emerald-400 font-medium">{crop.water_depth}</td>
                  <td className="p-3 text-muted-foreground">{crop.regions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Section 5: ET0 (E-naught) vs ETc (ET) & Exact Formulas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5 space-y-4">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Info className="h-5 w-5 text-blue-600" />
            5. What Are ET₀ ("E-naught") and ETc ("ET")?
          </h2>

          <div className="p-3.5 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 space-y-1">
            <span className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase">
              ET₀ — Reference Evapotranspiration ("E-naught")
            </span>
            <p className="text-xs text-foreground leading-relaxed">
              Measures <strong>atmospheric thirst</strong> (how many mm/day of water the sun, temperature, wind, and dry air evaporate from a standard reference grass field). It depends <strong>only on weather & solar light</strong>.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 space-y-1">
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase">
              ETc — Actual Crop Evapotranspiration ("ET")
            </span>
            <p className="text-xs text-foreground leading-relaxed">
              Measures <strong>your specific crop's actual water loss</strong> in mm/day. Computed by multiplying the weather-driven <strong>ET₀</strong> by the crop's FAO-56 coefficient <strong>Kc</strong>:
            </p>
            <div className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300 pt-1">
              ETc = Kc × ET₀
            </div>
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Calculator className="h-5 w-5 text-emerald-600" />
            6. Mathematical Formulas Used in Both Models
          </h2>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-lg bg-muted/40 border border-border">
              <strong className="text-foreground block">A. Crop Classification (9-Layer CNN Softmax)</strong>
              <code className="text-[11px] text-emerald-700 dark:text-emerald-400 block mt-1">
                P(y = c | x) = exp(z_c) / Σ exp(z_j)  [j = 1..6 classes]
              </code>
              <span className="text-[11px] text-muted-foreground">
                Trained with AdamW, Cosine Annealing LR, and Cross-Entropy Label Smoothing.
              </span>
            </div>

            <div className="p-3 rounded-lg bg-muted/40 border border-border">
              <strong className="text-foreground block">B. FAO-56 Penman-Monteith Reference ET₀ (mm/day)</strong>
              <code className="text-[11px] text-blue-700 dark:text-blue-400 block mt-1">
                ET₀ = [0.408 Δ(R_n - G) + γ (900/(T+273)) u₂ (e_s - e_a)] / [Δ + γ(1 + 0.34 u₂)]
              </code>
              <span className="text-[11px] text-muted-foreground">
                Driven by Solar Radiation (R_s), Temperature (T), Humidity (VPD), and Wind Speed (u₂).
              </span>
            </div>

            <div className="p-3 rounded-lg bg-muted/40 border border-border">
              <strong className="text-foreground block">C. Water Volume & Irrigation Pump Runtime</strong>
              <code className="text-[11px] text-foreground block mt-1">
                Liters/Hectare/Day = ETc × 10,000  |  Liters/Acre/Day = Liters/Ha × 0.404686
              </code>
              <code className="text-[11px] text-emerald-700 dark:text-emerald-400 block mt-0.5">
                Pump Runtime (mins/day) = (ETc / 7.5 mm/hr) × 60
              </code>
            </div>
          </div>
        </Card>
      </div>

      {/* Section 7: Interactive Day / Week / Month / Season Irrigation Calculator */}
      <Card className="p-6 space-y-5 border-emerald-500/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
          <div>
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Clock className="h-5 w-5 text-emerald-600" />
              7. Irrigation Schedule Breakdown (Day / Week / Month / Season)
            </h2>
            <p className="text-xs text-muted-foreground">
              Interactive planner: pick a crop, reference ET₀, and field size to see exact water volume and pump runtime across all time horizons.
            </p>
          </div>
          <Badge className="bg-blue-600 text-white font-mono text-xs">
            ETc = {etcMmDay} mm/day (Kc {kc})
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-foreground block mb-1">Select Crop (Kc Standard)</label>
            <select
              value={simCrop}
              onChange={(e) => setSimCrop(e.target.value)}
              className="w-full text-sm bg-background border border-border rounded-lg px-3 py-2 text-foreground"
            >
              {overview.crops.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} (Kc = {c.kc.toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground flex items-center justify-between mb-1">
              <span>Reference ET₀ (Weather)</span>
              <span className="font-mono text-blue-600">{simEt0.toFixed(1)} mm/day</span>
            </label>
            <input
              type="range"
              min={2.0}
              max={8.5}
              step={0.1}
              value={simEt0}
              onChange={(e) => setSimEt0(Number(e.target.value))}
              className="w-full accent-blue-600 mt-2"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground flex items-center justify-between mb-1">
              <span>Field Size (Acres)</span>
              <span className="font-mono text-emerald-600">{simAcres.toFixed(1)} ac</span>
            </label>
            <input
              type="range"
              min={0.5}
              max={50}
              step={0.5}
              value={simAcres}
              onChange={(e) => setSimAcres(Number(e.target.value))}
              className="w-full accent-emerald-600 mt-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {horizons.map((h) => {
            const totalLiters = dailyLitersPerAcre * h.days;
            const totalMins = dailyPumpMins * h.days;
            const totalHours = (totalMins / 60).toFixed(1);
            return (
              <div key={h.label} className={`p-4 rounded-xl border ${h.color} space-y-2`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">{h.label}</span>
                  <Droplets className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <span className="text-xl font-black text-foreground block">
                    {totalLiters.toLocaleString()} L
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    Water for {simAcres} ac of {simCrop}
                  </span>
                </div>
                <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Pump Time:</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    {totalMins >= 120 ? `${totalHours} hrs` : `${totalMins} mins`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-muted-foreground bg-muted/40 p-3 rounded-lg border border-border">
          <Sun className="h-4 w-4 text-amber-500 shrink-0" />
          <span>
            Based on standard sprinkler/drip discharge rate of <strong>7.5 mm/hr</strong>.
            <CheckCircle2 className="h-3.5 w-3.5 inline mx-1 text-emerald-600" />
            All calculations automatically adapt to live weather on the <a href="/live-satellite" className="text-emerald-600 font-semibold hover:underline">Live Satellite Map <ArrowRight className="h-3 w-3 inline" /></a>.
          </span>
        </div>
      </Card>
    </div>
  );
};

export default SystemIntelligencePage;
