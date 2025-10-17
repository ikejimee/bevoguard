import app

application = app.api

if __name__ == "__main__":
    app.api.run(port=5000, debug=True)