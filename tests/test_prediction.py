import sys
import json

# "Typical" input provided by user
test_input = {
  "age": 35,
  "sex": "female",
  "bmi": 24.5,
  "children": 1,
  "smoker": "no",
  "region": "southeast",
  "include_explanations": False # Skip SHAP/LIME for speed
}

print(json.dumps(test_input))
