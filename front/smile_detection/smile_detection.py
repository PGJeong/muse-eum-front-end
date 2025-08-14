import cv2
import os
import time

# 분류기 XML 경로 지정
face_cascade = cv2.CascadeClassifier('haarcascade_frontalface_default.xml')
smile_cascade = cv2.CascadeClassifier('haarcascade_smile.xml')

# 웹캠 열기
cap = cv2.VideoCapture(0)

save_dir = "smile_capture"
if not os.path.exists(save_dir):
    os.makedirs(save_dir)

def get_next_filename(save_dir):
    numbers = []
    for f in os.listdir(save_dir):
        if f.endswith('.jpg'):
            try:
                num = int(f.split('.')[0])
                numbers.append(num)
            except ValueError:
                continue
    next_num = max(numbers) + 1 if numbers else 1
    return os.path.join(save_dir, f'{next_num}.jpg')

last_capture_time = 0  # 마지막 사진 촬영 시각(초)
capture_interval = 3   # 촬영 허용 간격(초)

while True:
    ret, frame = cap.read()
    if not ret:
        break

    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, 1.3, 5)

    for (x, y, w, h) in faces:
        face_roi = gray[y:y+h, x:x+w]
        smiles = smile_cascade.detectMultiScale(face_roi, scaleFactor=1.7, minNeighbors=22)

        for (sx, sy, sw, sh) in smiles:
            cv2.rectangle(frame, (x+sx, y+sy), (x+sx+sw, y+sy+sh), (0, 255, 0), 2)
            cv2.putText(frame, 'Smile!', (x, y-10), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (36,255,12), 2)
            current_time = time.time()
            if current_time - last_capture_time >= capture_interval:
                # 사진 자동 저장 예시
                filename = get_next_filename(save_dir)
                cv2.imwrite(filename, frame)
                last_capture_time = current_time
    cv2.imshow('Smile Detector', frame)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
