import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import sklearn
from sklearn.linear_model import LogisticRegression
import numpy as np

app = FastAPI(title="FIFA World Cup 2026 Prediction Analyzer API")

# Configure CORS to allow communication from the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock model trained for demonstration
# Feature columns: [team_1_rank, team_2_rank, team_1_home_advantage]
# Target: 0 (Team 1 Wins), 1 (Draw), 2 (Team 2 Wins)
X_train = np.array([
    [1, 10, 1], # high rank vs lower rank with home advantage -> Team 1 Wins
    [15, 2, 0], # lower rank vs high rank -> Team 2 Wins
    [5, 6, 0],  # similar rank -> Draw
    [20, 25, 1],# similar rank, home advantage -> Team 1 Wins
    [8, 7, 0],  # similar rank -> Draw
    [30, 5, 0], # very low rank vs high rank -> Team 2 Wins
])
y_train = np.array([0, 2, 1, 0, 1, 2])

model = LogisticRegression(random_state=42)
model.fit(X_train, y_train)

class PredictionRequest(BaseModel):
    team_1_name: str
    team_2_name: str
    team_1_rank: int
    team_2_rank: int
    team_1_home_advantage: bool

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "message": "FIFAWC26 Prediction Analyzer API is fully operational",
        "versions": {
            "python": sys.version.split(" ")[0],
            "pandas": pd.__version__,
            "scikit-learn": sklearn.__version__
        }
    }

@app.post("/api/predict")
def predict_match(request: PredictionRequest):
    # Construct input dataframe using pandas
    input_data = pd.DataFrame([{
        "team_1_rank": request.team_1_rank,
        "team_2_rank": request.team_2_rank,
        "team_1_home_advantage": 1 if request.team_1_home_advantage else 0
    }])
    
    # Predict using the trained scikit-learn model
    features = input_data[["team_1_rank", "team_2_rank", "team_1_home_advantage"]].values
    prediction_idx = int(model.predict(features)[0])
    probabilities = model.predict_proba(features)[0]
    
    outcomes = ["Wins", "Draw", "Wins"]
    winner = request.team_1_name if prediction_idx == 0 else (request.team_2_name if prediction_idx == 2 else "Draw")
    
    result_text = f"{request.team_1_name} Wins" if prediction_idx == 0 else (f"{request.team_2_name} Wins" if prediction_idx == 2 else "Match Ends in a Draw")
    
    return {
        "team_1": request.team_1_name,
        "team_2": request.team_2_name,
        "prediction": result_text,
        "probabilities": {
            request.team_1_name: round(probabilities[0] * 100, 2),
            "Draw": round(probabilities[1] * 100, 2),
            request.team_2_name: round(probabilities[2] * 100, 2)
        }
    }
