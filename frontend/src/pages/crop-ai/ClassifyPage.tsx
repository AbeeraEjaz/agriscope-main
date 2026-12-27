import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  X,
  Sparkles,
  CheckCircle2,
  Calendar,
  MapPin,
  Thermometer,
  Droplets,
  AlertCircle,
  FileImage,
} from 'lucide-react';
import { cropAiApi, CropClassificationResult } from '../../api/cropAi';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

export const ClassifyPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CropClassificationResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setPreviewUrl(URL.createObjectURL(selected));
      setResult(null);
      setError(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0];
      setFile(selected);
      setPreviewUrl(URL.createObjectURL(selected));
      setResult(null);
      setError(null);
    }
  };

  const handleRemove = () => {
    setFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleIdentify = async () => {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await cropAiApi.classifyImage(file);
      setResult(res);
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to analyze crop image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          Crop Image Classification
        </h1>
        <p className="text-sm text-muted-foreground">
          Upload crop field photographs or high-resolution aerial imagery to classify across 6 major agricultural crop categories using our deep Convolutional Neural Network.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload Column */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="p-6">
            <h2 className="text-base font-semibold mb-3 text-foreground flex items-center gap-2">
              <UploadCloud className="h-4 w-4 text-emerald-600" />
              Upload Crop Image
            </h2>

            {!previewUrl ? (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border hover:border-emerald-500 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors bg-muted/30 hover:bg-muted/50"
              >
                <div className="p-4 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mb-3">
                  <FileImage className="h-8 w-8" />
                </div>
                <p className="text-sm font-medium text-foreground mb-1 text-center">
                  Drag and drop crop photograph, or <span className="text-emerald-600 dark:text-emerald-400 underline">browse</span>
                </p>
                <p className="text-xs text-muted-foreground text-center">
                  Supports JPEG, PNG, WebP up to 15MB
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative rounded-xl overflow-hidden border border-border bg-black/5 aspect-video flex items-center justify-center">
                  <img
                    src={previewUrl}
                    alt="Crop preview"
                    className="max-h-full max-w-full object-contain"
                  />
                  <button
                    onClick={handleRemove}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white transition-colors"
                    title="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    onClick={handleIdentify}
                    disabled={isLoading}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                  >
                    {isLoading ? (
                      <span className="flex items-center gap-2">
                        <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        Analyzing Image...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        Identify Crop
                      </span>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleRemove}
                    disabled={isLoading}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </Card>

          {/* Quick Guidance Box */}
          <Card className="p-4 bg-muted/40 text-xs text-muted-foreground space-y-2">
            <p className="font-semibold text-foreground">Supported 6 Crop Categories:</p>
            <div className="flex flex-wrap gap-1.5">
              {['Rice', 'Wheat', 'Pulses', 'Bajra', 'Jowar', 'Sugarcane'].map((c) => (
                <span
                  key={c}
                  className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 font-medium"
                >
                  {c}
                </span>
              ))}
            </div>
            <p className="pt-1">
              Tip: For best results, capture close-to-canopy or aerial orthomosaic patches showcasing distinct crop texture and leaf patterns.
            </p>
          </Card>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-7 space-y-4">
          {isLoading && (
            <Card className="p-12 flex flex-col items-center justify-center text-center space-y-4 min-h-[350px]">
              <div className="relative">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 dark:border-emerald-950 border-t-emerald-600 dark:border-t-emerald-400" />
                <Sparkles className="h-6 w-6 text-emerald-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-foreground">Analyzing Image...</h3>
                <p className="text-sm text-muted-foreground">
                  Our deep learning CNN model is extracting multi-spectral textures and evaluating class probabilities.
                </p>
              </div>
            </Card>
          )}

          {!isLoading && !result && (
            <Card className="p-12 flex flex-col items-center justify-center text-center space-y-3 min-h-[350px] border-dashed">
              <div className="p-4 rounded-full bg-muted text-muted-foreground">
                <Sparkles className="h-8 w-8" />
              </div>
              <h3 className="text-base font-semibold text-foreground">No Crop Evaluated Yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Upload a crop image and click <strong>Identify Crop</strong>, or explore the pre-loaded cards in the <strong>Samples</strong> gallery.
              </p>
            </Card>
          )}

          {!isLoading && result && (
            <Card className="p-6 space-y-6 border-emerald-500/30">
              {/* Primary Prediction Banner */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                <div className="space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Predicted Classification
                  </span>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                    <h2 className="text-2xl font-extrabold text-foreground tracking-tight">
                      {result.predicted_crop}
                    </h2>
                  </div>
                </div>

                <div className="text-right">
                  <Badge className="bg-emerald-600 text-white hover:bg-emerald-700 text-sm px-3 py-1 font-bold">
                    {result.confidence}% Confidence
                  </Badge>
                  <p className="text-[11px] text-muted-foreground mt-1">High Model Certainty</p>
                </div>
              </div>

              {/* Agronomic Profile */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                  Agronomic Profile & Growing Conditions
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {result.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-lg bg-muted/40 border border-border flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-emerald-600 shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Growing Season</p>
                      <p className="text-sm font-medium text-foreground">{result.season}</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-muted/40 border border-border flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-emerald-600 shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Major Cultivation Belts</p>
                      <p className="text-sm font-medium text-foreground">{result.regions}</p>
                    </div>
                  </div>

                  {result.ideal_temp && (
                    <div className="p-3 rounded-lg bg-muted/40 border border-border flex items-center gap-3">
                      <Thermometer className="h-4 w-4 text-amber-600 shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Ideal Temperature</p>
                        <p className="text-sm font-medium text-foreground">{result.ideal_temp}</p>
                      </div>
                    </div>
                  )}

                  {result.kc_factor && (
                    <div className="p-3 rounded-lg bg-muted/40 border border-border flex items-center gap-3">
                      <Droplets className="h-4 w-4 text-blue-600 shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Crop Coefficient (Kc)</p>
                        <p className="text-sm font-medium text-foreground">{result.kc_factor} (FAO-56)</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 6 Class Probabilities Breakdown */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                    Class Probabilities Breakdown
                  </h3>
                  <span className="text-xs text-muted-foreground">Softmax Posterior</span>
                </div>

                <div className="space-y-2.5">
                  {result.probabilities.map((item) => {
                    const isTop = item.crop === result.predicted_crop;
                    return (
                      <div key={item.crop} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className={isTop ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-foreground'}>
                            {item.crop}
                          </span>
                          <span className={isTop ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-muted-foreground'}>
                            {item.probability}%
                          </span>
                        </div>
                        <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${
                              isTop ? 'bg-emerald-600' : 'bg-emerald-400/40 dark:bg-emerald-500/30'
                            }`}
                            style={{ width: `${Math.max(2, item.probability)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
export default ClassifyPage;
