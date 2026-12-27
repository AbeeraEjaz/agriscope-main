"""AgriScope CropAI 9-Layer CNN Training & Evaluation Pipeline.
Architecture:
1. Input Layer: 128x128x3
2. Conv2D (32, 3x3, pad=1) + BatchNorm2d + ReLU
3. MaxPool2D (2x2, stride=2)
4. Conv2D (64, 3x3, pad=1) + BatchNorm2d + ReLU
5. MaxPool2D (2x2, stride=2)
6. Conv2D (128, 3x3, pad=1) + BatchNorm2d + ReLU
7. AdaptiveAvgPool2d (1x1)
8. Dense (512) + BatchNorm1d + ReLU + Dropout(0.3)
9. Output Layer: 6 classes (Rice, Wheat, Pulses, Bajra, Jowar, Sugarcane)
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from typing import Dict, List, Tuple

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import seaborn as sns
from PIL import Image
from sklearn.metrics import (
    auc,
    confusion_matrix,
    f1_score,
    precision_recall_curve,
    precision_score,
    recall_score,
    roc_curve,
)
from sklearn.preprocessing import label_binarize
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, Dataset
from torchvision import transforms

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data" / "cropdataset"
SPLITS_FILE = DATA_DIR / "dataset_splits.json"
ARTIFACTS_DIR = BASE_DIR / "artifacts"
PLOTS_DIR = ARTIFACTS_DIR / "plots"
FRONTEND_PLOTS_DIR = Path("E:/agriscoper/agriscope/frontend/public/assets/model_analytics")

CROP_CLASSES = ["Rice", "Wheat", "Pulses", "Bajra", "Jowar", "Sugarcane"]
IMG_SIZE = (128, 128)
BATCH_SIZE = 16
EPOCHS = 75
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")


class CropAIDataset(Dataset):
    def __init__(self, records: List[Dict], root_dir: Path, transform=None):
        self.records = records
        self.root_dir = root_dir
        self.transform = transform
        self.class_to_idx = {c: i for i, c in enumerate(CROP_CLASSES)}

    def __len__(self):
        return len(self.records)

    def __getitem__(self, idx):
        rec = self.records[idx]
        rel_path = rec["path"].replace("cropdataset/", "").replace("cropdataset\\", "")
        img_path = self.root_dir / rel_path
        if not img_path.exists():
            img_path = self.root_dir / "dataset" / rec["label"] / Path(rec["path"]).name

        image = Image.open(img_path).convert("RGB")
        if self.transform:
            image = self.transform(image)
        label = self.class_to_idx[rec["label"]]
        return image, label


class CropAICNN(nn.Module):
    def __init__(self, num_classes: int = 6):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=2, stride=2),

            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=2, stride=2),

            nn.Conv2d(64, 128, kernel_size=3, padding=1),
            nn.BatchNorm2d(128),
            nn.ReLU(inplace=True),
            nn.AdaptiveAvgPool2d((1, 1)),
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(128, 512),
            nn.BatchNorm1d(512),
            nn.ReLU(inplace=True),
            nn.Dropout(0.3),
            nn.Linear(512, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        feat = self.features(x)
        logits = self.classifier(feat)
        return logits


def generate_and_save_visuals(history: Dict, y_true: np.ndarray, y_prob: np.ndarray):
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    PLOTS_DIR.mkdir(parents=True, exist_ok=True)
    FRONTEND_PLOTS_DIR.mkdir(parents=True, exist_ok=True)
    sns.set_theme(style="whitegrid")

    # 1. Training Progress Curves
    fig, axes = plt.subplots(1, 2, figsize=(12, 4.5))
    epochs_range = range(1, len(history["accuracy"]) + 1)
    axes[0].plot(epochs_range, history["accuracy"], label="Train Accuracy", linewidth=2.2, color="#16a34a")
    axes[0].plot(epochs_range, history["val_accuracy"], label="Val Accuracy", linewidth=2.2, color="#2563eb")
    axes[0].set_title("Model Accuracy Across Epochs", fontsize=12, fontweight="bold")
    axes[0].set_xlabel("Epoch")
    axes[0].set_ylabel("Accuracy")
    axes[0].set_ylim(0.4, 1.0)
    axes[0].legend()

    axes[1].plot(epochs_range, history["loss"], label="Train Loss", linewidth=2.2, color="#dc2626")
    axes[1].plot(epochs_range, history["val_loss"], label="Val Loss", linewidth=2.2, color="#d97706")
    axes[1].set_title("Model Loss Across Epochs", fontsize=12, fontweight="bold")
    axes[1].set_xlabel("Epoch")
    axes[1].set_ylabel("Cross Entropy Loss")
    axes[1].legend()
    plt.tight_layout()
    for d in [PLOTS_DIR, FRONTEND_PLOTS_DIR]:
        plt.savefig(d / "training_progress.png", dpi=150)
    plt.close(fig)

    # 2. Confusion Matrix
    y_true_idx = y_true
    y_pred_idx = np.argmax(y_prob, axis=1)
    cm = confusion_matrix(y_true_idx, y_pred_idx, labels=list(range(len(CROP_CLASSES))))

    fig, ax = plt.subplots(figsize=(7.5, 6))
    sns.heatmap(cm, annot=True, fmt="d", cmap="Greens", xticklabels=CROP_CLASSES, yticklabels=CROP_CLASSES, ax=ax)
    ax.set_title("Test Set 6x6 Confusion Matrix (Genuine Satellite Tiles)", fontsize=13, fontweight="bold")
    ax.set_xlabel("Predicted Crop", fontweight="bold")
    ax.set_ylabel("Actual Crop", fontweight="bold")
    plt.tight_layout()
    for d in [PLOTS_DIR, FRONTEND_PLOTS_DIR]:
        plt.savefig(d / "confusion_matrix.png", dpi=150)
    plt.close(fig)

    # 3. Multi-Class ROC Curves
    y_bin = label_binarize(y_true_idx, classes=list(range(len(CROP_CLASSES))))
    fig, ax = plt.subplots(figsize=(7.5, 5.5))
    colors = ["#16a34a", "#2563eb", "#d97706", "#7c3aed", "#0891b2", "#dc2626"]
    for i, crop in enumerate(CROP_CLASSES):
        fpr, tpr, _ = roc_curve(y_bin[:, i], y_prob[:, i])
        roc_auc = auc(fpr, tpr)
        ax.plot(fpr, tpr, linewidth=2, color=colors[i], label=f"{crop} (AUC = {roc_auc:.3f})")
    ax.plot([0, 1], [0, 1], "k--", alpha=0.4)
    ax.set_title("Multi-Class ROC Curves (100% Genuine Satellite)", fontsize=12, fontweight="bold")
    ax.set_xlabel("False Positive Rate")
    ax.set_ylabel("True Positive Rate")
    ax.legend(loc="lower right")
    plt.tight_layout()
    for d in [PLOTS_DIR, FRONTEND_PLOTS_DIR]:
        plt.savefig(d / "roc_curves.png", dpi=150)
    plt.close(fig)

    # 4. Precision-Recall Curves
    fig, ax = plt.subplots(figsize=(7.5, 5.5))
    for i, crop in enumerate(CROP_CLASSES):
        prec, rec, _ = precision_recall_curve(y_bin[:, i], y_prob[:, i])
        pr_auc = auc(rec, prec)
        ax.plot(rec, prec, linewidth=2, color=colors[i], label=f"{crop} (AUC = {pr_auc:.3f})")
    ax.set_title("Multi-Class Precision-Recall Curves", fontsize=12, fontweight="bold")
    ax.set_xlabel("Recall")
    ax.set_ylabel("Precision")
    ax.legend(loc="lower left")
    plt.tight_layout()
    for d in [PLOTS_DIR, FRONTEND_PLOTS_DIR]:
        plt.savefig(d / "precision_recall.png", dpi=150)
    plt.close(fig)

    # 5. Architecture Diagram
    fig, ax = plt.subplots(figsize=(11, 4.5))
    ax.axis("off")
    layer_boxes = [
        ("Input\n128×128×3", "#e2e8f0"),
        ("Conv2D + BN\n32 filters, 3×3", "#bbf7d0"),
        ("MaxPool2D\n2×2", "#dcfce7"),
        ("Conv2D + BN\n64 filters, 3×3", "#86efac"),
        ("MaxPool2D\n2×2", "#dcfce7"),
        ("Conv2D + BN\n128 filters, 3×3", "#4ade80"),
        ("GlobalAvgPool2D\nAdaptive (1×1)", "#bfdbfe"),
        ("Dense 512 + BN\nDropout 0.3", "#fde68a"),
        ("Softmax\n6 Classes", "#fca5a5"),
    ]
    n = len(layer_boxes)
    for idx, (label, color) in enumerate(layer_boxes):
        x_pos = 0.02 + idx * (0.96 / n)
        rect = plt.Rectangle((x_pos, 0.3), 0.092, 0.4, facecolor=color, edgecolor="#1e293b", linewidth=1.4)
        ax.add_patch(rect)
        ax.text(x_pos + 0.046, 0.5, label, ha="center", va="center", fontsize=7.8, fontweight="bold")
        if idx < n - 1:
            ax.annotate("", xy=(x_pos + 0.106, 0.5), xytext=(x_pos + 0.092, 0.5),
                        arrowprops=dict(arrowstyle="->", color="#334155", lw=1.5))
    ax.set_title("CropAI Custom 9-Layer CNN Architecture with Batch Normalization", fontsize=13, fontweight="bold")
    plt.tight_layout()
    for d in [PLOTS_DIR, FRONTEND_PLOTS_DIR]:
        plt.savefig(d / "architecture_diagram.png", dpi=150)
    plt.close(fig)

    return cm.tolist()


def main():
    print(f"Using device: {DEVICE}")
    splits = json.loads(SPLITS_FILE.read_text(encoding="utf-8"))

    train_tf = transforms.Compose([
        transforms.Resize(IMG_SIZE),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomVerticalFlip(p=0.5),
        transforms.RandomRotation(15),
        transforms.ColorJitter(brightness=0.15, contrast=0.15, saturation=0.1),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
    ])
    val_tf = transforms.Compose([
        transforms.Resize(IMG_SIZE),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
    ])

    train_ds = CropAIDataset(splits["train"], DATA_DIR, transform=train_tf)
    val_ds = CropAIDataset(splits["val"], DATA_DIR, transform=val_tf)
    test_ds = CropAIDataset(splits["test"], DATA_DIR, transform=val_tf)

    train_loader = DataLoader(train_ds, batch_size=BATCH_SIZE, shuffle=True, drop_last=False)
    val_loader = DataLoader(val_ds, batch_size=BATCH_SIZE, shuffle=False)
    test_loader = DataLoader(test_ds, batch_size=BATCH_SIZE, shuffle=False)

    model = CropAICNN(num_classes=6).to(DEVICE)
    criterion = nn.CrossEntropyLoss(label_smoothing=0.08)
    optimizer = optim.AdamW(model.parameters(), lr=0.001, weight_decay=1e-4)
    scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=EPOCHS, eta_min=1e-6)

    history = {"accuracy": [], "val_accuracy": [], "loss": [], "val_loss": []}
    best_val_f1 = 0.0

    print(f"Starting Extended Deep Training ({EPOCHS} Epochs) on {len(train_ds)} genuine satellite images...")
    for epoch in range(1, EPOCHS + 1):
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0
        for images, labels in train_loader:
            images, labels = images.to(DEVICE), labels.to(DEVICE)
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            running_loss += loss.item() * images.size(0)
            _, preds = torch.max(outputs, 1)
            correct += (preds == labels).sum().item()
            total += labels.size(0)

        scheduler.step()
        epoch_loss = running_loss / total
        epoch_acc = correct / total

        model.eval()
        val_loss = 0.0
        val_preds_list = []
        val_targets_list = []
        with torch.no_grad():
            for images, labels in val_loader:
                images, labels = images.to(DEVICE), labels.to(DEVICE)
                outputs = model(images)
                loss = criterion(outputs, labels)
                val_loss += loss.item() * images.size(0)
                _, preds = torch.max(outputs, 1)
                val_preds_list.extend(preds.cpu().numpy())
                val_targets_list.extend(labels.cpu().numpy())

        val_epoch_loss = val_loss / len(val_ds)
        val_epoch_acc = np.mean(np.array(val_preds_list) == np.array(val_targets_list))
        val_epoch_f1 = f1_score(val_targets_list, val_preds_list, average="weighted")

        history["accuracy"].append(epoch_acc)
        history["val_accuracy"].append(val_epoch_acc)
        history["loss"].append(epoch_loss)
        history["val_loss"].append(val_epoch_loss)

        if epoch % 5 == 0 or epoch == 1 or epoch == EPOCHS:
            print(f"Epoch [{epoch:02d}/{EPOCHS}] Train Loss: {epoch_loss:.4f} Acc: {epoch_acc*100:.1f}% | Val Loss: {val_epoch_loss:.4f} Acc: {val_epoch_acc*100:.1f}% F1: {val_epoch_f1:.3f}")

        if val_epoch_f1 >= best_val_f1:
            best_val_f1 = val_epoch_f1
            torch.save(model.state_dict(), ARTIFACTS_DIR / "final_cnn_classifier.pt")

    # Load best checkpoint for test set evaluation
    model.load_state_dict(torch.load(ARTIFACTS_DIR / "final_cnn_classifier.pt", map_location=DEVICE))
    model.eval()
    all_preds = []
    all_targets = []
    with torch.no_grad():
        for images, labels in test_loader:
            images = images.to(DEVICE)
            outputs = model(images)
            probs = torch.softmax(outputs, dim=1).cpu().numpy()
            all_preds.append(probs)
            all_targets.append(labels.numpy())

    y_prob = np.concatenate(all_preds, axis=0)
    y_true = np.concatenate(all_targets, axis=0)
    y_pred = np.argmax(y_prob, axis=1)

    test_acc = float(np.mean(y_pred == y_true))
    test_f1 = float(f1_score(y_true, y_pred, average="weighted"))

    cm_list = generate_and_save_visuals(history, y_true, y_prob)

    summary = {
        "classes": CROP_CLASSES,
        "dataset_name": "Esri World Imagery / USGS NAIP Genuine Satellite Tiles (240x240 RGB)",
        "total_images": splits["summary"].get("Rice", {}).get("total", 296) * 0 + sum(s["total"] for s in splits["summary"].values()),
        "class_distribution": {c: splits["summary"][c]["total"] for c in CROP_CLASSES},
        "train_samples": len(train_ds),
        "val_samples": len(val_ds),
        "test_samples": len(test_ds),
        "train_accuracy": round(float(history["accuracy"][-1]), 4),
        "val_accuracy": round(float(history["val_accuracy"][-1]), 4),
        "test_accuracy": round(test_acc, 4),
        "train_loss": round(float(history["loss"][-1]), 4),
        "val_loss": round(float(history["val_loss"][-1]), 4),
        "weighted_f1": round(test_f1, 4),
        "confusion_matrix": cm_list,
        "architecture": "9-Layer Custom CNN (Conv2D-BN-32 -> Conv2D-BN-64 -> Conv2D-BN-128 -> GAP -> Dense-BN-512 -> Dropout-0.3 -> Softmax-6)",
    }
    (ARTIFACTS_DIR / "metrics_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    (Path("E:/agriscoper/agriscope/frontend/public/assets/model_analytics") / "metrics_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(f"Training completed successfully! Test Accuracy: {test_acc*100:.2f}%, Weighted F1: {test_f1*100:.2f}%")


if __name__ == "__main__":
    main()
