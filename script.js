// Configuration
// OMDb API key should NOT be hard-coded into this file.
// Create an untracked `config.js` (ignored by git) that sets a global key, for example:
// window.__OMDB_API_KEY__ = 'your-real-key-here';
const OMDB_API_KEY =
  typeof __OMDB_API_KEY__ !== "undefined"
    ? __OMDB_API_KEY__
    : typeof window !== "undefined" && window.__OMDB_API_KEY__
    ? window.__OMDB_API_KEY__
    : "";
const OMDB_API_URL = "https://www.omdbapi.com/";
const PRICE_PER_SEAT = 200;

// Theatre Configuration
const THEATRES = [
  {
    id: "pvr-lower-parel",
    name: "PVR Cinemas (Lower Parel, Mumbai)",
    rows: 5,
    cols: 5,
  },
  {
    id: "inox-andheri",
    name: "INOX Megaplex (Andheri, Mumbai)",
    rows: 6,
    cols: 6,
  },
  {
    id: "cinepolis-malad",
    name: "Cinepolis Infinity Mall (Malad, Mumbai)",
    rows: 5,
    cols: 7,
  },
  {
    id: "carnival-kurla",
    name: "Carnival Cinemas (Kurla, Mumbai)",
    rows: 4,
    cols: 6,
  },
  {
    id: "miraj-ghatkopar",
    name: "Miraj Cinemas (Ghatkopar, Mumbai)",
    rows: 6,
    cols: 8,
  },
  { id: "mukta-thane", name: "Mukta A2 (Thane)", rows: 5, cols: 5 },
  { id: "gold-dadar", name: "Gold Cinema (Dadar, Mumbai)", rows: 4, cols: 5 },
  {
    id: "movietime-borivali",
    name: "Movie Time (Borivali, Mumbai)",
    rows: 5,
    cols: 6,
  },
  {
    id: "funrepublic-andheri",
    name: "Fun Republic (Andheri West, Mumbai)",
    rows: 6,
    cols: 7,
  },
  {
    id: "lotus-chembur",
    name: "Lotus Cinemas (Chembur, Mumbai)",
    rows: 5,
    cols: 6,
  },
];

// Seat Management (Dynamic based on selected theatre)
let currentTheatre = THEATRES[0];
let ROWS = currentTheatre.rows;
let COLS = currentTheatre.cols;
let TOTAL_SEATS = ROWS * COLS;
let seats = [];
let selectedSeats = [];

// Initialize seats array
function initializeSeats() {
  ROWS = currentTheatre.rows;
  COLS = currentTheatre.cols;
  TOTAL_SEATS = ROWS * COLS;

  seats = [];
  for (let i = 0; i < ROWS; i++) {
    seats[i] = [];
    for (let j = 0; j < COLS; j++) {
      seats[i][j] = 0; // 0 = Available, 1 = Selected, 2 = Booked
    }
  }
  selectedSeats = [];
  renderSeats();
  updateSeatCounter();
  updateTicketSummary();
}

// Render seats in the grid
function renderSeats() {
  const seatsGrid = document.getElementById("seatsGrid");
  seatsGrid.innerHTML = "";

  // Set CSS grid columns dynamically based on current theatre
  seatsGrid.style.setProperty("--grid-cols", COLS);

  for (let i = 0; i < ROWS; i++) {
    for (let j = 0; j < COLS; j++) {
      const seat = document.createElement("div");
      seat.className = "seat";
      seat.dataset.row = i;
      seat.dataset.col = j;
      seat.dataset.tooltip = `Seat ${i + 1}-${j + 1}`;
      seat.textContent = `${i + 1}-${j + 1}`;

      // Check if this seat is in selected list
      const isSelected = selectedSeats.some((s) => s.row === i && s.col === j);

      // Set seat status
      if (seats[i][j] === 0) {
        seat.classList.add("available");
        seat.dataset.tooltip += " - Available";
      } else if (seats[i][j] === 1) {
        seat.classList.add("selected");
        seat.dataset.tooltip += " - Selected for booking";
      } else if (seats[i][j] === 2) {
        if (isSelected) {
          // Booked and selected for cancellation - show as selected
          seat.classList.add("selected");
          seat.dataset.tooltip += " - Selected for cancellation";
        } else {
          // Just booked
          seat.classList.add("booked");
          seat.dataset.tooltip += " - Booked";
        }
      }

      // Add click event
      seat.addEventListener("click", () => toggleSeat(i, j));
      seatsGrid.appendChild(seat);
    }
  }
}

// Toggle seat selection
function toggleSeat(row, col) {
  // Check if seat is already in selected list
  const seatIndex = selectedSeats.findIndex(
    (s) => s.row === row && s.col === col
  );
  const isSelected = seatIndex !== -1;

  if (seats[row][col] === 0) {
    // Available seat - select for booking
    seats[row][col] = 1;
    selectedSeats.push({ row, col });
    showMessage(`Seat ${row + 1}-${col + 1} selected for booking`, "info");
  } else if (seats[row][col] === 1) {
    // Already selected - deselect
    seats[row][col] = 0;
    selectedSeats = selectedSeats.filter(
      (s) => !(s.row === row && s.col === col)
    );
    showMessage(`Seat ${row + 1}-${col + 1} deselected`, "info");
  } else if (seats[row][col] === 2) {
    // Booked seat - toggle selection for cancellation
    if (isSelected) {
      // Already selected for cancellation - deselect
      selectedSeats = selectedSeats.filter(
        (s) => !(s.row === row && s.col === col)
      );
      showMessage(
        `Seat ${row + 1}-${col + 1} deselected from cancellation`,
        "info"
      );
    } else {
      // Select for cancellation
      selectedSeats.push({ row, col });
      showMessage(
        `Seat ${row + 1}-${col + 1} selected for cancellation`,
        "info"
      );
    }
  }

  renderSeats();
  updateTicketSummary();
}

// Book selected seats
function bookSeats() {
  // Filter to only get seats selected for booking (state 1)
  const seatsToBook = selectedSeats.filter(
    (seat) => seats[seat.row][seat.col] === 1
  );

  if (seatsToBook.length === 0) {
    showMessage(
      "⚠️ Please select at least one available seat to book!",
      "error"
    );
    return;
  }

  let bookedSeats = [];
  seatsToBook.forEach((seat) => {
    seats[seat.row][seat.col] = 2; // Mark as booked
    bookedSeats.push(`${seat.row + 1}-${seat.col + 1}`);
  });

  const totalAmount = seatsToBook.length * PRICE_PER_SEAT;

  // Clear all selections after booking
  selectedSeats = [];

  renderSeats();
  updateSeatCounter();
  updateTicketSummary();
  showMessage(
    `✅ Successfully booked ${seatsToBook.length} seat(s): ${bookedSeats.join(
      ", "
    )}. Total: ₹${totalAmount}. Enjoy your movie! 🎬`,
    "success"
  );
}

// Cancel selected booked seats
function cancelSeats() {
  if (selectedSeats.length === 0) {
    showMessage("⚠️ Please select booked seats to cancel!", "error");
    return;
  }

  let cancelledSeats = [];
  selectedSeats.forEach((seat) => {
    if (seats[seat.row][seat.col] === 2) {
      seats[seat.row][seat.col] = 0; // Mark as available
      cancelledSeats.push(`${seat.row + 1}-${seat.col + 1}`);
    }
  });

  if (cancelledSeats.length === 0) {
    showMessage("⚠️ Selected seats are not booked!", "error");
    return;
  }

  selectedSeats = [];
  renderSeats();
  updateSeatCounter();
  updateTicketSummary();
  showMessage(
    `✅ Cancelled seats: ${cancelledSeats.join(
      ", "
    )}. Seats are now available.`,
    "success"
  );
}

// Reset all seats
function resetAllSeats() {
  if (
    confirm(
      "Are you sure you want to reset all seats? This will clear all bookings."
    )
  ) {
    initializeSeats();
    updateSeatCounter();
    updateTicketSummary();
    showMessage("🔄 All seats have been reset to available.", "info");
  }
}

// Update seat availability counter
function updateSeatCounter() {
  let bookedCount = 0;
  for (let i = 0; i < ROWS; i++) {
    for (let j = 0; j < COLS; j++) {
      if (seats[i][j] === 2) {
        bookedCount++;
      }
    }
  }

  const availableCount = TOTAL_SEATS - bookedCount;

  document.getElementById("totalSeats").textContent = TOTAL_SEATS;
  document.getElementById("availableSeats").textContent = availableCount;
  document.getElementById("bookedSeats").textContent = bookedCount;
}

// Update ticket summary
function updateTicketSummary() {
  const ticketSummary = document.getElementById("ticketSummary");
  const selectedCount = selectedSeats.filter(
    (seat) => seats[seat.row][seat.col] === 1
  ).length;

  if (selectedCount > 0) {
    ticketSummary.classList.remove("hidden");

    const seatNumbers = selectedSeats
      .filter((seat) => seats[seat.row][seat.col] === 1)
      .map((seat) => `${seat.row + 1}-${seat.col + 1}`)
      .join(", ");

    const totalPrice = selectedCount * PRICE_PER_SEAT;

    document.getElementById("selectedSeatsCount").textContent = selectedCount;
    document.getElementById("seatNumbers").textContent = seatNumbers || "None";
    document.getElementById("totalPrice").textContent = `₹${totalPrice}`;
  } else {
    ticketSummary.classList.add("hidden");
  }
}

// Dark mode toggle functionality
function toggleDarkMode() {
  const body = document.body;
  const themeIcon = document.querySelector(".theme-icon");

  body.classList.toggle("dark-mode");

  if (body.classList.contains("dark-mode")) {
    themeIcon.textContent = "☀️";
    localStorage.setItem("theme", "dark");
  } else {
    themeIcon.textContent = "🌙";
    localStorage.setItem("theme", "light");
  }
}

// Load saved theme preference
function loadTheme() {
  const savedTheme = localStorage.getItem("theme");
  const body = document.body;
  const themeIcon = document.querySelector(".theme-icon");

  if (savedTheme === "dark") {
    body.classList.add("dark-mode");
    themeIcon.textContent = "☀️";
  }
}

// Change theatre
function changeTheatre(theatreId) {
  const selectedTheatre = THEATRES.find((t) => t.id === theatreId);
  if (selectedTheatre && selectedTheatre.id !== currentTheatre.id) {
    if (
      confirm(
        "Changing theatre will reset all seat selections. Do you want to continue?"
      )
    ) {
      currentTheatre = selectedTheatre;
      initializeSeats();
      updateTheatreName();
      showMessage(`✅ Switched to ${currentTheatre.name}`, "success");
    } else {
      document.getElementById("theatreSelect").value = currentTheatre.id;
    }
  }
}

// Update theatre name in ticket summary
function updateTheatreName() {
  document.getElementById("theatreName").textContent = currentTheatre.name;
}

// Show message to user
function showMessage(message, type) {
  const messageArea = document.getElementById("messageArea");
  messageArea.textContent = message;
  messageArea.className = `message-area ${type}`;

  // Auto-hide info messages after 3 seconds
  if (type === "info") {
    setTimeout(() => {
      messageArea.textContent = "";
      messageArea.className = "message-area";
    }, 3000);
  }
}

// Search movie from OMDb API
async function searchMovie() {
  const movieInput = document.getElementById("movieInput");
  const movieName = movieInput.value.trim();

  if (!movieName) {
    showMessage("⚠️ Please enter a movie name!", "error");
    return;
  }

  if (!OMDB_API_KEY) {
    showMessage(
      "⚠️ OMDb API key is not configured. Please copy `config.example.js` to `config.js` and set your key.",
      "error"
    );
    return;
  }

  try {
    showMessage("🔍 Searching for movie...", "info");

    const response = await fetch(
      `${OMDB_API_URL}?t=${encodeURIComponent(
        movieName
      )}&apikey=${OMDB_API_KEY}`
    );
    const data = await response.json();

    if (data.Response === "True") {
      displayMovieDetails(data);
      suggestSeats();
      showMessage("✅ Movie found! Select your seats below.", "success");
    } else {
      showMessage(`❌ Movie not found: ${data.Error}`, "error");
      hideMovieCard();
    }
  } catch (error) {
    console.error("Error fetching movie:", error);
    showMessage("❌ Error fetching movie details. Please try again.", "error");
    hideMovieCard();
  }
}

// Display movie details
function displayMovieDetails(movie) {
  const movieCard = document.getElementById("movieCard");

  document.getElementById("movieTitle").textContent = movie.Title;
  document.getElementById("movieYear").textContent = movie.Year;
  document.getElementById("movieRuntime").textContent = movie.Runtime;
  document.getElementById("movieGenre").textContent = movie.Genre;
  document.getElementById("movieRating").textContent = movie.imdbRating + "/10";
  document.getElementById("moviePlot").textContent = movie.Plot;

  const posterImg = document.getElementById("moviePoster");
  if (movie.Poster && movie.Poster !== "N/A") {
    posterImg.src = movie.Poster;
    posterImg.alt = movie.Title + " Poster";
  } else {
    posterImg.src =
      "https://via.placeholder.com/250x370?text=No+Poster+Available";
    posterImg.alt = "No Poster Available";
  }

  movieCard.classList.remove("hidden");
}

// Hide movie card
function hideMovieCard() {
  document.getElementById("movieCard").classList.add("hidden");
}

// AI-like seat suggestion (highlight middle seats as recommended)
function suggestSeats() {
  // Automatically highlight center seats as "best" seats
  const centerRow = Math.floor(ROWS / 2);
  const centerCol = Math.floor(COLS / 2);

  // This is a visual enhancement - doesn't auto-select, just suggests
  setTimeout(() => {
    const messageArea = document.getElementById("messageArea");
    messageArea.textContent = `💡 Tip: Center seats (${centerRow + 1}-${
      centerCol + 1
    }, ${centerRow + 1}-${centerCol}) offer the best viewing experience!`;
    messageArea.className = "message-area info";
  }, 1000);
}

// Event Listeners
document.addEventListener("DOMContentLoaded", () => {
  loadTheme();
  populateTheatreDropdown();
  initializeSeats();
  updateTheatreName();

  document.getElementById("searchBtn").addEventListener("click", searchMovie);

  document.getElementById("movieInput").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      searchMovie();
    }
  });

  document.getElementById("bookBtn").addEventListener("click", bookSeats);
  document.getElementById("cancelBtn").addEventListener("click", cancelSeats);
  document.getElementById("resetBtn").addEventListener("click", resetAllSeats);
  document
    .getElementById("themeToggle")
    .addEventListener("click", toggleDarkMode);
  document.getElementById("theatreSelect").addEventListener("change", (e) => {
    changeTheatre(e.target.value);
  });
});

// Populate theatre dropdown
function populateTheatreDropdown() {
  const select = document.getElementById("theatreSelect");
  THEATRES.forEach((theatre) => {
    const option = document.createElement("option");
    option.value = theatre.id;
    option.textContent = `${theatre.name} (${theatre.rows}×${theatre.cols} seats)`;
    select.appendChild(option);
  });
  select.value = currentTheatre.id;
}

// Console message for academic demonstration
console.log(`
╔════════════════════════════════════════════════════════════╗
║   🎬 MOVIE TICKET BOOKING SYSTEM                          ║
║   Developed by Kirtan - 2nd Year IT, VESIT                ║
╚════════════════════════════════════════════════════════════╝

📚 ACADEMIC PROJECT DETAILS:

Frontend (JavaScript):
✓ OMDb API Integration - Real-time movie data fetching
✓ 5x5 Seat Array Management (mirrors backend DSA structure)
✓ Interactive UI with state management
✓ Responsive design with modern CSS

Backend (C Language - Run separately):
✓ 2D Array (5x5) - Seat layout management
✓ Queue Data Structure - Waiting list system
✓ Menu-driven console application

🔗 Integration Note:
In production environments, the C backend would be exposed via
REST API endpoints, allowing the frontend to communicate with
the DSA logic. For this academic demonstration, both parts run
independently to showcase their respective technologies.

To run the C backend:
1. Open terminal
2. Execute: gcc booking.c -o booking && ./booking
3. Test DSA operations via menu

Happy booking! 🎟️
`);
