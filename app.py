r"""Profile Card Generator: a small Flask app that validates a profile and shows it as a card.

Run it:
    Windows:        python -m venv .venv
                    .venv\Scripts\python -m pip install -r requirements.txt
                    .venv\Scripts\python app.py
    macOS / Linux:  python3 -m venv .venv
                    .venv/bin/python -m pip install -r requirements.txt
                    .venv/bin/python app.py
Then open http://127.0.0.1:5000
"""
import os

from flask import Flask, jsonify, request

MAX_NAME = 60
MAX_BIO = 280
MAX_URL = 500

# field -> (label used in messages, maximum length)
FIELDS = {
    "name": ("Name", MAX_NAME),
    "bio": ("Bio", MAX_BIO),
    "image_url": ("Image URL", MAX_URL),
}

app = Flask(__name__)


@app.get("/")
def home():
    return app.send_static_file("index.html")


def validate(data):
    """Returns (profile, errors). profile has name, bio and image_url; errors maps a field name to a message.
    The server is the real check: the browser can be skipped with curl or a script."""
    if not isinstance(data, dict):
        return None, {"form": "Send the profile as a JSON object."}

    errors = {}
    profile = {}

    for field, (label, limit) in FIELDS.items():
        value = data.get(field)
        if not isinstance(value, str):
            errors[field] = f"{label} is required."
            continue
        value = value.strip()
        if not value:
            errors[field] = f"{label} is required."
        elif len(value) > limit:
            errors[field] = f"{label} can be at most {limit} characters."
        elif field == "image_url" and not value.startswith("https://"):
            errors[field] = "Use an https:// address."
        else:
            profile[field] = value

    return profile, errors


@app.post("/profile")
def create_profile():
    profile, errors = validate(request.get_json(silent=True))
    if errors:
        return jsonify({"errors": errors}), 400
    # Text is returned exactly as received (after stripping). Escaping is the browser's job (textContent).
    return jsonify(profile), 200


if __name__ == "__main__":
    app.run(debug=True, port=int(os.environ.get("PORT", "5000")))   # debug=True only on your own computer
