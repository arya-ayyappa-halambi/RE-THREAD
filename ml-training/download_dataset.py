from roboflow import Roboflow

print("Connecting to Roboflow...")
rf = Roboflow(api_key="yp77AqXhErUl4CAng27B")
project = rf.workspace("h-r-arya-ayyappa-halambi").project("clothing-defect-detection-qhcrs-b76fn")
version = project.version(1)
print("Downloading dataset in yolov8 format...")
dataset = version.download("yolov8")
print("Dataset downloaded successfully to:", dataset.location)
