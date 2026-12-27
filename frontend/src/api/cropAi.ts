import { apiClient } from './client';

export interface CropProbability {
  crop: string;
  probability: number;
}

export interface IrrigationHorizon {
  days: number;
  runtime_minutes: number;
  runtime_hours: number;
  liters_per_hectare: number;
  liters_per_acre: number;
}

export interface EvapotranspirationData {
  reference_et0_mm_day: number;
  crop_coefficient_kc: number;
  crop_evapotranspiration_etc_mm_day: number;
  water_requirement_liters_per_hectare: number;
  water_requirement_liters_per_acre: number;
  irrigation_advice: {
    recommended_duration_minutes: number;
    timing: string;
    efficiency_tip: string;
  };
  irrigation_schedule_horizons?: {
    daily: IrrigationHorizon;
    weekly: IrrigationHorizon;
    monthly: IrrigationHorizon;
    seasonal: IrrigationHorizon;
  };
  weather_snapshot: {
    temperature_c: number;
    humidity_pct: number;
    wind_speed_ms: number;
    solar_radiation_mj: number;
    condition?: string;
    is_live_feed?: boolean;
  };
}

export interface CropClassificationResult {
  predicted_crop: string;
  confidence: number;
  description: string;
  season: string;
  regions: string;
  kc_factor?: number;
  ideal_temp?: string;
  water_depth?: string;
  probabilities: CropProbability[];
  all_probabilities: Record<string, number>;
  sample_file?: string;
  sample_url?: string;
  location?: { lat: number; lng: number };
  satellite_layer?: string;
  date?: string;
  area_mode?: string;
  patch_dimensions?: {
    width_m: number;
    height_m: number;
    area_ha: number;
    area_acres: number;
    total_patch_liters_day: number;
  };
  evapotranspiration?: EvapotranspirationData;
}

export interface CropSampleCard {
  crop: string;
  filename: string;
  url: string;
  description: string;
  season: string;
  regions: string;
  kc: number;
}

export interface CropAiMetrics {
  classes: string[];
  dataset_name: string;
  total_images: number;
  class_distribution: Record<string, number>;
  train_samples?: number;
  val_samples?: number;
  test_samples?: number;
  train_accuracy: number;
  val_accuracy: number;
  test_accuracy: number;
  train_loss: number;
  val_loss: number;
  weighted_f1: number;
  confusion_matrix?: number[][];
  architecture: string;
}

export const cropAiApi = {
  getSamples: async (): Promise<{ samples: CropSampleCard[] }> => {
    const res = await apiClient.get('/crop-ai/samples');
    return res.data;
  },

  classifyImage: async (file: File): Promise<CropClassificationResult> => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await apiClient.post('/crop-ai/classify', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  predictSample: async (crop: string): Promise<CropClassificationResult> => {
    const res = await apiClient.post(`/crop-ai/predict-sample/${crop}`);
    return res.data;
  },

  classifySatelliteArea: async (payload: {
    lat: number;
    lng: number;
    layer: string;
    date: string;
    area_mode: string;
    patch_width_m?: number;
    patch_height_m?: number;
  }): Promise<CropClassificationResult> => {
    const res = await apiClient.post('/crop-ai/satellite-classify', payload);
    return res.data;
  },

  getMetrics: async (): Promise<CropAiMetrics> => {
    const res = await apiClient.get('/crop-ai/metrics');
    return res.data;
  },

  getSystemOverview: async (): Promise<SystemOverviewResponse> => {
    const res = await apiClient.get('/crop-ai/system-overview');
    return res.data;
  },
};

export interface SystemOverviewResponse {
  crops: Array<{
    name: string;
    kc: number;
    season: string;
    ideal_temp: string;
    water_depth: string;
    regions: string;
    description: string;
  }>;
  cnn_metrics: CropAiMetrics;
  evaporation_metrics: {
    model_name: string;
    r2_score: number;
    rmse_mm_day: number;
    mae_mm_day: number;
    training_records: number;
    stations: number;
    duration: string;
  };
  data_sources: Array<{
    model: string;
    data_type: string;
    source: string;
    granularity: string;
    duration: string;
  }>;
}
