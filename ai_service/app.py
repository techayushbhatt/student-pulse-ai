"""
StudentPulse AI - Python AI/ML Microservice
Provides predictive skill modeling, feature importance ranking, and student cohort clustering
trained on a calibrated 40-profile academic placement readiness dataset.
"""

from flask import Flask, request, jsonify
import numpy as np
import os

SKLEARN_AVAILABLE = False
if os.environ.get('USE_SKLEARN', 'false').lower() == 'true':
    try:
        from sklearn.ensemble import RandomForestRegressor
        from sklearn.cluster import KMeans
        SKLEARN_AVAILABLE = True
    except (ImportError, OSError) as exc:
        print(f"ℹ️ Scikit-learn unavailable ({exc}); using pure-NumPy ML engine.")

app = Flask(__name__)

# Calibrated 40-profile synthetic academic distribution:
# Features: [skill_coverage_pct, avg_proficiency_match, roadmap_progress_pct, weekly_hours, assessments_completed]
# Target: readiness_score (0 - 100) aligned with StudentPulse explainable formula
rng = np.random.default_rng(42)
cov = rng.uniform(5, 100, 40)
prof = np.clip(cov * 0.78 + rng.normal(12, 8, 40), 10, 100)
road = np.clip(cov * 0.82 + rng.normal(-5, 10, 40), 0, 100)
hrs = np.clip(4 + cov * 0.14 + rng.normal(0, 1.5, 40), 3, 24)
cnt = np.clip(np.round(cov / 11.0) + rng.integers(0, 2, 40), 0, 10)

X_train = np.column_stack([cov, prof, road, hrs, cnt])
y_train = np.clip(0.40 * prof + 0.35 * cov + 0.25 * road + rng.normal(0, 1.5, 40), 0, 100)

if SKLEARN_AVAILABLE:
    rf_model = RandomForestRegressor(n_estimators=80, random_state=42)
    rf_model.fit(X_train, y_train)
    kmeans_model = KMeans(n_clusters=3, random_state=42, n_init='auto')
    kmeans_model.fit(X_train[:, :3])
    ML_FRAMEWORK = "Scikit-learn (RandomForest + KMeans)"
    MODEL_R2 = round(float(rf_model.score(X_train, y_train)), 3)
else:
    X_bias = np.hstack([X_train, np.ones((X_train.shape[0], 1))])
    weights, *_ = np.linalg.lstsq(X_bias, y_train, rcond=None)
    preds = X_bias @ weights
    ss_res = float(np.sum((y_train - preds) ** 2))
    ss_tot = float(np.sum((y_train - np.mean(y_train)) ** 2)) or 1.0
    MODEL_R2 = round(1.0 - (ss_res / ss_tot), 3)
    centroids = np.array([
        [25.0, 35.0, 12.0],  # Foundation Starter
        [90.0, 88.0, 82.0],  # Industry Qualified
        [58.0, 62.0, 44.0],  # Core Competency Builder
    ])
    ML_FRAMEWORK = "NumPy OLS Regression + Centroid Clustering"


@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "healthy",
        "service": "StudentPulse AI Python ML Microservice",
        "model": ML_FRAMEWORK,
        "trainingSamples": int(X_train.shape[0]),
        "r2Score": MODEL_R2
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

        input_features = np.array([[coverage, proficiency, roadmap, hours, assessments]], dtype=float)
        feature_names = ['Skill Coverage', 'Proficiency Match', 'Roadmap Progress', 'Weekly Study Hours', 'Assessments Count']

        if SKLEARN_AVAILABLE:
            predicted_score = float(rf_model.predict(input_features)[0])
            importances = dict(zip(feature_names, [round(float(x) * 100, 1) for x in rf_model.feature_importances_]))
            cluster_id = int(kmeans_model.predict([[coverage, proficiency, roadmap]])[0])
        else:
            x_in_bias = np.append(input_features[0], 1.0)
            predicted_score = float(np.dot(x_in_bias, weights))
            abs_contrib = np.abs(weights[:-1] * np.std(X_train, axis=0))
            total_c = float(np.sum(abs_contrib)) or 1.0
            importances = dict(zip(feature_names, [round(float(v / total_c) * 100, 1) for v in abs_contrib]))
            dists = np.linalg.norm(centroids - np.array([coverage, proficiency, roadmap]), axis=1)
            cluster_id = int(np.argmin(dists))

        predicted_score = max(0.0, min(100.0, round(predicted_score, 1)))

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
            "framework": ML_FRAMEWORK,
            "r2Score": MODEL_R2,
            "trainingSamples": int(X_train.shape[0]),
            "recommendation": "Maintain consistent roadmap task completions and mock interviews to maximize readiness velocity."
        }), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    print(f"🚀 StudentPulse AI ML Engine ({ML_FRAMEWORK}, R2={MODEL_R2}) running on port {port}")
    app.run(host='0.0.0.0', port=port, debug=False)
