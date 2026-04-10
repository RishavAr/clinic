Place at least one **PNG or JPEG** oral image here for regression tests, e.g. `sample.jpg`.

Tests read `SAMPLE_IMAGE_PATH` or default to `tests/fixtures/sample.jpg`.

The parity test compares:

1. `predict_image_path(...)` (notebook-equivalent pipeline in `predict.py`)
2. `POST /predict` on the FastAPI app with the same file
