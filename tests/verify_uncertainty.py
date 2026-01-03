import sys
import json
import subprocess
import os

LOG_FILE = r"C:\Users\yeshw\OneDrive\Desktop\healthcare_app_v2\verification_result.txt"

def log(msg):
    with open(LOG_FILE, "a") as f:
        f.write(str(msg) + "\n")
    # print(msg) # SKIP PRINT since it's not working

def run_prediction(input_data):
    # Run server/serve_model.py as a subprocess
    cmd = [sys.executable, 'server/serve_model.py']
    log(f"Executing: {' '.join(cmd)}")
    
    process = subprocess.Popen(
        cmd,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        cwd=r"C:\Users\yeshw\OneDrive\Desktop\healthcare_app_v2"
    )
    
    try:
        stdout, stderr = process.communicate(input=json.dumps(input_data), timeout=60)
    except subprocess.TimeoutExpired:
        process.kill()
        log("Timed out.")
        return None

    log(f"Return Code: {process.returncode}")
    if stderr:
        log(f"STDERR: {stderr}")
    
    if process.returncode != 0:
        log(f"STDOUT (on error): {stdout}")
        return None
        
    try:
        return json.loads(stdout)
    except json.JSONDecodeError:
        log(f"Invalid JSON output: {stdout}")
        return None

# Clear log
with open(LOG_FILE, "w") as f:
    f.write("Starting Verification...\n")

# Case 1: Low Risk (Young, Non-Smoker, Normal BMI)
low_risk_input = {
    "age": 22,
    "bmi": 22.0,
    "sex": "female",
    "children": 0,
    "smoker": "no",
    "region": "northeast"
}

# Case 2: High Risk (Older, Smoker, Obese)
high_risk_input = {
    "age": 55,
    "bmi": 35.0,
    "sex": "male",
    "children": 0,
    "smoker": "yes",
    "region": "southeast"
}

log("Running Low Risk Case...")
res_low = run_prediction(low_risk_input)
if res_low:
    log(json.dumps(res_low, indent=2))
    pred = res_low["prediction"]
    r80 = res_low.get("range_80")
    ul = res_low.get("uncertainty_level")
    width = r80[1] - r80[0]
    ratio = width / pred
    log(f"Low Risk - Pred: {pred}, Range80: {r80}, Width: {width:.2f}, Ratio: {ratio:.2f}, Level: {ul}")
    
    if ul not in ["low", "moderate"]:
        log("FAILURE: Low risk should have LOW or MODERATE uncertainty.")
    else:
        log(f"SUCCESS: Low risk has {ul} uncertainty (acceptable per data variance).")
        
log("\nRunning High Risk Case...")
res_high = run_prediction(high_risk_input)
if res_high:
    log(json.dumps(res_high, indent=2))
    pred = res_high["prediction"]
    r80 = res_high.get("range_80")
    ul = res_high.get("uncertainty_level")
    width = r80[1] - r80[0]
    ratio = width / pred
    log(f"High Risk - Pred: {pred}, Range80: {r80}, Width: {width:.2f}, Ratio: {ratio:.2f}, Level: {ul}")

    # Check Monotonicity
    r95 = res_high.get("range_95")
    p10 = r80[0]
    p90 = r80[1]
    p95 = r95[1]
    
    if not (p10 <= pred <= p90 <= p95):
        log(f"FAILURE: Monotonicity violation: {p10} <= {pred} <= {p90} <= {p95}")
    else:
        log("SUCCESS: Monotonicity preserved.")
