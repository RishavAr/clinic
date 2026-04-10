"""
Oral cancer classifier architecture — extracted from notebook cell "Step 9: Define EfficientNet Model".

Source: Oral_Cancer_Detection_Complete (1).ipynb — class OralCancerEfficientNet
- Base: torchvision.models.efficientnet_b4 (ImageNet weights for structure only at build time)
- Head: Dropout(0.5) → Linear(num_features, 512) → ReLU → Dropout(0.4) → Linear(512, 256) → ReLU
        → Dropout(0.3) → Linear(256, 1) → Sigmoid
- Early layers frozen same as notebook: all parameters except the last 30 are requires_grad=False
"""

from __future__ import annotations

import torch
import torch.nn as nn
from torchvision import models


class OralCancerEfficientNet(nn.Module):
    """EfficientNet-B4 for oral cancer detection (binary, sigmoid output)."""

    def __init__(self) -> None:
        super().__init__()
        self.base_model = models.efficientnet_b4(weights=None)

        for param in list(self.base_model.parameters())[:-30]:
            param.requires_grad = False

        num_features = self.base_model.classifier[1].in_features
        self.base_model.classifier = nn.Sequential(
            nn.Dropout(0.5),
            nn.Linear(num_features, 512),
            nn.ReLU(),
            nn.Dropout(0.4),
            nn.Linear(512, 256),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(256, 1),
            nn.Sigmoid(),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.base_model(x)


def build_model() -> OralCancerEfficientNet:
    return OralCancerEfficientNet()
