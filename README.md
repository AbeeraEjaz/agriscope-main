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

> 🌾 **Real Ground-Truth Field Validation — 30 Live Agricultural Plots:**  
> Unlike purely theoretical remote sensing pipelines or synthetic datasets, AgriScope is backed by **primary, real-world field research conducted across 30 live agricultural fields (plots)**. Ground-level soil characteristics, moisture retention, crop phenology, and actual irrigation logs were physically collected and paired with multi-temporal Sentinel-2 observations to calibrate and validate the soil-water balance and machine learning models.

---

## 🛰️ Real-World Ground-Truth Field Data (30 Live Agricultural Plots)

> ✅ **Not Synthetic — 100% Primary Field Research**

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🌱 Ground Data Collected Across 30 Fields</h3>
      <ul>
        <li><b>Soil Physical Properties:</b> Texture class, bulk density, field capacity, wilting point & moisture retention curves.</li>
        <li><b>Moisture & Irrigation Logs:</b> Actual field irrigation events, water application depth & soil water depletion tracking.</li>
        <li><b>Crop Phenology:</b> Stage-wise crop growth, sowing/harvest dates & crop coefficients (<i>Kc</i>).</li>
        <li><b>Field Boundaries:</b> Real GPS polygon boundaries for 30 agricultural plots (AOIs).</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>📡 Paired with Multi-Temporal Remote Sensing</h3>
      <ul>
        <li><b>Copernicus Sentinel-2 L2A:</b> 10m–20m multispectral bands matched to field visit dates.</li>
        <li><b>Derived Indices:</b> Multi-temporal <code>NDVI</code>, <code>NDWI</code>, and <code>EVI</code> time series.</li>
        <li><b>Climate Reanalysis:</b> NASA POWER & Open-Meteo solar radiation, VPD, temperature, wind & rainfall.</li>
        <li><b>Purpose:</b> Calibrate & validate FAO-56 soil-water balance and Conformal ML predictions against real ground truth.</li>
      </ul>
    </td>
  </tr>
</table>

### 📋 Field Data Summary

| Field Research Component | Ground-Truth Details (30 Live Plots) |
| :--- | :--- |
| **Total Study Plots** | 30 real agricultural fields with GPS polygon boundaries (AOIs) |
| **Soil Sampling** | Physical soil profiling: texture, bulk density, field capacity & wilting point |
| **Moisture Tracking** | On-ground soil moisture observations & depletion stages |
| **Irrigation Records** | Primary farmer/field irrigation logs (dates, depth, frequency) |
| **Crop Monitoring** | Ground crop phenology, growth stages & stage-specific $K_c$ values |
| **Satellite Matching** | Date-aligned Sentinel-2 L2A imagery + NASA POWER / Open-Meteo weather |

---

## 👩‍🔬 Lead Research & Technical Contributions

AgriScope was developed as a collaborative **BS Computer Science Final Year Project (Team of 2)**. Below is the breakdown of research and engineering ownership:

* **Abeera Ejaz — Lead Researcher: Earth Observation, Soil Hydrology & AI4EO Modeling**
  * **Primary Field & Soil Research:** Conducted ground-truth data collection across **30 live agricultural fields**, analyzing soil textures, moisture retention dynamics, and crop-specific water stress indicators.
  * **Satellite Remote Sensing Pipeline:** Designed the Copernicus Sentinel-2 & STAC/GEE spectral ingestion workflow to extract multi-temporal vegetation and moisture indices (`NDVI`, `NDWI`, `EVI`).
  * **Physics-Informed ML & Validation:** Formulated the FAO-56 Penman-Monteith evapotranspiration ($ET_0 / ET_c$) and soil-water depletion features, trained the machine learning models (`agriscope_ml`), and validated predictions with **Conformal Uncertainty Quantification** and **SHAP Explainability**.
* **Co-Developer — Full-Stack Systems & DevOps Engineering**
  * Engineered the asynchronous FastAPI microservices, Celery task queues, React/TypeScript frontend dashboard, and Docker/Prometheus observability stack.

---

## ✨ Core Scientific & GeoData Science Architecture

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🛰️ 1. Multi-Source EO & Soil Fusion</h3>
      <ul>
        <li><b>Copernicus Sentinel-2 & STAC:</b> Automated ingestion of 10m–20m multispectral bands via <b>Google Earth Engine (GEE)</b> and <b>STAC APIs</b> across custom field polygons.</li>
        <li><b>Soil & Agro-Climatic Modeling:</b> Integrates field-level soil parameters (<code>soil.py</code>) from 30 real plots with <b>NASA POWER</b> and <b>Open-Meteo</b> climate time series (solar radiation, VPD, wind speed, temperature, rainfall).</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🔬 2. Physics-Informed ML Engine</h3>
      <ul>
        <li><b>FAO-56 Penman-Monteith:</b> Computes reference evapotranspiration (<i>ET₀</i>) and stage-specific crop evapotranspiration (<i>ETc = Kc × ET₀</i>) with dynamic soil water depletion tracking.</li>
        <li><b>Conformal Prediction:</b> Wraps trained models (<code>model.joblib</code> + <code>conformal.joblib</code>) with distribution-free prediction intervals for calibrated confidence bounds.</li>
        <li><b>XAI & Drift Detection:</b> Integrated <b>SHAP</b> feature attribution (<code>ShapBarChart</code>), Model Cards, and Concept/Data Drift monitoring.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <h3>🏗️ 3. Full-Stack Geospatial Platform</h3>
      <ul>
        <li><b>Interactive Geo-Analytics UI (React + TypeScript):</b> Custom polygon field delineation (<code>FieldPolygonMap</code>), location point-picker, <b>What-If Agronomic Sandbox</b>, and bilingual localization (<b>English & Urdu</b>).</li>
        <li><b>Production Backend & Observability:</b> FastAPI v1 REST API, PostgreSQL + Alembic migrations, MinIO object storage, Celery workers, and Prometheus + Grafana telemetry.</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🏛️ End-to-End System Pipeline

```mermaid
flowchart LR
    subgraph EO["🌍 Real Field Data & Earth Observation"]
        S2["Copernicus Sentinel-2\n(GEE / STAC API)"]
        SOIL["30 Live Agricultural Fields\n(Primary Soil Profiles & Logs)"]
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
```

---

## 📊 Experimental Dataset & Technical Specifications

| Dimension | Technical Specification |
| :--- | :--- |
| **Ground Study Area** | **30 live agricultural fields** (Primary field research: polygon boundaries, soil profiles, crop stages & irrigation logs) |
| **Earth Observation** | Copernicus Sentinel-2 L2A (10m–20m spatial resolution; NDVI, NDWI, EVI time series) |
| **Meteorological Reanalysis** | NASA POWER & Open-Meteo daily/hourly agro-climatic variables |
| **Agronomic Physics** | FAO-56 Penman-Monteith $ET_0$, Crop Coefficients ($K_c$), Soil Water Depletion |
| **ML Artifacts & Governance** | Versioned registry (v1.0) with Parquet background datasets, SHA-256 checksums & Model Cards |

---

## 🖼️ Visual Showcase & Platform Preview

> 💡 **Note:** Upload your dashboard screenshots inside `docs/images/` in your GitHub repository to render them cleanly in the gallery below.

<table>
  <tr>
    <td width="50%" align="center">
      <h4>🗺️ Interactive Field Polygon Mapping</h4>
      <p><i>Custom AOI delineation & spatial soil-crop monitoring</i></p>
      <img src="docs/images/field_map.png" alt="Interactive Field Polygon Mapping" width="100%" />
    </td>
    <td width="50%" align="center">
      <h4>📈 Vegetation Indices & ETc Forecasting</h4>
      <p><i>Multi-temporal Sentinel-2 NDVI & Penman-Monteith trends</i></p>
      <img src="docs/images/ndvi_forecast.png" alt="Vegetation Indices & ETc Forecasting" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <h4>🔍 SHAP Feature Explainability</h4>
      <p><i>Transparent soil & spectral attribution per prediction</i></p>
      <img src="docs/images/shap_xai.png" alt="SHAP Feature Explainability" width="100%" />
    </td>
    <td width="50%" align="center">
      <h4>🧪 What-If Irrigation Sandbox</h4>
      <p><i>Interactive scenario simulation for water optimization</i></p>
      <img src="docs/images/what_if_sandbox.png" alt="What-If Irrigation Sandbox" width="100%" />
    </td>
  </tr>
</table>

---

## 📂 Repository Structure

```text
agriscope/
├── ml/                       # Standalone agriscope_ml scientific & ML package
│   └── agriscope_ml/
│       ├── physics/          # FAO-56 Penman-Monteith equations & crop coefficient models
│       ├── data/             # NASA POWER ingestion, 30-field dataset loaders & preprocessing
│       ├── train.py          # Model training, Conformal calibration & Model Card generation
│       └── explain.py        # SHAP explainability & statistical drift evaluation
├── backend/                  # FastAPI application, Alembic migrations, Celery workers & tests
│   └── app/
│       ├── core/soil.py      # Soil hydrology & moisture retention modeling (30 live fields)
│       ├── providers/        # Pluggable Satellite (GEE, STAC) & Weather (NASA POWER, Open-Meteo) adapters
│       └── services/         # Irrigation, Remote Sensing, Model Drift & Prediction services
├── frontend/                 # React + TypeScript + Tailwind CSS dashboard (EN/UR localization)
├── artifacts/                # Versioned ML binaries (.joblib), conformal calibrators & checksums
├── infra/                    # Nginx reverse proxy, Prometheus alerting & Grafana dashboards
└── docs/                     # System architecture, field research, API specs & ML documentation
```

---

## 🚀 Quickstart (Local Deployment)

```bash
# 1. Clone the repository
git clone https://github.com/AbeeraEjaz/agriscope.git
cd agriscope

# 2. Configure environment variables
cp .env.example .env

# 3. Launch Backend, ML Worker, Frontend, PostgreSQL, Redis & Grafana
docker-compose up --build -d
```

* **Frontend Geo-Dashboard:** [http://localhost:5173](http://localhost:5173)
* **Interactive API Docs (Swagger):** [http://localhost:8000/docs](http://localhost:8000/docs)
* **Grafana Telemetry:** [http://localhost:3000](http://localhost:3000)

---

<div align="center">

## 👩‍💻 Author & Contact

**Abeera Ejaz**  
*Bachelor of Science in Computer Science — COMSATS University Islamabad, Vehari Campus*

**Research Focus:** AI for Earth Observation (AI4EO), Soil & Agricultural Remote Sensing, GeoData Science, and Sustainable Water Management

</div>
