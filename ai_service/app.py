"""
StudentPulse AI - Python AI/ML Microservice
Provides predictive skill modeling, feature importance ranking, and student cohort clustering.
"""

from flask import Flask, request, jsonify
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.cluster import KMeans
import os

app = Flask(__name__)

# Pre-train baseline explainable model
# Features: [skill_coverage_pct, avg_proficiency_match, roadmap_progress_pct, weekly_hours, assessments_completed]
# Target: placement_readiness_score (0 - 100)
X_train = np.array([
    [10, 20, 0, 4, 1],
    [30, 45, 15, 6, 2],
    [50, 60, 30, 8, 4],
    [70, 75, 55, 10, 6],
    [90, 85, 80, 14, 8],
    [100, 95, 95, 18, 10],
    [40, 50, 20, 5, 3],
    [60, 65, 45, 9, 5],
    [85, 88, 75, 12, 7],
    [95, 92, 90, 15, 9]
])

y_train = np.array([18, 32, 52, 71, 88, 97, 41, 62, 85, 94])

# Train Random Forest Regressor
rf_model = RandomForestRegressor(n_estimators=50, random_state=42)
rf_model.fit(X_train, y_train)

# Train KMeans for cohort clustering
kmeans_model = KMeans(n_clusters=3, random_state=42, n_init='auto')
kmeans_model.fit(X_train[:, :3]) # cluster on coverage, proficiency, roadmap

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "healthy",
        "service": "StudentPulse AI Python ML Microservice",
        "model": "RandomForestRegressor + KMeans Cohort Clustering",
        "framework": "Scikit-learn"
    }), 200

@app.route('/predict-readiness', methods=['POST'])
def predict_readiness():
    try:
        data = request.get_json() or {}
        coverage = float(data.get('skillCoverage', 0))
        proficiency = float(data.get('proficiencyMatch', 0))
        roadmap = float(data.get('roadmapProgress', 0))
        hours = float(data.get('weeklyHours', 10))
        assessments = float(data.get('assessmentsCount', 1))

        input_features = np.array([[coverage, proficiency, roadmap, hours, assessments]])
        predicted_score = float(rf_model.predict(input_features)[0])
        predicted_score = max(0.0, min(100.0, round(predicted_score, 1)))

        # Feature importances
        feature_names = ['Skill Coverage', 'Proficiency Match', 'Roadmap Progress', 'Weekly Study Hours', 'Assessments Count']
        importances = dict(zip(feature_names, [round(float(x) * 100, 1) for x in rf_model.feature_importances_]))

        # Cohort Cluster
        cluster_id = int(kmeans_model.predict([[coverage, proficiency, roadmap]])[0])
        cluster_names = {
            0: "Foundation Starter (Focus on Mandatory Skills)",
            1: "Industry Qualified (Ready for Mock Interviews)",
            2: "Core Competency Builder (Accelerate Roadmap Execution)"
        }

        return jsonify({
            "success": True,
            "predictedReadinessScore": predicted_score,
            "cohortCluster": cluster_names.get(cluster_id, "Active Learner"),
            "clusterId": cluster_id,
            "featureImportance": importances,
            "recommendation": "Maintain consistent roadmap task completions to maximize score velocity."
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    print(f"🚀 StudentPulse AI ML Engine running on port {port}")
    app.run(host='0.0.0.0', port=port, debug=False)
