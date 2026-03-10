// COMMON
function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

function goHistory() {
  window.location.href = "history.html";
}

if (document.getElementById("welcomeUser")) {
  document.getElementById("welcomeUser").innerText =
    localStorage.getItem("currentUser");
}

// LOGIN & SIGNUP
let isLogin = true;

function toggleForm() {
  isLogin = !isLogin;
  formTitle.innerText = isLogin ? "Login" : "Signup";
  authBtn.innerText = isLogin ? "Login" : "Signup";
  document.querySelector(".link").innerText =
    isLogin ? "Don't have an account? Signup"
            : "Already have an account? Login";
}

function handleAuth() {
  let user = username.value.trim();
  let pass = password.value.trim();

  if (!user || !pass) {
    alert("Please fill all fields");
    return;
  }

  if (isLogin) {
    if (user === localStorage.getItem("user") &&
        pass === localStorage.getItem("pass")) {
      localStorage.setItem("currentUser", user);
      window.location.href = "movies.html";
    } else alert("Invalid credentials");
  } else {
    localStorage.setItem("user", user);
    localStorage.setItem("pass", pass);
    alert("Signup successful! Please login.");
    toggleForm();
  }
}

// MOVIE
function selectMovie(name, price) {
  localStorage.setItem("movie", name);
  localStorage.setItem("price", price);
  window.location.href = "theaters.html";
}

// THEATRE
function selectTheatre(name) {
  localStorage.setItem("theatre", name);
  window.location.href = "seats.html";
}

// DATE DISABLE PAST
if (document.getElementById("bookingDate")) {
  let today = new Date().toISOString().split("T")[0];
  bookingDate.setAttribute("min", today);
}

let selectedSeats = [];

function getStorageKey() {
  return localStorage.getItem("movie") + "_" + bookingDate.value;
}

function loadBookedSeats() {
  if (!bookingDate.value) return;

  let booked = JSON.parse(localStorage.getItem(getStorageKey())) || [];

  document.querySelectorAll(".seat").forEach(seat => {
    seat.classList.remove("booked","selected");
    if (booked.includes(seat.innerText))
      seat.classList.add("booked");
  });

  selectedSeats = [];
  updateLiveInfo();
}

function toggleSeat(seat) {

  if (!bookingDate.value) {
    alert("Select date first");
    return;
  }

  if (seat.classList.contains("booked")) return;

  if (!seat.classList.contains("selected") &&
      selectedSeats.length >= 5) {
    alert("Maximum 5 seats allowed");
    return;
  }

  seat.classList.toggle("selected");

  let seatNo = seat.innerText;

  if (selectedSeats.includes(seatNo))
    selectedSeats = selectedSeats.filter(s => s !== seatNo);
  else
    selectedSeats.push(seatNo);

  updateLiveInfo();
}

function updateLiveInfo() {

  if (!document.getElementById("seatCount")) return;

  let price = Number(localStorage.getItem("price"));

  seatCount.innerText = selectedSeats.length;
  totalPrice.innerText = selectedSeats.length * price;
}

function goSummary() {

  if (!bookingDate.value || selectedSeats.length === 0) {
    alert("Select date and seats");
    return;
  }

  localStorage.setItem("date", bookingDate.value);
  localStorage.setItem("seats", JSON.stringify(selectedSeats));

  window.location.href = "summary.html";
}

// SUMMARY
if (document.getElementById("details")) {

  let movie = localStorage.getItem("movie");
  let theatre = localStorage.getItem("theatre");
  let price = Number(localStorage.getItem("price"));
  let seats = JSON.parse(localStorage.getItem("seats")) || [];
  let date = localStorage.getItem("date");

  document.getElementById("details").textContent =
    "Movie: " + movie +
    "\nTheatre: " + theatre +
    "\nDate: " + date +
    "\nSeats: " + seats.join(", ") +
    "\nTotal: ₹" + seats.length * price;
}

// PAYMENT + CONFIRM
function showPaymentFields() {

  let selected =
    document.querySelector('input[name="payment"]:checked');

  if (!selected) return;

  cardDetails.style.display =
    selected.value === "Card" ? "block" : "none";

  upiDetails.style.display =
    selected.value === "UPI" ? "block" : "none";
}

function confirmBooking() {

  if (!confirm("Confirm booking?")) return;

  let method =
    document.querySelector('input[name="payment"]:checked');

  if (!method) {
    alert("Select payment method");
    return;
  }

  let seats = JSON.parse(localStorage.getItem("seats")) || [];
  let date = localStorage.getItem("date");
  let movie = localStorage.getItem("movie");
  let theatre = localStorage.getItem("theatre");

  let key = movie + "_" + date;

  let booked = JSON.parse(localStorage.getItem(key)) || [];

  localStorage.setItem(
    key,
    JSON.stringify([...new Set([...booked, ...seats])])
  );

  let bookingId =
    "BK" + Math.floor(100000 + Math.random() * 900000);

  localStorage.setItem("bookingId", bookingId);

  let history =
    JSON.parse(localStorage.getItem("history")) || [];

  history.push({
    user: localStorage.getItem("currentUser"),
    movie,
    theatre,
    date,
    seats,
    bookingId
  });

  localStorage.setItem("history", JSON.stringify(history));

  window.location.href = "ticket.html";
}

// TICKET
if (document.getElementById("ticketDetails")) {

  let seats =
    JSON.parse(localStorage.getItem("seats")) || [];

  ticketDetails.textContent =
    "User: " + localStorage.getItem("currentUser") +
    "\nMovie: " + localStorage.getItem("movie") +
    "\nTheatre: " + localStorage.getItem("theatre") +
    "\nDate: " + localStorage.getItem("date") +
    "\nSeats: " + seats.join(", ") +
    "\nBooking ID: " +
    localStorage.getItem("bookingId");
}

// HISTORY
if (document.getElementById("historyData")) {

  let history =
    JSON.parse(localStorage.getItem("history")) || [];

  historyData.innerHTML =
    history.length === 0
      ? "No bookings yet."
      : history.map(h =>
          "User: " + h.user +
          "<br>Movie: " + h.movie +
          "<br>Theatre: " + h.theatre +
          "<br>Date: " + h.date +
          "<br>Seats: " + h.seats.join(", ") +
          "<br>Booking ID: " + h.bookingId +
          "<hr>"
        ).join("");
}