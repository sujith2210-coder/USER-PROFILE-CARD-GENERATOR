# Profile Card Generator

A small full-stack web app where you type a name, a short bio and an image link, and it shows them as a profile card. The server checks every field (so bad input is refused even if the browser is skipped), and the card shows whatever you type exactly as typed, so HTML in the text can never run on the page.

<!-- Add two screenshots, then replace this line with:
![A valid profile card](docs/screenshot-valid.png)
![Error messages for invalid input](docs/screenshot-invalid.png) -->

## Built with
Python, Flask, HTML, CSS, JavaScript (fetch)

## Features
- Live character counter for the bio (0 / 280)
- Server-side validation with a message for each field
- Image URLs must start with `https://` (blocks `javascript:`, `data:`, `http://`, `ftp://`)
- Card built with `createElement` and `textContent`, never `innerHTML` (no XSS): typing `<b>hi</b>` shows the tags as typed
- If the image cannot load, the card shows a coloured circle with the first letter of the name
- Works on phones and desktops (form and card sit side by side on wide screens)

## Run it on your computer
Requirements: Python 3.10 or newer.

Windows (PowerShell):
```
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python app.py
```
macOS / Linux:
```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```
Open http://127.0.0.1:5000 (if the port is busy, set `PORT=5001` before starting).

Practice image links to paste into the form are in [docs/avatar_urls.txt](docs/avatar_urls.txt).

## API
| Method | Path | What it does |
|---|---|---|
| POST | `/profile` | Validate a profile and return it as JSON |

Rules (spaces at both ends are removed first):

| Field | Rule |
|---|---|
| `name` | required, 1-60 characters |
| `bio` | required, 1-280 characters |
| `image_url` | required, at most 500 characters, starts with `https://` |

Replies: `200` with the cleaned profile, or `400` with `{"errors": {"field": "message"}}`. Full details: [docs/api_contract.md](docs/api_contract.md). The server returns the text unchanged; escaping is done in the browser with `textContent` ([docs/safe_rendering.md](docs/safe_rendering.md)).

## How I tested it
Start the server, then in another terminal:
```
python check_profile.py
```
`check_profile.py` sends every case in `test_inputs.json` (valid profiles, HTML and symbols, a Hindi name, exact length limits, missing fields, wrong types, `http://`, `javascript:` and `ftp://` links, a body that is not JSON). Result:
```
23 passed, 0 failed
```
I also typed `<b>hi</b>`, `<h1>Big</h1>` and `Tom & Jerry <3` into every field in the browser: the card shows them exactly as typed.

## Project structure
```
app.py              Flask server, validate() and POST /profile
requirements.txt    Python dependency (Flask)
check_profile.py    Test script for the running server
test_inputs.json    Test cases used by the checker
static/             index.html, app.js, style.css
docs/               API contract, safe rendering guide, avatar links, card mockup
```

## What I learned
- Validating input on the server, because the browser can be bypassed
- Why `textContent` is safe and `innerHTML` is not (cross-site scripting)
- Restricting links to `https://` so `javascript:` and `data:` addresses cannot be used
- Showing field-by-field error messages from a JSON reply and handling a broken image

## Credits
Starter files, API contract, test cases and avatar images by VirtualWorks (internship practice material).
