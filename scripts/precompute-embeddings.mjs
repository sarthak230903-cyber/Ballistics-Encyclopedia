/**
 * precompute-embeddings.mjs
 *
 * Reads all firearm images, extracts MobileNet embeddings via
 * raw Uint8Array pixel buffer (Node-safe), saves to public/gun-embeddings.json
 *
 * Run: node scripts/precompute-embeddings.mjs
 */

import { createCanvas, loadImage } from "canvas";
import * as tf from "@tensorflow/tfjs";
import * as mobilenet from "@tensorflow-models/mobilenet";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const IMAGES_DIR = path.join(ROOT, "data", "firearm_images_classified");
const OUT_FILE = path.join(ROOT, "public", "gun-embeddings.json");
const PUBLIC_GUN_IMAGES = path.join(ROOT, "public", "gun-images");

const FOLDER_TO_ID = {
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
};

/**
 * Load image from disk and convert to [1,224,224,3] float32 tensor
 * normalized to [-1, 1] (MobileNet expected input)
 * Uses raw canvas pixel buffer — no tf.browser APIs needed
 */
async function imageFileToTensor(imgPath) {
  const img = await loadImage(imgPath);
  const canvas = createCanvas(224, 224);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, 224, 224);

  // getRawData gives Buffer of RGBA pixels (4 bytes per pixel)
  const rawData = ctx.getImageData(0, 0, 224, 224);
  const rgba = rawData.data; // Uint8ClampedArray [R,G,B,A, R,G,B,A, ...]

  // Build Float32Array of RGB (drop alpha), normalize to [-1,1]
  const numPixels = 224 * 224;
  const rgb = new Float32Array(numPixels * 3);
  for (let i = 0; i < numPixels; i++) {
    rgb[i * 3 + 0] = rgba[i * 4 + 0] / 127.5 - 1; // R
    rgb[i * 3 + 1] = rgba[i * 4 + 1] / 127.5 - 1; // G
    rgb[i * 3 + 2] = rgba[i * 4 + 2] / 127.5 - 1; // B
  }

  // Create tensor [1, 224, 224, 3]
  return tf.tensor4d(rgb, [1, 224, 224, 3]);
}

/** L2-normalize an array */
function l2Normalize(arr) {
  const norm = Math.sqrt(arr.reduce((s, v) => s + v * v, 0));
  return arr.map((v) => v / (norm + 1e-8));
}

async function main() {
  fs.mkdirSync(PUBLIC_GUN_IMAGES, { recursive: true });

  console.log("⏳ Loading MobileNet v2...");
  const model = await mobilenet.load({ version: 2, alpha: 1.0 });
  console.log("✅ Model loaded\n");

  const results = [];

  for (const [folderKey, gunId] of Object.entries(FOLDER_TO_ID)) {
    const parts = folderKey.split("/");
    const category = parts[0];
    const gunFolder = parts.slice(1).join("/");
    const folderPath = path.join(IMAGES_DIR, category, gunFolder);

    if (!fs.existsSync(folderPath)) {
      console.warn(`⚠️  Missing folder: ${folderPath}`);
      continue;
    }

    const files = fs
      .readdirSync(folderPath)
      .filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f))
      .sort();

    if (files.length === 0) {
      console.warn(`⚠️  No images in: ${folderPath}`);
      continue;
    }

    for (const file of files) {
      const imgPath = path.join(folderPath, file);
      const ext = path.extname(file).toLowerCase();
      const publicName = `${gunId}${ext}`;
      const publicDest = path.join(PUBLIC_GUN_IMAGES, publicName);

      // Copy to public/
      fs.copyFileSync(imgPath, publicDest);
      process.stdout.write(`🔍 ${gunId}... `);

      try {
        const tensor = await imageFileToTensor(imgPath);

        // model.infer(tensor, true) → embedding layer output (1280-dim for MobileNetV2)
        const embTensor = model.infer(tensor, true);
        const embData = await embTensor.data();
        tensor.dispose();
        embTensor.dispose();

        const embedding = l2Normalize(Array.from(embData));
        console.log(`✓ (${embedding.length}-dim)`);

        results.push({
          id: gunId,
          publicImage: `/gun-images/${publicName}`,
          embedding,
        });
      } catch (err) {
        console.log(`✗ ERROR: ${err.message}`);
      }
    }
  }

  fs.writeFileSync(OUT_FILE, JSON.stringify(results));
  console.log(`\n🎉 Done! Saved ${results.length} embeddings → public/gun-embeddings.json`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
