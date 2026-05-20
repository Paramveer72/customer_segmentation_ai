from pymongo import MongoClient

MONGO_URI = "mongodb+srv://paramveerrehal4_db_user:1234@cluster0.cridjbf.mongodb.net/?appName=Cluster0"

client = MongoClient(MONGO_URI)

db = client["customer_segmentation_db"]

users_collection = db["users"]

predictions_collection = db["predictions"]

datasets_collection = db["datasets"]

print("MongoDB Atlas Connected Successfully")