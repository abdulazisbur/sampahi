"""Quick test training script 	6 runs 1 epoch on CPU to validate dataset and pipeline."""
from ultralytics import YOLO
import os


BASE = os.path.dirname(os.path.abspath(__file__))
MODEL = os.path.join(BASE, 'yolov8n.pt')
DATA = os.path.join(BASE, 'dataset', 'GARBAGE CLASSIFICATION', 'data.yaml')


def quick_train():
    print('Starting quick 1-epoch training (CPU) to validate dataset...')
    model = YOLO(MODEL)
    model.train(
        data=DATA,
        epochs=1,
        imgsz=640,
        batch=8,
        name='sampahisasi_quick',
        project=os.path.join(BASE, 'runs'),
        exist_ok=True,
        device='cpu',
        workers=2
    )
    print('Quick training finished.')


if __name__ == '__main__':
    quick_train()
