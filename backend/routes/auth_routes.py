from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from database.mongo import users_collection
from datetime import datetime

# Blueprint
auth_bp = Blueprint('auth', __name__)

# ---------------------------------------------------
# CREATE DEFAULT ADMIN USER
# ---------------------------------------------------

default_admin = users_collection.find_one({
    "email": "admin@segmentiq.ai"
})

if not default_admin:

    users_collection.insert_one({

        "email": "admin@segmentiq.ai",

        "password": generate_password_hash("admin123"),

        "role": "admin",

        "created_at": datetime.utcnow()

    })

    print("Default Admin Created")


# ---------------------------------------------------
# SIGNUP
# ---------------------------------------------------

@auth_bp.route('/signup', methods=['POST'])
def signup():

    try:

        data = request.get_json()

        email = data.get('email', '').strip().lower()

        password = data.get('password', '').strip()

        existing_user = users_collection.find_one({
            "email": email
        })

        if existing_user:

            return jsonify({
                "success": False,
                "message": "User already exists"
            })

        users_collection.insert_one({

            "email": email,

            "password": generate_password_hash(password),

            "role": "user",

            "created_at": datetime.utcnow()

        })

        return jsonify({

            "success": True,
            "message": "Signup successful"

        })

    except Exception as e:

        return jsonify({

            "success": False,
            "message": str(e)

        })


# ---------------------------------------------------
# LOGIN
# ---------------------------------------------------

@auth_bp.route('/login', methods=['POST'])
def login():

    try:

        data = request.get_json()

        email = data.get('email', '').strip().lower()

        password = data.get('password', '').strip()

        user = users_collection.find_one({
            "email": email
        })

        if not user:

            return jsonify({

                "success": False,
                "message": "User not found"

            })

        valid_password = check_password_hash(
            user['password'],
            password
        )

        if not valid_password:

            return jsonify({

                "success": False,
                "message": "Invalid password"

            })

        return jsonify({

            "success": True,

            "message": "Login successful",

            "user": {

                "email": user['email'],
                "role": user['role']

            }

        })

    except Exception as e:

        return jsonify({

            "success": False,
            "message": str(e)

        })


# ---------------------------------------------------
# LOGOUT
# ---------------------------------------------------

@auth_bp.route('/logout', methods=['POST'])
def logout():

    return jsonify({

        "success": True,
        "message": "Logout successful"

    })


# ---------------------------------------------------
# TEST ROUTE
# ---------------------------------------------------

@auth_bp.route('/test-auth', methods=['GET'])
def test_auth():

    return jsonify({

        "success": True,
        "message": "MongoDB Auth Working"

    })