<div align="center">

# 🛰️🌱 AgriScope
### Physics-Informed AI4EO & Soil-Crop Intelligence Platform for Precision Irrigation

**Lead Earth Observation, Soil Research & ML Modeling by [Abeera Ejaz](https://github.com/AbeeraEjaz)**  
*Collaborative BSCS Final Year Project*

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React_TypeScript-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Sentinel-2](https://img.shields.io/badge/Copernicus-Sentinel--2_EO-0B3D91?style=for-the-badge&logo=nasa&logoColor=white)](https://dataspace.copernicus.eu/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

</div>

---

## 🌍 Executive Summary & Research Motivation

**AgriScope** is an end-to-end **AI for Earth Observation (AI4EO)** and **GeoData Science** platform engineered to bridge the gap between satellite remote sensing, soil hydrology, and farm-level decision-making. By fusing **Copernicus Sentinel-2** multispectral imagery, soil physical & moisture profiles, agro-meteorological reanalysis (**NASA POWER** & **Open-Meteo**), and agronomic physics (**FAO-56 Penman-Monteith Evapotranspiration**) with uncertainty-aware machine learning, AgriScope delivers precision irrigation recommendations and crop health diagnostics.

> 🌾 **Ground-Truth Field Validation (30 Agricultural Plots):**  
> Unlike purely theoretical remote sensing pipelines, AgriScope is backed by **primary field research conducted across 30 real agricultural fields (plots)**. Ground-level soil characteristics, crop phenology, and irrigation logs were collected and paired with multi-temporal Sentinel-2 observations to calibrate and validate the soil-water balance and machine learning models.

---

## 👩‍🔬 Lead Research & Technical Contributions

AgriScope was developed as a collaborative **BS Computer Science Final Year Project (Team of 2)**. Below is the breakdown of research and engineering ownership:

* **Abeera Ejaz — Lead Researcher: Earth Observation, Soil Hydrology & AI4EO Modeling**
  * **Primary Field & Soil Research:** Conducted ground-truth data collection across 30 agricultural fields, analyzing soil textures, moisture retention dynamics, and crop-specific water stress indicators.
  * **Satellite Remote Sensing Pipeline:** Designed the Copernicus Sentinel-2 & STAC/GEE spectral ingestion workflow to extract multi-temporal vegetation and moisture indices (`NDVI`, `NDWI`, `EVI`).
  * **Physics-Informed ML & Validation:** Formulated the FAO-56 Penman-Monteith evapotranspiration ($ET_0 / ET_c$) and soil-water depletion features, trained the machine learning models (`agriscope_ml`), and validated predictions with **Conformal Uncertainty Quantification** and **SHAP Explainability**.
* **Co-Developer — Full-Stack Systems & DevOps Engineering**
  * Engineered the asynchronous FastAPI microservices, Celery task queues, React/TypeScript frontend dashboard, and Docker/Prometheus observability stack.

---

## ✨ Core Scientific & GeoData Science Architecture

### 🛰️ 1. Multi-Source Earth Observation & Soil Data Fusion
* **Copernicus Sentinel-2 & STAC Integration:** Automated ingestion of 10m–20m multispectral bands via **Google Earth Engine (GEE)** and **SpatioTemporal Asset Catalog (STAC)** APIs across custom field polygon geometries.
* **Soil & Agro-Climatic Modeling:** Integrates field-level soil parameters (`soil.py`) with **NASA POWER** and **Open-Meteo** climate time series (solar radiation, vapor pressure deficit, wind speed, temperature, and precipitation).

### 🔬 2. Hybrid Physics-Informed Machine Learning (`agriscope_ml`)
* **FAO-56 Penman-Monteith Physics Engine:** Computes reference evapotranspiration ($ET_0$) and stage-specific crop evapotranspiration ($ET_c = K_c \times ET_0$) alongside dynamic soil water depletion tracking.
* **Conformal Prediction (Uncertainty Quantification):** Wraps trained models (`model.joblib` + `conformal.joblib`) with distribution-free prediction intervals so agronomists receive statistically calibrated confidence bounds rather than blind point estimates.
* **Explainable AI (XAI) & Drift Detection:** Integrated **SHAP** feature attribution (`ShapBarChart`) to interpret soil vs. spectral drivers per field, paired with automated **Model Cards** and **Concept/Data Drift** monitoring.

### 🏗️ 3. Full-Stack Geospatial Platform
* **Interactive Geo-Analytics UI (React + TypeScript):** Custom polygon field delineation (`FieldPolygonMap`), location point-picker, **What-If Agronomic Sandbox**, and bilingual localization (**English & Urdu**).
* **Production Backend & Observability:** FastAPI v1 REST API, PostgreSQL + Alembic migrations, MinIO object storage, Celery workers, and Prometheus + Grafana telemetry.

---

## 🏛️ End-to-End System Pipeline

```mermaid
flowchart LR
    subgraph EO["🌍 Earth Observation, Soil & Climate"]
        S2["Copernicus Sentinel-2\n(GEE / STAC API)"]
        SOIL["30 Agricultural Fields\n(Soil Profiles & Ground Logs)"]
        WX["NASA POWER &\nOpen-Meteo Reanalysis"]
    end

    subgraph ML["🧠 Physics-Informed AI4EO Engine"]
        PHY["FAO-56 Penman-Monteith\n& Soil Water Balance"]
        MOD["ML Pipeline + Conformal\nUncertainty + SHAP XAI"]
    end

    subgraph APP["⚡ Full-Stack Geo-Platform"]
        API["FastAPI + Celery Workers\n+ PostgreSQL + MinIO"]
        UI["React + TypeScript GeoUI\n(Polygon Maps, Sandbox, EN/UR)"]
    end

    S2 & SOIL & WX --> PHY --> MOD --> API <--> UI
📊 Experimental Dataset & SpecificationsDimensionTechnical SpecificationGround Study Area30 Agricultural Fields (Polygon boundaries, soil profiles, crop stages & irrigation logs)Earth ObservationCopernicus Sentinel-2 L2A (10m–20m spatial resolution; NDVI, NDWI, EVI time series)Meteorological ReanalysisNASA POWER & Open-Meteo daily/hourly agro-climatic variablesAgronomic PhysicsFAO-56 Penman-Monteith $ET_0$, Crop Coefficients ($K_c$), Soil Water DepletionML Artifacts & GovernanceVersioned registry (v1.0) with Parquet background datasets, SHA-256 checksums & Model Cards🖼️ Visual Showcase & Platform Preview💡 Note: Upload your dashboard screenshots inside docs/images/ in your GitHub repository to render them cleanly in the gallery below.Interactive Field Polygon MappingVegetation Indices & ETc​ ForecastingCustom AOI delineation & spatial soil-crop monitoringMulti-temporal Sentinel-2 NDVI & Penman-Monteith trendsSHAP Feature ExplainabilityWhat-If Irrigation SandboxTransparent soil & spectral attribution per predictionInteractive scenario simulation for water optimization
📂 Repository Structure

agriscope/
├── ml/                       # Standalone agriscope_ml scientific & ML package
│   └── agriscope_ml/
│       ├── physics/          # FAO-56 Penman-Monteith equations & crop coefficient models
│       ├── data/             # NASA POWER ingestion, field dataset loaders & preprocessing
│       ├── train.py          # Model training, Conformal calibration & Model Card generation
│       └── explain.py        # SHAP explainability & statistical drift evaluation
├── backend/                  # FastAPI application, Alembic migrations, Celery workers & tests
│   └── app/
│       ├── core/soil.py      # Soil hydrology & moisture retention modeling
│       ├── providers/        # Pluggable Satellite (GEE, STAC) & Weather (NASA POWER, Open-Meteo) adapters
│       └── services/         # Irrigation, Remote Sensing, Model Drift & Prediction services
├── frontend/                 # React + TypeScript + Tailwind CSS dashboard (EN/UR localization)
├── artifacts/                # Versioned ML binaries (.joblib), conformal calibrators & checksums
├── infra/                    # Nginx reverse proxy, Prometheus alerting & Grafana dashboards
└── docs/                     # System architecture, API specs, ML documentation & decision logs

🚀 Quickstart (Local Deployment)
Bash
# 1. Clone the repository
git clone [https://github.com/AbeeraEjaz/agriscope.git](https://github.com/AbeeraEjaz/agriscope.git)
cd agriscope

# 2. Configure environment variables
cp .env.example .env

# 3. Launch Backend, ML Worker, Frontend, PostgreSQL, Redis & Grafana
docker-compose up --build -d
Frontend Geo-Dashboard: http://localhost:5173

Interactive API Docs (Swagger): http://localhost:8000/docs

Grafana Telemetry: http://localhost:3000

👩‍💻 Author & Contact
Abeera Ejaz

Bachelor of Science in Computer Science — COMSATS University Islamabad, Vehari Campus

Research Focus: AI for Earth Observation (AI4EO), Soil & Agricultural Remote Sensing, GeoData Science, and Sustainable Water Management
