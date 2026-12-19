// Calls your Flask API and returns { ok, status, data }. It never throws, so one place handles every error.
async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: { error: "Cannot reach the server. Is it running?" } };
  }
}

// Picks a readable message from an error reply such as {"error": "..."} or {"errors": {"name": "..."}}.
function errorText(data) {
  if (data && typeof data.error === "string") return data.error;
  if (data && data.errors && typeof data.errors === "object") return Object.values(data.errors).join(" ");
  return "Something went wrong. Please try again.";
}

// Profile Card Generator page: sends the form to POST /profile and shows the returned profile as a card.
const form = document.getElementById("profile-form");
const fields = ["name", "bio", "image_url"];
const cardArea = document.getElementById("card-area");
const message = document.getElementById("message");
const bio = document.getElementById("bio");

bio.addEventListener("input", () => {
  document.getElementById("bio-count").textContent = `${bio.value.length} / 280`;
});

function clearErrors() {
  for (const f of fields) document.getElementById(`${f}-error`).textContent = "";
  message.textContent = "";
}

function showErrors(errors) {
  // errors looks like {"name": "Name is required.", "image_url": "..."}; "form" is for the whole form
  for (const [field, text] of Object.entries(errors || {})) {
    const target = document.getElementById(`${field}-error`) || message;
    target.textContent = text;
    target.className = "error";
  }
}

function buildCard(profile) {
  // Everything user-typed goes in with textContent (never innerHTML), so <b>hi</b> is shown as typed.
  const card = document.createElement("article");
  card.className = "card";

  const placeholder = () => {
    const box = document.createElement("div");
    box.className = "avatar-placeholder";
    box.textContent = (Array.from(profile.name)[0] || "?").toUpperCase();
    box.setAttribute("role", "img");
    box.setAttribute("aria-label", `${profile.name} (no picture)`);
    return box;
  };

  if (typeof profile.image_url === "string" && profile.image_url.startsWith("https://")) {
    const img = document.createElement("img");
    img.alt = profile.name;
    img.src = profile.image_url;
    img.addEventListener("error", () => img.replaceWith(placeholder()));   // image could not load
    card.append(img);
  } else {
    card.append(placeholder());
  }

  const name = document.createElement("h2");
  name.textContent = profile.name;
  const bioText = document.createElement("p");
  bioText.textContent = profile.bio;
  card.append(name, bioText);
  return card;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearErrors();
  const body = Object.fromEntries(fields.map((f) => [f, document.getElementById(f).value]));
  const button = document.getElementById("create");
  button.disabled = true;
  const result = await api("POST", "/profile", body);
  button.disabled = false;

  if (result.ok) {
    cardArea.replaceChildren(buildCard(result.data));
  } else if (result.status === 400 && result.data && result.data.errors) {
    showErrors(result.data.errors);
  } else {
    message.textContent = errorText(result.data);
    message.className = "error";
  }
});
