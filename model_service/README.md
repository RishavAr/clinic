# Oral cancer inference service (EfficientNet-B4)

FastAPI server that runs the **same inference path** as `predict_image(...)` in `Oral_Cancer_Detection_Complete (1).ipynb`.

## Setup

On macOS with Homebrew you usually have **`python3`** / **`pip3`** only (no `python` / `pip` on `PATH` until a venv is activated).

```bash
cd model_service
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
python -m pip install -r requirements.txt
```

Without activating the venv, use the interpreter inside it:

```bash
cd model_service
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
```

Copy **`oral_cancer_efficientnet_final.pth`** into `weights/` (or set `WEIGHTS_PATH`).

### Where is the `.pth` file? (Colab)

The notebook **does not contain** the weights. **Step 17** creates `oral_cancer_efficientnet_final.pth` on the Colab machine (under `/content/`) **only after** training finishes. That runtime is **temporary**: if you never downloaded the file, it is gone.

**To get the file:**

1. Open your notebook in [Colab](https://colab.research.google.com/drive/10lJH2sp0hDietnx0TxefXRjYTUWXXrAa) (or your copy).
2. **Runtime → Run all** and wait until **Step 17** prints `MODEL SAVED` (training can take hours on GPU).
3. In Colab, open the **Files** panel (folder icon on the left) → find **`oral_cancer_efficientnet_final.pth`** → right‑click → **Download**.
4. Move the downloaded file to `model_service/weights/oral_cancer_efficientnet_final.pth` on your Mac.

**Optional (avoid losing it again):** add a cell after the save that mounts Drive and copies the file, e.g. `shutil.copy('oral_cancer_efficientnet_final.pth', '/content/drive/MyDrive/')` after connecting Google Drive.

If you **never completed training**, there is no checkpoint to find — you must run the notebook through Step 17 first.

Optional: place a sample image at `tests/fixtures/sample.jpg` for parity tests.

## Run

With the venv **activated** (`source .venv/bin/activate`):

```bash
cd model_service
export WEIGHTS_PATH="$(pwd)/weights/oral_cancer_efficientnet_final.pth"   # optional if default path
python -m uvicorn app:app --host 0.0.0.0 --port 8000
```

Without activating (always works if `.venv` exists):

```bash
cd model_service
.venv/bin/python -m uvicorn app:app --host 0.0.0.0 --port 8000
```

- `GET /health` — liveness
- `POST /predict` — multipart field **`image`** (png/jpeg), optional **`caseId`**

## Wire to OralScreen (Next.js)

In the monorepo `.env`:

```bash
INFERENCE_API_URL=http://127.0.0.1:8000/predict
```

The existing `ExternalHttpInferenceProvider` posts multipart `image` + `caseId` and parses the JSON (see `lib/inference/parse-external-response.ts`).

## Tests

```bash
export WEIGHTS_PATH=/absolute/path/to/oral_cancer_efficientnet_final.pth
export SAMPLE_IMAGE_PATH=/absolute/path/to/sample.jpg
.venv/bin/python -m pytest
```

Local script (HTTP server must be running unless `--direct-only`):

```bash
.venv/bin/python scripts/run_parity_local.py
.venv/bin/python scripts/run_parity_local.py --direct-only
```

## Notebook traceability

See [../docs/model-service-notebook-map.md](../docs/model-service-notebook-map.md).
