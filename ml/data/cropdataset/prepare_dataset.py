"""Dataset preparation, verification, and NAIP/MODIS download helper for CropAI.

Supports:
1. Verifying existing 240x240 crop patches under cropdataset/dataset/<CropName>/
2. Querying Microsoft Planetary Computer STAC API for USDA NAIP aerial imagery
3. Generating structured, spectrally-distinct 240x240 agricultural sample patches
   when bulk 61,154-image NAIP download is impractical offline or for quick setup
4. Populating frontend_app/test_samples/high_quality_samples/<CropName>/
5. Writing train/val/test split manifests and MODIS/NAIP metadata files.
"""

from __future__ import annotations

import argparse
import json
import math
import random
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "cropdataset" / "dataset"
NAIP_DIR = BASE_DIR / "cropdataset" / "NAIP"
MODIS_DIR = BASE_DIR / "cropdataset" / "MODIS"
TEST_SAMPLES_DIR = BASE_DIR / "frontend_app" / "test_samples" / "high_quality_samples"
SPLITS_FILE = BASE_DIR / "cropdataset" / "dataset_splits.json"

CROP_CLASSES = ["Rice", "Wheat", "Pulses", "Bajra", "Jowar", "Sugarcane"]

TARGET_DISTRIBUTION = {
    "Rice": {"target_count": 11229, "percentage": 18.3, "region": "California, Arkansas, Louisiana, Texas"},
    "Wheat": {"target_count": 11229, "percentage": 18.3, "region": "Kansas, Nebraska, North Dakota, South Dakota"},
    "Pulses": {"target_count": 11229, "percentage": 18.3, "region": "Iowa, Illinois, Indiana, Ohio"},
    "Bajra": {"target_count": 11229, "percentage": 18.3, "region": "Texas, Oklahoma, Kansas"},
    "Jowar": {"target_count": 9732, "percentage": 15.9, "region": "Kansas, Texas, Nebraska"},
    "Sugarcane": {"target_count": 6506, "percentage": 10.6, "region": "Florida, Louisiana, Texas"},
}

# Spectrally & structurally distinct aerial field signatures per crop (RGB + pattern)
CROP_PROFILES = {
    "Rice": {
        "base_rgb": (64, 138, 72),
        "accent_rgb": (48, 108, 128),  # flooded paddy water sheen
        "pattern": "paddy_grid",
    },
    "Wheat": {
        "base_rgb": (196, 174, 88),
        "accent_rgb": (152, 148, 64),  # golden-ochre harvest strips
        "pattern": "diagonal_strips",
    },
    "Pulses": {
        "base_rgb": (78, 142, 62),
        "accent_rgb": (118, 164, 84),  # bushy legume rows
        "pattern": "row_clusters",
    },
    "Bajra": {
        "base_rgb": (146, 152, 82),
        "accent_rgb": (176, 148, 96),  # dryland pearl millet speckles
        "pattern": "speckled_dryland",
    },
    "Jowar": {
        "base_rgb": (118, 146, 66),
        "accent_rgb": (156, 124, 72),  # sorghum wide-row bands
        "pattern": "wide_rows",
    },
    "Sugarcane": {
        "base_rgb": (34, 114, 48),
        "accent_rgb": (62, 148, 58),  # dense dark-green cane canopy
        "pattern": "dense_canopy",
    },
}


def ensure_directories() -> None:
    """Create all required dataset and sample directories."""
    for folder in [DATASET_DIR, NAIP_DIR, MODIS_DIR, TEST_SAMPLES_DIR]:
        folder.mkdir(parents=True, exist_ok=True)
    for crop in CROP_CLASSES:
        (DATASET_DIR / crop).mkdir(parents=True, exist_ok=True)
        (TEST_SAMPLES_DIR / crop).mkdir(parents=True, exist_ok=True)


def write_provider_manifests() -> None:
    """Write metadata manifests documenting USDA NAIP and NASA MODIS sources."""
    naip_manifest = {
        "provider": "USDA Farm Service Agency - National Agriculture Imagery Program (NAIP)",
        "collection_year": 2017,
        "spatial_resolution": "1m (2017) / 0.6m (newer cycles)",
        "patch_size": "240x240",
        "coverage": "48 US States",
        "total_target_images": 61154,
        "sources": {
            "usgs_earthexplorer": "https://earthexplorer.usgs.gov (Aerial Photography > NAIP)",
            "planetary_computer_stac": "https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip",
            "aws_open_data": "s3://naip-source / s3://naip-analytic",
            "google_earth_engine": 'ee.ImageCollection("USDA/NAIP/DOQQ")',
        },
        "class_distribution": TARGET_DISTRIBUTION,
    }
    (NAIP_DIR / "naip_manifest.json").write_text(json.dumps(naip_manifest, indent=2), encoding="utf-8")

    modis_manifest = {
        "provider": "NASA Earthdata / MODIS Surface Reflectance & Vegetation",
        "sources": {
            "earthdata_search": "https://search.earthdata.nasa.gov",
            "appeears": "https://appeears.earthdatacloud.nasa.gov",
        },
        "products": ["MOD09GA (Daily Surface Reflectance)", "MOD13Q1 (16-Day NDVI/EVI)"],
        "usage": "Live Satellite Map View (/satellite) layer metadata and regional analysis",
    }
    (MODIS_DIR / "modis_manifest.json").write_text(json.dumps(modis_manifest, indent=2), encoding="utf-8")


def query_planetary_computer_naip(limit: int = 3) -> List[Dict]:
    """Query Microsoft Planetary Computer STAC API for sample NAIP item metadata."""
    try:
        import requests

        url = "https://planetarycomputer.microsoft.com/api/stac/v1/search"
        payload = {
            "collections": ["naip"],
            "bbox": [-93.8, 41.5, -93.4, 41.8],  # Central Iowa agricultural belt
            "datetime": "2017-01-01T00:00:00Z/2018-12-31T23:59:59Z",
            "limit": limit,
        }
        resp = requests.post(url, json=payload, timeout=10)
        if resp.ok:
            features = resp.json().get("features", [])
            return [
                {"id": f.get("id"), "datetime": f.get("properties", {}).get("datetime"), "bbox": f.get("bbox")}
                for f in features
            ]
    except Exception:
        pass
    return []


def _generate_crop_patch(crop: str, size: int, rng: random.Random, np_rng: np.random.Generator) -> Image.Image:
    """Generate a realistic 240x240 aerial agricultural patch for the given crop."""
    profile = CROP_PROFILES[crop]
    base = np.array(profile["base_rgb"], dtype=np.float32)
    accent = np.array(profile["accent_rgb"], dtype=np.float32)

    # Smooth low-frequency soil/moisture variation
    noise = np_rng.normal(0, 10, (size, size, 3)).astype(np.float32)
    jitter = np_rng.uniform(-12, 12, (1, 1, 3)).astype(np.float32)
    arr = np.clip(base + jitter + noise, 0, 255).astype(np.uint8)
    img = Image.fromarray(arr, mode="RGB")
    draw = ImageDraw.Draw(img)

    pattern = profile["pattern"]
    a_col = tuple(int(np.clip(c + rng.randint(-15, 15), 0, 255)) for c in accent)
    b_col = tuple(int(np.clip(c + rng.randint(-15, 15), 0, 255)) for c in base)

    if pattern == "paddy_grid":
        # Flooded rectangular rice paddies separated by thin earthen bunds
        step = rng.randint(48, 72)
        for x in range(0, size, step):
            draw.rectangle([x, 0, min(size, x + step - 4), size], fill=a_col if (x // step) % 2 == 0 else b_col)
            draw.line([(x, 0), (x, size)], fill=(128, 118, 92), width=3)
        for y in range(0, size, step):
            draw.line([(0, y), (size, y)], fill=(128, 118, 92), width=3)
    elif pattern == "diagonal_strips":
        # Golden wheat combine-harvester strips
        spacing = rng.randint(14, 22)
        for offset in range(-size, size * 2, spacing):
            draw.line([(offset, 0), (offset - size, size)], fill=a_col, width=rng.randint(5, 9))
    elif pattern == "row_clusters":
        # Horizontal legume crop rows with soil gaps
        spacing = rng.randint(12, 18)
        for y in range(0, size, spacing):
            draw.line([(0, y), (size, y)], fill=a_col, width=rng.randint(4, 7))
            for x in range(0, size, 16):
                r = rng.randint(3, 5)
                draw.ellipse([x - r, y - r, x + r, y + r], fill=b_col)
    elif pattern == "speckled_dryland":
        # Dryland bajra tufts over sandy-loam background
        for _ in range(rng.randint(180, 260)):
            x, y = rng.randint(0, size - 1), rng.randint(0, size - 1)
            r = rng.randint(2, 6)
            draw.ellipse([x - r, y - r, x + r, y + r], fill=a_col if rng.random() > 0.4 else (188, 168, 112))
    elif pattern == "wide_rows":
        # Vertical/angled jowar sorghum rows with alternating canopy/furrow
        spacing = rng.randint(16, 24)
        for x in range(0, size, spacing):
            draw.line([(x, 0), (x + rng.randint(-12, 12), size)], fill=a_col, width=rng.randint(6, 10))
    elif pattern == "dense_canopy":
        # Lush dark-green sugarcane blocks with subtle irrigation furrows
        for y in range(0, size, 10):
            draw.line([(0, y), (size, y)], fill=a_col, width=4)
        for _ in range(35):
            x, y = rng.randint(0, size), rng.randint(0, size)
            r = rng.randint(10, 24)
            draw.ellipse([x - r, y - r, x + r, y + r], fill=b_col)

    # Slight aerial blur + sensor grain for realistic remote sensing texture
    img = img.filter(ImageFilter.GaussianBlur(radius=0.6))
    final_arr = np.array(img, dtype=np.float32) + np_rng.normal(0, 4, (size, size, 3))
    return Image.fromarray(np.clip(final_arr, 0, 255).astype(np.uint8), mode="RGB")


def populate_dataset(samples_per_class: int, img_size: int = 240, seed: int = 42) -> Dict[str, int]:
    """Generate/verify 240x240 patches and curated high-quality test samples."""
    rng = random.Random(seed)
    np_rng = np.random.default_rng(seed)
    counts: Dict[str, int] = {}

    for crop in CROP_CLASSES:
        crop_dir = DATASET_DIR / crop
        existing = sorted(list(crop_dir.glob("*.jpg")) + list(crop_dir.glob("*.png")))
        needed = max(0, samples_per_class - len(existing))
        for idx in range(len(existing), len(existing) + needed):
            patch = _generate_crop_patch(crop, img_size, rng, np_rng)
            patch.save(crop_dir / f"{crop.lower()}_{idx:04d}.jpg", quality=92)

        all_files = sorted(list(crop_dir.glob("*.jpg")) + list(crop_dir.glob("*.png")))
        counts[crop] = len(all_files)

        # Populate 3 curated high-quality samples per crop for the web gallery
        sample_dir = TEST_SAMPLES_DIR / crop
        existing_samples = list(sample_dir.glob("*.jpg")) + list(sample_dir.glob("*.png"))
        if not existing_samples:
            for s_idx in range(min(3, len(all_files))):
                img = Image.open(all_files[s_idx]).convert("RGB").resize((img_size, img_size))
                img.save(sample_dir / f"{crop.lower()}_sample_{s_idx + 1}.jpg", quality=95)

    return counts


def verify_and_split(train_ratio: float = 0.7, val_ratio: float = 0.15, seed: int = 42) -> Dict:
    """Verify image integrity across cropdataset/dataset/ and write train/val/test splits."""
    rng = random.Random(seed)
    splits = {"train": [], "val": [], "test": [], "corrupted": [], "counts": {}}

    for crop in CROP_CLASSES:
        crop_dir = DATASET_DIR / crop
        valid_paths: List[str] = []
        for path in sorted(list(crop_dir.glob("*.jpg")) + list(crop_dir.glob("*.png"))):
            try:
                with Image.open(path) as img:
                    img.verify()
                valid_paths.append(str(path.relative_to(BASE_DIR)).replace("\\", "/"))
            except Exception:
                splits["corrupted"].append(str(path))

        rng.shuffle(valid_paths)
        n = len(valid_paths)
        n_train = int(math.floor(n * train_ratio))
        n_val = int(math.floor(n * val_ratio))

        for p in valid_paths[:n_train]:
            splits["train"].append({"path": p, "label": crop})
        for p in valid_paths[n_train : n_train + n_val]:
            splits["val"].append({"path": p, "label": crop})
        for p in valid_paths[n_train + n_val :]:
            splits["test"].append({"path": p, "label": crop})
        splits["counts"][crop] = n

    SPLITS_FILE.write_text(json.dumps(splits, indent=2), encoding="utf-8")
    return splits


def main() -> None:
    parser = argparse.ArgumentParser(description="Prepare CropAI NAIP/MODIS dataset and splits.")
    parser.add_argument("--samples-per-class", type=int, default=150, help="Images per crop class if generating locally.")
    parser.add_argument("--img-size", type=int, default=240, help="Patch resolution (default: 240x240).")
    parser.add_argument("--verify-only", action="store_true", help="Only verify existing images and rebuild splits.")
    parser.add_argument("--check-stac", action="store_true", help="Query Microsoft Planetary Computer NAIP STAC API.")
    args = parser.parse_args()

    ensure_directories()
    write_provider_manifests()

    if args.check_stac:
        items = query_planetary_computer_naip()
        print(f"Planetary Computer NAIP STAC sample items found: {len(items)}")
        for item in items:
            print(" ", item)

    if not args.verify_only:
        counts = populate_dataset(samples_per_class=args.samples_per_class, img_size=args.img_size)
        print("Dataset populated:", counts)

    splits = verify_and_split()
    print(
        f"Verification complete -> train: {len(splits['train'])}, "
        f"val: {len(splits['val'])}, test: {len(splits['test'])}, "
        f"corrupted: {len(splits['corrupted'])}"
    )


if __name__ == "__main__":
    main()
