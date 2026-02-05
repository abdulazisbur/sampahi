"""
YOLO Training Script for SampahIsasi
Trains YOLOv8 model for garbage classification
"""
from ultralytics import YOLO
import os

# Get the directory of this script
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(SCRIPT_DIR, "dataset", "GARBAGE CLASSIFICATION")

def train_model():
    """Train YOLOv8 model for garbage classification"""
    
    # Use YOLOv8 nano for faster training (can use 's', 'm', 'l', 'x' for larger models)
    model = YOLO('yolov8n.pt')
    
    # Train the model
    results = model.train(
        data=os.path.join(DATASET_PATH, 'data.yaml'),
        epochs=50,          # Number of epochs
        imgsz=640,          # Image size
        batch=16,           # Batch size (reduce if out of memory)
        name='sampahisasi', # Run name
        project=os.path.join(SCRIPT_DIR, 'runs'),  # Save to ML/runs
        exist_ok=True,      # Overwrite existing run
        patience=10,        # Early stopping patience
        device='cpu',       # CPU (ubah ke '0' jika ada GPU)
        workers=4,          # Number of workers
        verbose=True
    )
    
    print("\n" + "="*50)
    print("Training completed!")
    print(f"Best model saved to: {model.trainer.best}")
    print("="*50)
    
    return model

def export_model(model_path=None):
    """Export trained model to ONNX format for web deployment"""
    
    if model_path is None:
        # Use the best model from latest training
        model_path = os.path.join(SCRIPT_DIR, 'runs', 'sampahisasi', 'weights', 'best.pt')
    
    if not os.path.exists(model_path):
        print(f"Model not found at {model_path}")
        return None
    
    model = YOLO(model_path)
    
    # Export to ONNX (for browser with onnxruntime-web)
    onnx_path = model.export(format='onnx', simplify=True)
    print(f"ONNX model exported to: {onnx_path}")
    
    return onnx_path

if __name__ == '__main__':
    import sys
    
    if len(sys.argv) > 1 and sys.argv[1] == 'export':
        # Just export existing model
        export_model()
    else:
        # Train and export
        print("Starting YOLOv8 training for SampahIsasi...")
        print(f"Dataset: {DATASET_PATH}")
        print("-" * 50)
        
        model = train_model()
        
        # Export the trained model
        print("\nExporting model to ONNX...")
        export_model()
