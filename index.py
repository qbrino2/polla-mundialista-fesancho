from flask import Flask
from config import SECRET_KEY
from routes import routes

app = Flask(__name__)
app.secret_key = SECRET_KEY

# Config primero
app.config["SESSION_PERMANENT"] = False
app.config["PERMANENT_SESSION_LIFETIME"] = 1800
app.config["SESSION_REFRESH_EACH_REQUEST"] = True

# Luego blueprints
app.register_blueprint(routes)

# Ejecutar servidor
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
