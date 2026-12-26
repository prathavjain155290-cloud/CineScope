// 1. Movie data: [title, genre, rating, year, description]
const data = [
  ["Neon Horizon", "Sci-Fi", 8.7, 2026, "A courier carries a memory chip that could black out a whole city."],
  ["The Last Lantern", "Fantasy", 8.2, 2025, "A young keeper guards the final flame in a land without sun."],
  ["Midnight Heist", "Thriller", 7.9, 2024, "Five thieves have one night to empty a floating casino."],
  ["Iron Tide", "Action", 7.5, 2025, "A salvage captain takes on pirates during a monster storm."],
  ["Paper Moons", "Romance", 7.8, 2023, "Two strangers trade letters through a library book."],
  ["Hollow Pines", "Horror", 7.1, 2024, "A family's new cabin knows their names."],
  ["Laugh Track", "Comedy", 7.3, 2026, "A shy accountant wakes up inside a sitcom."],
  ["Orbit Zero", "Sci-Fi", 9.0, 2026, "A lone engineer hears a knock from outside her space station."],
  ["Crimson Alibi", "Thriller", 8.0, 2023, "A detective finds her own fingerprints at the crime scene."],
  ["Sky Foxes", "Animation", 8.4, 2025, "Two fox cubs build an airship to find their mother."],
  ["Dragon's Oath", "Fantasy", 7.6, 2022, "A knight and a dragon must keep a promise made centuries ago."],
  ["Velocity Kings", "Action", 6.9, 2024, "Street racers compete for one last clean getaway."]
];

const movies = data.map(([title, genre, rating, year, text], id) => ({
  id, title, genre, rating, year, text,
  poster: `https://picsum.photos/seed/cinescope${id}/400/600`
}));

// 2. Page elements
const $ = (id) => document.getElementById(id);
const search = $("search");
const genre = $("genre");
const popup = $("popup");
let openId = 0;

// 3. Favourites saved in localStorage
let favourites = [];
try {
  favourites = JSON.parse(localStorage.getItem("cinescopeFavs")) || [];
} catch (error) {
  console.warn("Could not load favourites", error);
}

function toggleFavourite(id) {
  if (favourites.includes(id)) {
    favourites = favourites.filter((favId) => favId !== id);
  } else {
    favourites.push(id);
  }
  try {
    localStorage.setItem("cinescopeFavs", JSON.stringify(favourites));
  } catch (error) {
    console.warn("Could not save favourites", error);
  }
  render();
}

const favLabel = (id) => favourites.includes(id) ? "♥ Remove favourite" : "♡ Add to favourites";

// 4. Build the HTML for one card
function card(movie) {
  return `
    <article class="card">
      <button class="open" data-open="${movie.id}">
        <img src="${movie.poster}" alt="${movie.title} poster">
        <span class="info">
          <strong>${movie.title}</strong>
          <small>${movie.genre} | ★ ${movie.rating.toFixed(1)}</small>
        </span>
      </button>
      <button class="fav ${favourites.includes(movie.id) ? "saved" : ""}" data-fav="${movie.id}">
        ${favLabel(movie.id)}
      </button>
    </article>`;
}

function show(elementId, list, emptyMessage) {
  $(elementId).innerHTML = list.map(card).join("") || `<p class="empty">${emptyMessage}</p>`;
}

// 5. Draw all three sections
function render() {
  const word = search.value.trim().toLowerCase();
  const filtered = movies.filter((m) =>
    m.title.toLowerCase().includes(word) &&
    (genre.value === "All" || m.genre === genre.value)
  );
  const trending = [...movies].sort((a, b) => b.rating - a.rating).slice(0, 5);

  show("trendingList", trending, "");
  show("movieList", filtered, "No movies found. Try another name or genre.");
  show("favList", movies.filter((m) => favourites.includes(m.id)), "No favourites yet. Tap ♡ on a movie to save it.");
  $("favCount").textContent = favourites.length;
}

// 6. Popup
function openPopup(id) {
  const movie = movies[id];
  openId = id;
  $("popImg").src = movie.poster;
  $("popImg").alt = `${movie.title} poster`;
  $("popTitle").textContent = movie.title;
  $("popMeta").textContent = `${movie.genre} | ${movie.year} | ★ ${movie.rating.toFixed(1)}/10`;
  $("popText").textContent = movie.text;
  $("popFav").textContent = favLabel(id);
  popup.showModal();
}

// 7. Events
document.querySelector("main").addEventListener("click", (event) => {
  const openButton = event.target.closest("[data-open]");
  const favButton = event.target.closest("[data-fav]");
  if (openButton) openPopup(Number(openButton.dataset.open));
  if (favButton) toggleFavourite(Number(favButton.dataset.fav));
});

$("popFav").addEventListener("click", () => {
  toggleFavourite(openId);
  $("popFav").textContent = favLabel(openId);
});
$("close").addEventListener("click", () => popup.close());
popup.addEventListener("click", (event) => {
  if (event.target === popup) popup.close(); // click outside to close
});

search.addEventListener("input", render);
genre.addEventListener("change", render);
$("reset").addEventListener("click", () => {
  search.value = "";
  genre.value = "All";
  render();
});

// 8. Start: fill the genre list, then draw the page
new Set(movies.map((m) => m.genre)).forEach((name) => genre.add(new Option(name, name)));
render();
