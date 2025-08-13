# Face-api.js 모델 다운로드 스크립트
$models = @(
    "face_expression_model-weights_manifest.json",
    "face_expression_model-shard1",
    "face_landmark_68_model-weights_manifest.json", 
    "face_landmark_68_model-shard1",
    "face_recognition_model-weights_manifest.json",
    "face_recognition_model-shard1",
    "face_recognition_model-shard2",
    "tiny_face_detector_model-weights_manifest.json",
    "tiny_face_detector_model-shard1"
)

$baseUrl = "https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights"

foreach ($model in $models) {
    Write-Host "Downloading $model..."
    Invoke-WebRequest -Uri "$baseUrl/$model" -OutFile $model
}

Write-Host "All models downloaded successfully!"