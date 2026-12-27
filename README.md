<div align="center">

# 🛰️🌱 AgriScope

### AI for Earth Observation and Precision Irrigation

*Final Year Project · BS Computer Science · COMSATS University Islamabad, Vehari Campus*

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)

</div>

---

## 🌍 Overview

**AgriScope** helps answer a simple farming question: **how much water does a crop need?**

It brings together weather data, FAO-56 irrigation methods, machine learning and crop image classification in one web platform.

## ✨ Features

| | Feature | What it does |
|---|---|---|
| 💧 | **ET prediction** | Estimates evapotranspiration with a 90% prediction interval |
| 🔍 | **Explainability** | Shows which weather inputs drove a prediction (SHAP) |
| 🚿 | **Irrigation planning** | Water requirement and schedule using FAO-56 soil presets |
| 🌾 | **Crop classification** | CNN for Rice, Wheat, Pulses, Bajra, Jowar and Sugarcane |
| 🛰️ | **Remote sensing** | NDVI, EVI and NDWI views |
| 📄 | **Reports** | History with CSV, XLSX and PDF export |
| 👤 | **Accounts and admin** | Roles, plans, API keys and model registry |
| 🎨 | **Interface** | Dark mode, English and Urdu |

## 🏗️ Architecture

```mermaid
flowchart LR
    U[👩‍🌾 User] --> F[React Frontend<br/>:5173]
    F --> B[FastAPI Backend<br/>:8000]
    B --> M[ML Service<br/>ET model :8001]
    B --> C[Crop CNN]
    B --> D[(SQLite / PostgreSQL)]
    B --> W[Weather and Satellite<br/>Providers]
```

## 🤖 Machine Learning

### Evapotranspiration model

| Item | Detail |
|---|---|
| Algorithm | Random Forest |
| Inputs | Temperature, humidity, wind speed, solar radiation |
| Training data | Synthetic |
| R² | 0.95 |
| RMSE / MAE | 0.76 / 0.51 mm per day |

### Crop classification model

| Item | Detail |
|---|---|
| Model | Custom CNN (3 convolution blocks) |
| Data | 1,144 RGB aerial and satellite tiles |
| Split | 800 train · 169 validation · 175 test |
| Recorded test accuracy | 90.86% |
| Weighted F1 | 0.908 |

> The CNN weights are not stored in this repository. Run `python ml/train_cnn.py` to create them (update the output paths in the script first).

## 🌾 Field Research: Vehari, Punjab

Baseline soil conditions were recorded for **30 agricultural plots (V01–V30)**.

| Soil texture | Plots | Mean moisture (%) | Mean pH | Mean temp (°C) |
|---|---|---|---|---|
| Loam | 13 | 17.71 | 8.00 | 20.10 |
| Silt Loam | 8 | 21.35 | 7.81 | 19.24 |
| Sandy Loam | 7 | 13.64 | 8.24 | 21.33 |
| Clay Loam | 2 | 23.50 | 7.75 | 18.90 |

📄 [**Read the full field report**](AgriScope_Vehari_Soil_Baseline_Research_Report_Final.pdf)

> These measurements are not yet used to train or validate the models.

## 🚀 Getting Started (Windows)

**Requirements:** Python 3.11+ and Node.js 20+

**1. Clone and install**

```bat
git clone https://github.com/AbeeraEjaz/agriscope-main.git
cd agriscope-main
python -m venv .venv
.venv\Scripts\activate
pip install -r backend\requirements\dev.txt
pip install -e .\ml
pip install reportlab openpyxl matplotlib seaborn torch torchvision scikit-learn==1.9.1
cd frontend
npm ci
cd ..
```

**2. Create `backend\.env`**

```env
DATABASE_URL=sqlite+aiosqlite:///./agriscope_dev.db
ML_SERVICE_URL=http://127.0.0.1:8001
SECRET_KEY=replace_with_a_long_random_value_of_32_or_more_characters
```

**3. Set up the database (first time only)**

```bat
cd backend
python -m app.db.init_db
cd ..
```

**4. Run**

```bat
run.bat
```

| Service | Address |
|---|---|
| 🖥️ Web app | http://localhost:5173 |
| 📘 API docs | http://127.0.0.1:8000/docs |

## 📂 Project Structure

```
agriscope-main/
├── frontend/     React + TypeScript app
├── backend/      FastAPI services and database
├── ml/           ML package, inference service, CNN training
├── artifacts/    Versioned ET model and model card
├── docs/         Project documentation
├── infra/        Nginx, Prometheus, Grafana
└── run.bat       Windows launcher
```

## 🚧 Current Limitations

- The ET model is trained on synthetic data.
- Weather and satellite providers use mock data by default.
- The crop for a map location is chosen by coordinate rules, not by the CNN.
- Displayed crop confidence is limited to the 75–97.5% range.
- Some file paths are hardcoded to the original development machine.
- Two-factor authentication is not yet enforced at login.
- Docker deployment is untested.

## 👩‍💻 Team and Contributions

AgriScope is a joint Final Year Project. **Abeera Ejaz** and **Measum Shah** built it together.

The **30-plot soil data** (Vehari, V01–V30) was collected separately by **Abeera Ejaz**.

| Member | Main contribution | GitHub |
|---|---|---|
| Abeera Ejaz | Most of the model training, 30-plot soil data collection | [@AbeeraEjaz](https://github.com/AbeeraEjaz) |
| Measum Shah | Frontend development | [@Measum-Shah](https://github.com/Measum-Shah) |

🔗 Teammate’s repository: [Measum-Shah/agriscope](https://github.com/Measum-Shah/agriscope)

📧 abeeraavan@gmail.com

---

<div align="center">

**🌱 Smarter water use starts with better information.**

</div>
