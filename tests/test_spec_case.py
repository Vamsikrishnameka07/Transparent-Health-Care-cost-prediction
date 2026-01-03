import sys
import json

# Acceptance Criteria Profile from Section 6
test_input = {
  "age": 23,
  "bmi": 23.2,
  "sex": "male", # Not specified in section 6, assuming male/female doesn't break low-risk status
  "children": 0, # Not specified, assuming 0
  "smoker": "no",
  "region": "southwest", # Not specified
  "include_explanations": True
}

print(json.dumps(test_input))
