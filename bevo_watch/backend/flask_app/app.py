import os
from flask import Flask
from flask_cors import CORS
from sqlalchemy import create_engine

#from models import

app = Flask(__name__)
CORS(app)

#DATABASE_URL = "postgresql://"
#engine = create_engine(DATABASE_URL)

@app.get("/api/health")
def health():
    return {"status":"ok"}, 200

if __name__ == "__main__":
    app.run(port=5000, debug=True)
