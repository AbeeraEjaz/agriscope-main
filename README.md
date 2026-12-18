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

**AgriScope** is an end-to-end **AI for Earth Observation (AI4EO)** and **GeoData Science** platform engineered to bridge the gap between satellite remote sensing, soil hydrology, and farm-level decision-making. By fusing **Copernicus Sentinel-2** multispectral imagery, soil physical & moisture profiles, agro-meteorological reanalysis (**NASA POWER** & **Open-Meteo**), and agronomic physics (**FAO-56 Penman-Monteith Evapotranspiration**) with uncertainty-aware machine learning, AgriScope delivers precision irrigation recommendations and crop health diagnostics.

> 🌾 **Primary Ground-Truth Field Research — 30 Live Agricultural Plots (Vehari, Punjab):**  
> Unlike purely theoretical remote sensing pipelines or synthetic datasets, AgriScope is backed by **primary field research conducted across 30 real agricultural plots (V01–V30)** in and around Vehari, Punjab, Pakistan. Baseline soil moisture, pH, temperature, and texture classes were physically measured and documented to serve as ground reference for calibrating and validating the platform.

---

## 🛰️ Real-World Ground-Truth Soil Dataset (30 Live Plots)

> ✅ **Primary Field Research — Not Synthetic**

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🌱 Measured Field Variables (V01–V30)</h3>
      <ul>
        <li><b>Soil Texture Class:</b> Loam (13 plots), Silt Loam (8), Sandy Loam (7), Clay Loam (2).</li>
        <li><b>Baseline Soil Moisture:</b> Mean <b>18.12%</b> (Range 12.60–24.50%).</li>
        <li><b>Baseline Soil pH:</b> Mean <b>7.99</b> (Range 7.70–8.30).</li>
        <li><b>Baseline Soil Temperature:</b> Mean <b>20.08°C</b> (Range 18.70–21.70°C).</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>📍 Study Area & Sampling (Vehari, Punjab)</h3>
      <ul>
        <li><b>30 Anonymised Plots:</b> <code>V01</code>–<code>V30</code> across COMSATS Vehari surroundings, Mailsi Road, Chak 1/WB–563/EB, Daniwal, Machhiwal, Luddan Road, Karampur Link & Sharqi Colony.</li>
        <li><b>Dominant Texture:</b> Loam accounts for <b>43.3%</b> of sampled fields.</li>
        <li><b>Moisture Extremes:</b> Highest <b>24.5%</b> at V16 (Daniwal, Canal Link); lowest <b>12.6%</b> at V26 (Chak 9/WB).</li>
        <li><b>Ground Reference:</b> Single-visit baseline dataset designed for future Sentinel-2 matching & repeat validation.</li>
      </ul>
    </td>
  </tr>
</table>

### 📋 Baseline Soil Conditions by Texture Class (n = 30)

| Soil Texture | Plots (Share) | Mean Moisture (%) | pH Mean (Range) | Temp °C Mean (Range) |
| :--- | :---: | :---: | :---: | :---: |
| **Loam** | 13 (43.3%) | 17.71 (16.20–19.50) | 8.00 (7.90–8.10) | 20.10 (19.60–20.60) |
| **Silt Loam** | 8 (26.7%) | 21.35 (19.20–24.50) | 7.81 (7.70–7.90) | 19.24 (18.70–19.60) |
| **Sandy Loam** | 7 (23.3%) | 13.64 (12.60–14.50) | 8.24 (8.20–8.30) | 21.33 (21.00–21.70) |
| **Clay Loam** | 2 (6.7%) | 23.50 (23.20–23.80) | 7.75 (7.70–7.80) | 18.90 (18.80–19.00) |

> 📄 **Full Field Report:** [`AgriScope_Vehari_Soil_Baseline_Research_Report_Final.pdf`](./AgriScope_Vehari_Soil_Baseline_Research_Report_Final.pdf) — includes complete 30-plot baseline table (Appendix A), summary statistics, texture distributions, and correlation analysis.

---

## 👩‍🔬 Lead Research & Technical Contributions

AgriScope was developed as a collaborative **BS Computer Science Final Year Project (Team of 2)**. Below is the breakdown of research and engineering ownership:

* **Abeera Ejaz — Lead Researcher: Earth Observation, Soil Hydrology & AI4EO Modeling**
  * **Primary Field & Soil Research:** Conducted physical baseline soil assessment across **30 agricultural plots in Vehari** (texture, moisture, pH, temperature) and authored the official baseline research report (Dec 2026).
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
        <li><b>Soil & Agro-Climatic Modeling:</b> Integrates field-level soil parameters (<code>soil.py</code>) calibrated from the 30 Vehari plots with <b>NASA POWER</b> and <b>Open-Meteo</b> climate time series.</li>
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
        SOIL["30 Live Vehari Plots\n(V01–V30 Soil Baseline)"]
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
| **Ground Study Area** | **30 live agricultural plots (V01–V30)** in Vehari, Punjab — primary soil baseline (moisture, pH, temperature, texture) |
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
│       ├── data/             # NASA POWER ingestion, 30-plot Vehari dataset loaders & preprocessing
│       ├── train.py          # Model training, Conformal calibration & Model Card generation
│       └── explain.py        # SHAP explainability & statistical drift evaluation
├── backend/                  # FastAPI application, Alembic migrations, Celery workers & tests
│   └── app/
│       ├── core/soil.py      # Soil hydrology & moisture retention modeling (30 live Vehari plots)
│       ├── providers/        # Pluggable Satellite (GEE, STAC) & Weather (NASA POWER, Open-Meteo) adapters
│       └── services/         # Irrigation, Remote Sensing, Model Drift & Prediction services
├── frontend/                 # React + TypeScript + Tailwind CSS dashboard (EN/UR localization)
├── artifacts/                # Versioned ML binaries (.joblib), conformal calibrators & checksums
├── infra/                    # Nginx reverse proxy, Prometheus alerting & Grafana dashboards
├── docs/                     # System architecture, soil baseline report, API specs & ML documentation
└── AgriScope_Vehari_Soil_Baseline_Research_Report_Final.pdf  # Official 30-plot field dataset report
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
📧 **Email:** [abeeraavan@gmail.com](mailto:abeeraavan@gmail.com)

**Research Focus:** AI for Earth Observation (AI4EO), Soil & Agricultural Remote Sensing, GeoData Science, and Sustainable Water Management

</div>
