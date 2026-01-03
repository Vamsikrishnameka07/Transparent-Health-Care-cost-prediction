import sys
import json
import subprocess
import os
import math

LOG_FILE = r"C:\Users\yeshw\OneDrive\Desktop\healthcare_app_v2\verification_explanations.txt"

def log(msg):
    with open(LOG_FILE, "a") as f:
        f.write(str(msg) + "\n")
    print(msg) 

def run_prediction(input_data):
    cmd = [sys.executable, 'server/serve_model.py']
    
    process = subprocess.Popen(
        cmd,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        cwd=r"C:\Users\yeshw\OneDrive\Desktop\healthcare_app_v2"
    )
    
    try:
        stdout, stderr = process.communicate(input=json.dumps(input_data), timeout=10)
        if stderr:
            log(f"STDERR: {stderr}")
            
        if process.returncode != 0:
            log(f"Failed. Output: {stdout}")
            return None
            
        return json.loads(stdout)
    except Exception as e:
        log(f"Error: {e}")
        return None

# Clear log
with open(LOG_FILE, "w") as f:
    f.write("Starting Explanation Verification...\n")

# Case: High Risk (Significant contributions expected)
input_data = {
    "age": 55,
    "bmi": 35.0,
    "sex": "male",
    "children": 2,
    "smoker": "yes",
    "region": "southeast",
    "include_explanations": True
}

res = run_prediction(input_data)

if res:
    pred = res.get("expected_cost", 0)
    shap_money = res.get("shap_money", [])
    
    log(f"Prediction: {pred}")
    log("Breakdown:")
    
    total_sum = 0
    baseline = 0
    
    for item in shap_money:
        log(f"  {item['label']}: {item['amount']}")
        if "Baseline" in item['label']:
            baseline = item['amount']
            total_sum += baseline
        else:
            total_sum += item['amount']
            
    diff = abs(pred - total_sum)
    log(f"Sum of parts: {total_sum}")
    log(f"Difference: {diff}")
    
    if diff < 1.0:
        log("SUCCESS: Explanations sum to prediction.")
    else:
        log("FAILURE: Explanations do NOT sum to prediction.")
        
    # Check for technical terms
    labels = [item['label'].lower() for item in shap_money]
    bad_terms = ["bmi_smoker", "age_smoker", "bmi_age", "age_band"]
    found_bad = [t for t in bad_terms if any(t in l for l in labels)]
    
    if found_bad:
        log(f"FAILURE: Found technical terms in labels: {found_bad}")
    else:
        log("SUCCESS: Labels are human-readable.")

else:
    log("Prediction failed.")
