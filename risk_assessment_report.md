# Risk Level Assessment Logic

This report explains how the "Risk Level" (Uncertainty Level) is calculated and assigned during the prediction process.

## 1. Core Concept
The "Risk Level" displayed in the application does **not** simply measure how expensive the medical cost is. Instead, it measures the **uncertainty** or **volatility** of the prediction.

*   **Low Risk:** We are very confident in the prediction. The actual cost is likely to be close to the estimate.
*   **High Risk:** The prediction is volatile. There is a wide gap between the "best case" and "worst case" scenarios. This typically happens for complex patient profiles (e.g., smokers with high BMI) where complications can lead to drastically higher costs.

## 2. Mathematical Formula
The system uses a **Relative Uncertainty Ratio** to determine the risk level. This ensures that the risk is normalized relative to the total cost.

### The Formula
$$ \text{Ratio} = \frac{\text{P90} - \text{P10}}{\text{Mean Prediction}} $$

Where:
-   **P90 (90th Percentile):** The pessimistic "worst-case" cost estimate.
-   **P10 (10th Percentile):** The optimistic "best-case" cost estimate.
-   **Mean Prediction:** The expected average cost.

Basically, we calculate the width of the probable range (`P90 - P10`) and see how large it is compared to the average cost.

## 3. Classification Thresholds
Based on the calculated ratio, we categorize the prediction into three levels:

| Risk Level | Ratio Threshold | Interpretation |
| :--- | :--- | :--- |
| **LOW** | **Ratio < 0.6** | **High Confidence.** The range of likely costs is narrow (less than 60% of the mean). Typical for healthy, young individuals. |
| **MODERATE** | **0.6 ≤ Ratio ≤ 1.2** | **Moderate Uncertainty.** There is some variability. The cost could swing moderately depending on specific medical events. |
| **HIGH** | **Ratio > 1.2** | **High Volatility.** The uncertainty (range) is larger than the predicted cost itself. Common for high-risk profiles where expenses can spiral unexpectedly. |

## 4. Example Scenarios

### Case A: Healthy User (Low Risk)
-   **Prediction:** $5,000
-   **Range:** $4,000 – $6,000 (Width = $2,000)
-   **Ratio:** $2,000 / $5,000 = **0.4**
-   **Result:** **LOW RISK** (0.4 < 0.6)

### Case B: Complex User (High Risk)
-   **Prediction:** $30,000
-   **Range:** $15,000 – $60,000 (Width = $45,000)
-   **Ratio:** $45,000 / $30,000 = **1.5**
-   **Result:** **HIGH RISK** (1.5 > 1.2)
