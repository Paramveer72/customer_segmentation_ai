import sys
from pymongo import MongoClient
import pymongo.errors

MONGO_URI = "mongodb+srv://paramveerrehal4_db_user:1234@cluster0.cridjbf.mongodb.net/?appName=Cluster0"

print("Connecting to MongoDB Atlas...")
try:
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    # The ping command is cheap and does not require auth/access to specific collections
    client.admin.command('ping')
    print("MongoDB Atlas Connected Successfully!")
except pymongo.errors.ServerSelectionTimeoutError as err:
    print("MongoDB Atlas Connection TIMEOUT (IP not whitelisted?):", str(err))
except Exception as err:
    print("MongoDB Atlas Connection Failed:", str(err))
