/* -----------------------------------------------------------
   Trip Planner — FULL Advanced Script (FINAL)
----------------------------------------------------------- */

const WEATHER_API_KEY = "YOUR_OPENWEATHERMAP_KEY"; // replace this

/* ---------- DESTINATION DATA ---------- */
const locationData = {
  Goa: {
    image: "./images/goa.jpg",
    restaurants: ["Fisherman’s Wharf", "Vinayak Family Restaurant", "Thalassa"],
    hotels: ["Taj Exotica", "Hard Rock Hotel", "Budget Beach Resort"],
    travel: ["Rent a bike for ₹300/day", "Try water sports at Baga", "Visit Panaji city"],
    attractions: ["Baga Beach", "Aguada Fort", "Dudhsagar Falls"],
    bestTime: "November – February",
    weather: "Warm, Humid • 25–32°C",
    mapQuery: "Baga Beach Goa"
  },

  Manali: {
    image: "./images/Manali.jpg",
    restaurants: ["Johnson’s Café", "Mount View Restaurant", "The Corner House"],
    hotels: ["Snow Valley Resort", "Solang Valley Hotel", "Budget Hill Resort"],
    travel: ["Visit Solang Valley", "Rohtang Pass", "Mall Road shopping"],
    attractions: ["Hidimba Temple", "Solang Valley", "Jogini Waterfalls"],
    bestTime: "October – February",
    weather: "Cool, Snowy • 2–15°C",
    mapQuery: "Solang Valley Manali"
  },

  Kerala: {
    image: "./images/Kerala.jpg",
    restaurants: ["Dhe Puttu", "Paragon Restaurant", "Kadaloram Seafood Hut"],
    hotels: ["Leela Kovalam", "Taj Kumarakom", "Backwater Homestays"],
    travel: ["Houseboat ride", "Tea gardens at Munnar", "Kovalam beach"],
    attractions: ["Alleppey Backwaters", "Munnar Hills", "Kovalam Beach"],
    bestTime: "September – March",
    weather: "Pleasant, Humid • 20–29°C",
    mapQuery: "Kovalam Beach Kerala"
  },

  Jaipur: {
    image: "Jaipur",
    restaurants: ["Chokhi Dhani", "Handi Restaurant", "Lassiwala"],
    hotels: ["Rambagh Palace", "Umaid Bhawan", "Budget Haveli Stay"],
    travel: ["Amber Fort", "City Palace", "Bapu Bazaar"],
    attractions: ["Hawa Mahal", "Amber Fort", "Jantar Mantar"],
    bestTime: "October – March",
    weather: "Dry, Warm • 18–28°C",
    mapQuery: "Amber Fort Jaipur"
  }
};
/* ---------- WEATHER FETCH ---------- */
async function fetchLiveWeather(q) {
  if (!WEATHER_API_KEY || WEATHER_API_KEY === "YOUR_OPENWEATHERMAP_KEY")
    return null;

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(q)}&units=metric&appid=${WEATHER_API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();
    return {
      desc: data.weather[0].description,
      temp: data.main.temp + "°C",
      feels: data.main.feels_like + "°C",
      humidity: data.main.humidity + "%"
    };
  } catch {
    return null;
  }
}

/* ---------- SHARE TEXT FUNCTION (MISSING EARLIER) ---------- */
function shareText(destination, days, hotel, total, remaining) {
  return `Trip to ${destination}
Days: ${days}
Hotel: ${hotel}
Total Cost: ₹${total}
Remaining: ₹${remaining}
Generated with Trip Planner App`;
}

/* ---------- GENERATE PLAN ---------- */
async function generatePlan() {
  const budget = Number(document.getElementById("budget").value);
  const days = Number(document.getElementById("days").value);
  const hotel = document.getElementById("hotel").value;
  const destination = document.getElementById("destination").value;

  if (!budget || !days) {
    alert("Please fill all fields");
    return;
  }

  const hotelCostPerDay = { budget: 800, standard: 1500, luxury: 3000 };
  const hotelCost = hotelCostPerDay[hotel] * days;
  const foodTravel = 700 * days;
  const totalCost = hotelCost + foodTravel;
  const remaining = budget - totalCost;

  const loc = locationData[destination];
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(loc.mapQuery)}&output=embed`;

  const weather = await fetchLiveWeather(loc.mapQuery);
  let weatherHtml = `<p>${loc.weather}</p>`;
  if (weather) {
    weatherHtml = `<p><strong>${weather.temp}</strong> • ${weather.desc} • Feels ${weather.feels} • Humidity ${weather.humidity}</p>`;
  }

  const summary = `
    <img class="summary-banner" src="${loc.image}">

    <div class="summary-title">${destination} Trip Summary</div>

    <div class="stats-row">
      <div class="stat-pill">${days} Days</div>
      <div class="stat-pill">${hotel.toUpperCase()} Hotel</div>
      <div class="stat-pill">Budget ₹${budget}</div>
    </div>

    <div class="section-title">💰 Cost Breakdown</div>
    <table class="cost-table">
      <tr><td>Hotel Cost</td><td>₹${hotelCost}</td></tr>
      <tr><td>Food + Travel</td><td>₹${foodTravel}</td></tr>
      <tr><td><b>Total</b></td><td><b>₹${totalCost}</b></td></tr>
      <tr><td><b>Remaining</b></td><td><b>₹${remaining}</b></td></tr>
    </table>

    <div class="section-title">🌦️ Live Weather</div>
    ${weatherHtml}

    <div class="section-title">🗺️ Map</div>
    <div class="map-box">
      <iframe src="${mapSrc}" width="100%" height="100%" frameborder="0"></iframe>
    </div>

    <div class="section-title">⭐ Attractions</div>
    <ul class="item-list">${loc.attractions.map(a => `<li>${a}</li>`).join("")}</ul>

    <div class="section-title">🍽 Restaurants</div>
    <ul class="item-list">${loc.restaurants.map(a => `<li>${a}</li>`).join("")}</ul>

    <div class="section-title">🏨 Hotels</div>
    <ul class="item-list">${loc.hotels.map(a => `<li>${a}</li>`).join("")}</ul>

    <div class="section-title">🚗 Tips</div>
    <ul class="item-list">${loc.travel.map(a => `<li>${a}</li>`).join("")}</ul>

    <div class="popup-actions">
      <button class="action-btn btn-whatsapp" onclick='shareWhatsApp(${JSON.stringify(shareText(destination, days, hotel, totalCost, remaining))})'>WhatsApp</button>
      <button class="action-btn btn-instagram" onclick="shareInstagram()">Instagram</button>
      <button class="action-btn btn-pdf" onclick="exportPDF('${destination}')">PDF</button>
      <button class="action-btn btn-copy" onclick="copySummary()">Copy</button>
    </div>
  `;

  document.getElementById("popup-content").innerHTML = summary;
  document.getElementById("popup").style.display = "flex";
}

/* ---------- SHARE FUNCTIONS ---------- */
function shareWhatsApp(text) {
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
}

function shareInstagram() {
  const text = document.getElementById("popup-content").innerText;
  if (navigator.share) {
    navigator.share({ title: "Trip Plan", text });
  } else {
    copySummary();
    alert("Copied! Paste into Instagram.");
  }
}

function copySummary() {
  const text = document.getElementById("popup-content").innerText;
  navigator.clipboard.writeText(text);
  alert("Summary Copied!");
}

/* ---------- PDF EXPORT ---------- */
function exportPDF(name) {
  const element = document.getElementById("popup-content");
  const opt = {
    margin: 0.4,
    filename: `${name}-trip.pdf`,
    html2canvas: { scale: 2 },
    jsPDF: { unit: "in", format: "a4" }
  };
  html2pdf().from(element).set(opt).save();
}

/* ---------- CLOSE POPUP ---------- */
function closePopup() {
  document.getElementById("popup").style.display = "none";
}
