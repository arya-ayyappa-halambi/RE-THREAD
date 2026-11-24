import os
import shutil
from ultralytics import YOLO

dataset_yaml = "/Users/aryaayyappahalambi/Desktop/RE-Thread/ml-training/Clothing-Defect-Detection-1/data.yaml"
models_dir = "/Users/aryaayyappahalambi/Desktop/RE-Thread/re-thread/public/models"
os.makedirs(models_dir, exist_ok=True)

print("--- 1. Loading YOLOv8n base model ---")
model = YOLO("yolov8n.pt")

print("--- 2. Starting training on Apple Silicon MPS ---")
# Train for 20 epochs on the defect dataset
results = model.train(
    data=dataset_yaml,
    epochs=20,
    imgsz=640,
    batch=16,
    device="mps",
    project="/Users/aryaayyappahalambi/Desktop/RE-Thread/ml-training/runs",
    name="garment_defect",
    exist_ok=True
)

print("--- 3. Training completed! Best model path: ---")
best_pt = "/Users/aryaayyappahalambi/Desktop/RE-Thread/ml-training/runs/garment_defect/weights/best.pt"
print(best_pt)

print("--- 4. Exporting to ONNX format ---")
best_model = YOLO(best_pt)
exported_onnx_path = best_model.export(format="onnx", simplify=True, dynamic=False, imgsz=640)
print(f"Exported ONNX model at: {exported_onnx_path}")

target_onnx = os.path.join(models_dir, "garment_defect_detector.onnx")
shutil.copyfile(exported_onnx_path, target_onnx)
print(f"SUCCESS! Target ONNX model installed at: {target_onnx}")
