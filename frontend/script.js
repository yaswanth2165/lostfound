const API = "http://localhost:5000";

// REGISTER
async function register() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const res = await fetch(API + "/register", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();
  alert(data.message);
}

// LOGIN
async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const res = await fetch(API + "/login", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (data.token) {
    localStorage.setItem("token", data.token);
    window.location.href = "dashboard.html";
  } else {
    alert(data.message);
  }
}

// ADD ITEM
async function addItem() {
  const formData = new FormData();

  formData.append("name", document.getElementById("name").value);
  formData.append("description", document.getElementById("description").value);
  formData.append("location", document.getElementById("location").value);
  formData.append("type", document.getElementById("type").value);
  formData.append("image", document.getElementById("image").files[0]);

  await fetch(API + "/add-item", {
    method: "POST",
    body: formData
  });

  alert("Item added");
  loadItems();
}

// LOAD ITEMS
async function loadItems() {
  const res = await fetch(API + "/items");
  const data = await res.json();

  let html = "";
  data.forEach(item => {
    html += `
      <div class="item">
        <h4>${item.name}</h4>
        <p>${item.description}</p>
        <p>${item.location}</p>
        <p>${item.type}</p>
        <img src="http://localhost:5000/uploads/${item.image}" width="100">
      </div>
    `;
  });

  document.getElementById("items").innerHTML = html;
}

// SEARCH
async function search() {
  const query = document.getElementById("search").value;

  const res = await fetch(API + "/search/" + query);
  const data = await res.json();

  let html = "";
  data.forEach(item => {
    html += `<p>${item.name}</p>`;
  });

  document.getElementById("items").innerHTML = html;
}

// Auto load
if (window.location.pathname.includes("dashboard.html")) {
  loadItems();
}