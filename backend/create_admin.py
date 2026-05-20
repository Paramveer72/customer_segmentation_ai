from database.mongo import users_collection

admin = {
    "username": "admin",
    "password": "admin123"
}

existing = users_collection.find_one({
    "username": "admin"
})

if not existing:

    users_collection.insert_one(admin)

    print("Admin Created")

else:

    print("Admin Already Exists")