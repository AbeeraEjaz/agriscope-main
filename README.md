
<div align="center">

# 🛰️🌱 AgriScope
### Physics-Informed AI4EO & Soil-Crop Intelligence Platform for Precision Irrigation

**Lead Earth Observation, Soil Research & ML Modeling by [Abeera Ejaz](https://github.com/AbeeraEjaz)**  
*Collaborative BSCS Final Year Project — COMSATS University Islamabad, Vehari Campus*

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React_TypeScript-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Sentinel-2](https://img.shields.io/badge/Copernicus-Sentinel--2_EO-0B3D91?style=for-the-badge&logo=nasa&logoColor=white)](https://dataspace.copernicus.eu/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

</div>

---

## 🌍 Executive Summary & Research Motivation

**AgriScope** is an end-to-end **AI for Earth Observation (AI4EO)** and **GeoData Science** platform engineered to bridge the gap between satellite remote sensing, soil hydrology, and farm-level decision-making. By fusing **Copernicus Sentinel-2** multispectral imagery, soil physical & moisture profiles, agro-meteorological reanalysis (**NASA POWER** & **Open-Meteo**), and agronomic physics (**FAO-56 Penman-Monteith Evapotranspiration**) with uncertainty-aware machine learning, AgriScope delivers precision irrigation recommendations, crop classification, and crop health diagnostics.

> 🌾 **Primary Ground-Truth Field Research — 30 Live Agricultural Plots (Vehari, Punjab):**  
> Unlike purely theoretical remote sensing pipelines or synthetic datasets, AgriScope is backed by **primary field research conducted across 30 real agricultural plots (V01–V30)** in and around Vehari, Punjab, Pakistan. Baseline soil moisture, pH, temperature, and texture classes were physically measured and documented to serve as ground reference for calibrating and validating the platform.

---

## 🌾 AI Crop Classification Module (New)

AgriScope now includes a dedicated **AI Crop Classification** module powered by satellite imagery and deep learning:

- **6 Crop Classes:** Bajra, Jowar, Pulses, Rice, Sugarcane, Wheat
- **Satellite Dataset:** Multi-temporal Sentinel-2 image samples for Sugarcane & Wheat
- **ML Service:** Dedicated `crop_service.py` for inference
- **Training Pipeline:** `train_cnn.py` for CNN-based crop classification
- **NASA POWER Historical Data:** `ml/data/weather_et/nasa_power_historical.csv`
- **Frontend UI:** Crop AI pages (`crop-ai/`) with sample gallery and classification interface
- **Backend API:** `crop_ai.py` router for crop prediction endpoints

### 📂 Crop AI Dataset Structure

```text
ml/data/
├── samples/
│   ├── Bajra/          # 3 sample images
│   ├── Jowar/          # 3 sample images
│   ├── Pulses/         # 3 sample images
│   ├── Rice/           # 3 sample images
│   ├── Sugarcane/      # 3 sample images
│   └── Wheat/          # 3 sample images
├── weather_et/
│   └── nasa_power_historical.csv
└── cropdataset/        # Satellite imagery dataset (Sugarcane/Wheat)
```

---

## 🛰️ Real-World Ground-Truth Soil Dataset (30 Live Plots)

> ✅ **Primary Field Research — Not Synthetic**

### 🌱 Measured Field Variables (V01–V30)

- **Soil Texture Class:** Loam (13 plots), Silt Loam (8), Sandy Loam (7), Clay Loam (2)
- **Baseline Soil Moisture:** Mean **18.12%** (Range 12.60–24.50%)
- **Baseline Soil pH:** Mean **7.99** (Range 7.70–8.30)
- **Baseline Soil Temperature:** Mean **20.08°C** (Range 18.70–21.70°C)

### 📍 Study Area & Sampling (Vehari, Punjab)

- **30 Anonymised Plots:** `V01`–`V30` across COMSATS Vehari surroundings, Mailsi Road, Chak 1/WB–563/EB, Daniwal, Machhiwal, Luddan Road, Karampur Link & Sharqi Colony
- **Dominant Texture:** Loam accounts for **43.3%** of sampled fields
- **Moisture Extremes:** Highest **24.5%** at V16 (Daniwal, Canal Link); lowest **12.6%** at V26 (Chak 9/WB)

### 📋 Baseline Soil Conditions by Texture Class (n = 30)

| Soil Texture | Plots (Share) | Mean Moisture (%) | pH Mean (Range) | Temp °C Mean (Range) |
| :--- | :---: | :---: | :---: | :---: |
| **Loam** | 13 (43.3%) | 17.71 (16.20–19.50) | 8.00 (7.90–8.10) | 20.10 (19.60–20.60) |
| **Silt Loam** | 8 (26.7%) | 21.35 (19.20–24.50) | 7.81 (7.70–7.90) | 19.24 (18.70–19.60) |
| **Sandy Loam** | 7 (23.3%) | 13.64 (12.60–14.50) | 8.24 (8.20–8.30) | 21.33 (21.00–21.70) |
| **Clay Loam** | 2 (6.7%) | 23.50 (23.20–23.80) | 7.75 (7.70–7.80) | 18.90 (18.80–19.00) |

> 📄 **Full Field Report:** [`AgriScope_Vehari_Soil_Baseline_Research_Report_Final.pdf`](./AgriScope_Vehari_Soil_Baseline_Research_Report_Final.pdf)

---

## 👩‍🔬 Lead Research & Technical Contributions

AgriScope was developed as a collaborative **BS Computer Science Final Year Project (Team of 2)**.

- **Abeera Ejaz — Lead Researcher: Earth Observation, Soil Hydrology & AI4EO Modeling**
  - **Primary Field & Soil Research:** Conducted physical baseline soil assessment across **30 agricultural plots in Vehari** (texture, moisture, pH, temperature) and authored the official baseline research report (Dec 2026).
  - **Satellite Remote Sensing Pipeline:** Designed the Copernicus Sentinel-2 & STAC/GEE spectral ingestion workflow to extract multi-temporal vegetation and moisture indices (`NDVI`, `NDWI`, `EVI`).
  - **Physics-Informed ML & Validation:** Formulated the FAO-56 Penman-Monteith evapotranspiration (ET0 / ETc) and soil-water depletion features, trained the machine learning models (`agriscope_ml`), and validated predictions with **Conformal Uncertainty Quantification** and **SHAP Explainability**.
  - **AI Crop Classification:** Developed CNN-based crop classification for 6 crop classes with satellite imagery and NASA POWER integration.

- **Co-Developer — Full-Stack Systems & DevOps Engineering**
  - Engineered the asynchronous FastAPI microservices, Celery task queues, React/TypeScript frontend dashboard, and Docker/Prometheus observability stack.

---

## ✨ Core Scientific & GeoData Science Architecture

| Layer | Components |
| :--- | :--- |
| **Multi-Source EO & Soil Fusion** | Sentinel-2, STAC, GEE, NASA POWER, Open-Meteo, 30 Vehari plots |
| **Physics-Informed ML Engine** | FAO-56 Penman-Monteith, Conformal Prediction, SHAP XAI, Drift Detection |
| **AI Crop Classification** | CNN training (`train_cnn.py`), inference (`crop_service.py`), 6 crop classes |
| **Full-Stack Platform** | React + TypeScript UI, FastAPI v1, PostgreSQL, MinIO, Celery, Prometheus + Grafana |

---

## 📊 Experimental Dataset & Technical Specifications

| Dimension | Technical Specification |
| :--- | :--- |
| **Ground Study Area** | **30 live agricultural plots (V01–V30)** in Vehari, Punjab |
| **Earth Observation** | Copernicus Sentinel-2 L2A (10m–20m; NDVI, NDWI, EVI) |
| **Meteorological Reanalysis** | NASA POWER & Open-Meteo daily/hourly variables |
| **Agronomic Physics** | FAO-56 Penman-Monteith ET0, Crop Coefficients (Kc), Soil Water Depletion |
| **Crop Classification** | 6 crop classes (Bajra, Jowar, Pulses, Rice, Sugarcane, Wheat) via CNN |
| **ML Artifacts & Governance** | Versioned registry (v1.0) with Parquet datasets, SHA-256 checksums & Model Cards |

---

## 📂 Repository Structure

```text
agriscope/
├── ml/
│   ├── agriscope_ml/        # Physics, data, train, explain modules
│   ├── service/
│   │   └── crop_service.py  # Crop AI inference
│   ├── train_cnn.py         # CNN crop classification training
│   └── data/
│       ├── samples/         # 6 crop sample images
│       ├── weather_et/      # NASA POWER historical CSV
│       └── cropdataset/     # Satellite imagery dataset
├── backend/
│   └── app/
│       ├── core/soil.py
│       ├── providers/
│       ├── services/
│       └── routers/v1/crop_ai.py
├── frontend/
│   ├── src/api/cropAi.ts
│   ├── src/pages/crop-ai/
│   └── public/assets/
│       ├── crop_samples/
│       └── model_analytics/
├── artifacts/
├── infra/
├── docs/
├── run.bat
└── AgriScope_Vehari_Soil_Baseline_Research_Report_Final.pdf
```

---

## 🚀 Quickstart (Local Deployment)

```bash
# 1. Clone the repository
git clone https://github.com/AbeeraEjaz/agriscope-main.git
cd agriscope-main

# 2. Configure environment variables
cp .env.example .env

# 3. Launch Backend, ML Worker, Frontend, PostgreSQL, Redis & Grafana
docker-compose up --build -d
```

- **Frontend Geo-Dashboard:** http://localhost:5173
- **Interactive API Docs (Swagger):** http://localhost:8000/docs
- **Grafana Telemetry:** http://localhost:3000

---

<div align="center">

## 👩‍💻 Author & Contact

**Abeera Ejaz**  
*Bachelor of Science in Computer Science — COMSATS University Islamabad, Vehari Campus*  
📧 **Email:** [abeeraavan@gmail.com](mailto:abeeraavan@gmail.com)

**Research Focus:** AI for Earth Observation (AI4EO), Soil & Agricultural Remote Sensing, GeoData Science, and Sustainable Water Management

</div>
```
