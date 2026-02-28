from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import cv2
import json
import logging
import os
import uvicorn

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)

# Robustly locate haarcascade file
cascade_name = 'haarcascade_frontalface_default.xml'
# Try local first, then venv site-packages
possible_paths = [
    cascade_name,
    os.path.join(os.path.dirname(__file__), 'venv', 'Lib', 'site-packages', 'cv2', 'data', cascade_name),
    os.path.join(os.path.dirname(__file__), 'venv', 'lib', 'site-packages', 'cv2', 'data', cascade_name)
]

cascade_path = None
for p in possible_paths:
    if os.path.exists(p):
        cascade_path = p
        break

if not cascade_path:
    # Final fallback attempt using cv2.data (though it failed earlier)
    try:
        cascade_path = cv2.data.haarcascades + cascade_name
    except:
        pass

face_cascade = cv2.CascadeClassifier(cascade_path)
if face_cascade.empty():
    logging.error(f"Error: Could not load cascade classifier from {cascade_path}")

# LBPH Face Recognizer
recognizer = cv2.face.LBPHFaceRecognizer_create()
MODEL_PATH = "face_model.yml"
LABEL_MAP_PATH = "label_map.json"

def get_label_map():
    if os.path.exists(LABEL_MAP_PATH):
        try:
            with open(LABEL_MAP_PATH, "r") as f:
                return json.load(f)
        except:
            return {}
    return {}

def save_label_map(label_map):
    with open(LABEL_MAP_PATH, "w") as f:
        json.dump(label_map, f)

if os.path.exists(MODEL_PATH):
    try:
        recognizer.read(MODEL_PATH)
    except Exception as e:
        logging.error(f"Error loading model: {e}")

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "IDentify Pure OpenCV AI is running."}

@app.post("/train")
async def train(files: list[UploadFile] = File(...), student_id: str = Form(...)):
    label_map = get_label_map()
    
    if student_id not in label_map:
        new_label = len(label_map) + 1
        label_map[student_id] = new_label
        save_label_map(label_map)
    
    label = label_map[student_id]
    faces = []
    labels = []
    
    for file in files:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            continue
            
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        detected_faces = face_cascade.detectMultiScale(gray, 1.1, 4)
        
        for (x, y, w, h) in detected_faces:
            face_roi = gray[y:y+h, x:x+w]
            face_roi = cv2.resize(face_roi, (200, 200))
            faces.append(face_roi)
            labels.append(label)
            break # Use first face
                
    if len(faces) == 0:
        return {"error": "No faces detected in images."}
        
    if os.path.exists(MODEL_PATH):
        recognizer.update(faces, np.array(labels))
    else:
        recognizer.train(faces, np.array(labels))
        
    recognizer.write(MODEL_PATH)
    return {"encoding": [label]}

@app.post("/recognize")
async def recognize(file: UploadFile = File(...)):
    if not os.path.exists(MODEL_PATH):
        return {"recognized": [], "error": "Model not trained yet."}
        
    label_map = get_label_map()
    inv_label_map = {v: k for k, v in label_map.items()}
    
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if img is None:
        return {"error": "Invalid image"}
        
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    detected_faces = face_cascade.detectMultiScale(gray, 1.1, 4)
    
    recognized_faces = []
    
    for (x, y, w, h) in detected_faces:
        face_roi = gray[y:y+h, x:x+w]
        face_roi = cv2.resize(face_roi, (200, 200))
        
        label, confidence = recognizer.predict(face_roi)
        
        if confidence < 55:  # Stricter LBPH distance threshold to prevent false positives
            student_id = inv_label_map.get(label, "unknown")
            recognized_faces.append({
                "student_id": student_id,
                "distance": float(confidence)
            })
        else:
            recognized_faces.append({
                "student_id": "unknown",
                "distance": float(confidence)
            })
                
    return {"recognized": recognized_faces}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)


