from flask import Blueprint, request, jsonify
import pandas as pd
import numpy as np

prediction_bp = Blueprint('prediction', __name__)

@prediction_bp.route('/predict', methods=['POST'])
def predict():

    try:

        data = request.get_json(silent=True)
        
        if data is None:
            return jsonify({
                "success": False,
                "message": "No JSON data received"
            })

        df = pd.DataFrame(data)

        print(df.head())

        # ------------------------------------------------
        # AUTO CLEANING
        # ------------------------------------------------

        df.drop_duplicates(inplace=True)

        df.fillna(0, inplace=True)

        # ------------------------------------------------
        # AUTO DETECT NUMERIC COLUMNS
        # ------------------------------------------------

        numeric = df.select_dtypes(include=np.number)

        if len(numeric.columns) < 3:

            return jsonify({

                "success": False,

                "message":
                "Need at least 3 numeric columns"

            })

        # ------------------------------------------------
        # CREATE RFM
        # ------------------------------------------------

        rfm = pd.DataFrame()

        rfm['Recency'] = numeric.iloc[:, 0]

        rfm['Frequency'] = numeric.iloc[:, 1]

        rfm['Monetary'] = numeric.iloc[:, 2]

        # ------------------------------------------------
        # FAKE PREDICTIONS
        # ------------------------------------------------

        rfm['Cluster'] = np.random.randint(
            0,
            4,
            len(rfm)
        )

        rfm['Predicted_CLV'] = (
            rfm['Frequency'] *
            rfm['Monetary']
        )

        rfm['Churn'] = (
            rfm['Recency'] > 50
        ).astype(int)

        segment_map = {

            0: "High Value",

            1: "Regular",

            2: "At Risk",

            3: "Loyal"

        }

        rfm['ClusterLabel'] = (
            rfm['Cluster']
            .map(segment_map)
        )

        rfm['ChurnRisk'] = (
            rfm['Churn']
            .apply(
                lambda x:
                "High Risk"
                if x == 1
                else "Low Risk"
            )
        )

        return jsonify({

            "success": True,

            "data":
            rfm.to_dict(orient='records')

        })

    except Exception as e:

        print(str(e))

        return jsonify({

            "success": False,

            "message": str(e)

        })