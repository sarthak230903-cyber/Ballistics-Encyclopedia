"""
precompute_py_embeddings.py
Extracts PIL-based visual features for all 34 gun images and saves
them to data/gun-embeddings-py.json

Run: python scripts/precompute_py_embeddings.py
"""

import json
import numpy as np
from PIL import Image
import os
from pathlib import Path

ROOT = Path(__file__).parent.parent

FOLDER_TO_ID = {
    "Assault Rifles/AK-47 assault rifle": "ak-47",
    "Assault Rifles/AR-15 rifle": "ar-15",
    "Assault Rifles/FAMAS assault rifle": "famas",
    "Assault Rifles/HK416 assault rifle": "hk416",
    "Assault Rifles/Heckler & Koch G36": "g36",
    "Assault Rifles/M16A4 rifle": "m16a4",
    "Assault Rifles/M4A1 carbine": "m4a1",
    "Assault Rifles/SCAR-H battle rifle": "scar-h",
    "Assault Rifles/SCAR-L assault rifle": "scar-l",
    "Assault Rifles/Steyr AUG": "aug",
    "Pistols/Beretta M9 pistol": "beretta-m9",
    "Pistols/CZ 75 pistol": "cz-75",
    "Pistols/Colt M1911 pistol": "colt-m1911",
    "Pistols/Desert Eagle pistol": "desert-eagle",
    "Pistols/Glock 17 pistol": "glock-17",
    "Pistols/Glock 19 pistol": "glock-19",
    "Pistols/Makarov PM pistol": "makarov-pm",
    "Pistols/SIG P320 pistol": "sig-p320",
    "Pistols/Smith & Wesson M&P 2.0 pistol": "sw-mp-20",
    "Pistols/Walther PPK pistol": "walther-ppk",
    "Shotguns/Benelli M4 shotgun": "benelli-m4",
    "Shotguns/Mossberg 500 shotgun": "mossberg-500",
    "Shotguns/Remington 870 shotgun": "remington-870",
    "Shotguns/SPAS-12 shotgun": "spas-12",
    "SMGs/FN P90 submachine gun": "p90",
    "SMGs/Kriss Vector submachine gun": "kriss-vector",
    "SMGs/MP5 submachine gun": "mp5",
    "SMGs/MP7 submachine gun": "mp7",
    "SMGs/UZI submachine gun": "uzi",
    "Sniper Rifles/AWM sniper rifle": "awm",
    "Sniper Rifles/Barrett M82 sniper rifle": "barrett-m82",
    "Sniper Rifles/CheyTac M200 Intervention sniper rifle": "cheytac-m200",
    "Sniper Rifles/Dragunov SVD sniper rifle": "dragunov-svd",
    "Sniper Rifles/Remington 700 sniper rifle": "remington-700",
}


def extract_features(pil_img: Image.Image) -> np.ndarray:
    """Extract a compact, robust visual feature vector (296-dim, L2 normalized)."""
    img = pil_img.convert("RGB").resize((128, 128), Image.LANCZOS)
    pixels = np.array(img, dtype=np.float32) / 255.0

    features = []

    # 1. Per-channel color histogram (32 bins × 3 channels = 96 dims)
    for c in range(3):
        hist, _ = np.histogram(pixels[:, :, c], bins=32, range=(0, 1))
        hist = hist.astype(np.float32)
        features.append(hist / (hist.sum() + 1e-8))

    # 2. 8×8 spatial color grid, mean per channel (8*8*3 = 192 dims)
    h, w = pixels.shape[:2]
    gh, gw = h // 8, w // 8
    for i in range(8):
        for j in range(8):
            cell = pixels[i * gh:(i + 1) * gh, j * gw:(j + 1) * gw]
            features.append(cell.mean(axis=(0, 1)))

    # 3. Grayscale statistics (8 dims)
    gray = pixels.mean(axis=2)
    features.append(np.array([
        gray.mean(), gray.std(),
        np.percentile(gray, 10), np.percentile(gray, 25),
        np.percentile(gray, 75), np.percentile(gray, 90),
        gray.max(), gray.min(),
    ], dtype=np.float32))

    feat = np.concatenate([f.flatten() for f in features])
    norm = np.linalg.norm(feat)
    return (feat / (norm + 1e-8)).tolist()


def main():
    images_dir = ROOT / "data" / "firearm_images_classified"
    out_path = ROOT / "data" / "gun-embeddings-py.json"

    results = []
    for folder_key, gun_id in FOLDER_TO_ID.items():
        parts = folder_key.split("/")
        img_dir = images_dir / parts[0] / "/".join(parts[1:])
        if not img_dir.exists():
            print(f"⚠️  Missing: {img_dir}")
            continue

        files = sorted([f for f in img_dir.iterdir()
                        if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}])
        if not files:
            print(f"⚠️  No images in: {img_dir}")
            continue

        img_path = files[0]
        rel_path = str(img_path.relative_to(ROOT)).replace("\\", "/")
        print(f"[*] {gun_id}  ({img_path.name})", end=" ... ")

        try:
            img = Image.open(img_path)
            emb = extract_features(img)
            results.append({"id": gun_id, "imagePath": rel_path, "embedding": emb})
            print(f"OK  ({len(emb)}-dim)")
        except Exception as e:
            print(f"ERR  {e}")

    out_path.write_text(json.dumps(results))
    print(f"\nDone! Saved {len(results)} embeddings -> {out_path}")


if __name__ == "__main__":
    main()
