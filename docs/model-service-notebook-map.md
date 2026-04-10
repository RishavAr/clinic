# Notebook → `model_service/` mapping

Source notebook: **Oral_Cancer_Detection_Complete (1).ipynb** (Colab / local).

| Notebook location | File | Notes |
|-------------------|------|--------|
| Hyperparameters cell: `IMG_SIZE = 224`, `CANCER_THRESHOLD = 0.35` | `preprocess.py` (`IMG_SIZE`), `predict.py` (`CANCER_THRESHOLD`) | Threshold can be overridden from checkpoint `threshold` key if present |
| Cell: `val_transform` (`Resize(224)`, `ToTensor`, `Normalize(mean=[0.485,...], std=[0.229,...])`) | `preprocess.py` (`val_transform`, `preprocess_pil_rgb`, `preprocess_bytes`) | No augmentation |
| Cell: class `OralCancerEfficientNet` | `model.py` | Same EfficientNet-B4 backbone, frozen early layers (all but last 30 params), same classifier head with final `Sigmoid` |
| Cell: `def predict_image(image_path, model, threshold=CANCER_THRESHOLD)` | `predict.py` (`predict_image_path`, `predict_from_tensor`, `predict_image_bytes`, `_risk_and_recommendation`) | Same `Image.open(...).convert('RGB')`, same tensor path, same `output.item()` as confidence, same `CANCER` / `NON-CANCER` rule, same risk/recommendation bands (0.7 / 0.4 / 0.2) |
| Cell: `torch.save({ 'model_state_dict', 'threshold', ... }, 'oral_cancer_efficientnet_final.pth')` | `predict.py` (`load_model_from_checkpoint`, `threshold_from_checkpoint`) | Loads `model_state_dict`; optional `threshold` from checkpoint |
| (new) HTTP surface | `app.py` | FastAPI `POST /predict`; maps bytes → `predict_image_bytes` |

**Not** copied into the service (inference-only scope):

- Dataset download / Kaggle, training loop, `train_transform`, focal loss, optimizers, metrics, plotting.

**API field mapping (vs notebook dict):**

| Notebook `predict_image` return | FastAPI JSON |
|--------------------------------|--------------|
| `prediction` | `prediction` |
| `confidence` | `confidence` and `rawScore` (same float as notebook) |
| `threshold` | `threshold` |
| `recommendation` | `recommendation` and `explanation` (duplicate for OralScreen UI) |
| `risk_level` | `risk_level` |
| — | `predictionLabel` (`refer` if CANCER, `normal` if NON-CANCER) for dashboard enum |
| — | `modelVersion` (env `ORAL_MODEL_VERSION` or default string) |
