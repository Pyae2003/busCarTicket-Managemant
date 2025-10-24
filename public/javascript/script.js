// Background slideshow
const hero = document.querySelector('.hero');
const images = [
  "url('./image/greenexpress.webp')",
  "url('./image/yellowbus.jpg')",
  "url('./image/goodexpress.webp')",
  "url('./image/exprssmultibus.jpeg')"
];

let current = 0;

function changeBackground() {
  hero.style.backgroundImage = images[current];
  current = (current + 1) % images.length;
}

changeBackground(); // first load
setInterval(changeBackground, 5000); // change every 5 sec
