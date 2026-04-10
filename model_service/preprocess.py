"""
Image preprocessing — extracted from notebook cell defining val_transform (validation / inference).

Source: Oral_Cancer_Detection_Complete (1).ipynb
  val_transform = transforms.Compose([
      transforms.Resize((IMG_SIZE, IMG_SIZE)),   # IMG_SIZE = 224
      transforms.ToTensor(),
      transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
  ])

No training augmentations are applied here.
"""

from __future__ import annotations

from PIL import Image
import torch
from torchvision import transforms

IMG_SIZE = 224

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]

val_transform = transforms.Compose(
    [
        transforms.Resize((IMG_SIZE, IMG_SIZE)),
        transforms.ToTensor(),
        transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
    ]
)


def preprocess_pil_rgb(image: Image.Image) -> torch.Tensor:
    """RGB PIL image -> float tensor [1, 3, 224, 224] on CPU."""
    if image.mode != "RGB":
        image = image.convert("RGB")
    t = val_transform(image)
    return t.unsqueeze(0)


def preprocess_bytes(data: bytes) -> torch.Tensor:
    """Raw image bytes (png/jpeg) -> tensor [1, 3, 224, 224]."""
    from io import BytesIO

    img = Image.open(BytesIO(data))
    return preprocess_pil_rgb(img)
