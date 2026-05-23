const darkModeBtn = document.getElementById('dark-mode-btn');
const countryListContainer = document.getElementById('country-list-container');
const countryDetailContainer = document.getElementById('country-detail-container');
const searchInput = document.getElementById('search-input');
const filterInput = document.getElementById('filter-input');

let allCountries = [];
let galleryInterval;

/* =========================
   DARK MODE
========================= */

const savedTheme = localStorage.getItem('theme');

if (savedTheme === 'light') {
  document.documentElement.setAttribute('data-theme', 'light');
  darkModeBtn.innerHTML = '<i class="ri-sun-line"></i>';
} else {
  darkModeBtn.innerHTML = '<i class="ri-moon-line"></i>';
}

darkModeBtn.addEventListener('click', () => {
  const currentTheme =
    document.documentElement.getAttribute('data-theme');

  if (currentTheme === 'light') {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', 'dark');
    darkModeBtn.innerHTML = '<i class="ri-moon-line"></i>';
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('theme', 'light');
    darkModeBtn.innerHTML = '<i class="ri-sun-line"></i>';
  }
});

/* =========================
   FETCH COUNTRIES
========================= */

async function fetchCountries() {
  try {
    const response = await fetch(
      'https://restcountries.com/v3.1/all?fields=name,flags,population,region,capital,subregion,domain,languages,currencies,demonyms(m/f)'
    );

    const data = await response.json();

    allCountries = data.sort((a, b) =>
      a.name.common.localeCompare(b.name.common)
    );

    displayCountries(allCountries);
  } catch (error) {
    console.log(error);

    countryListContainer.innerHTML = `
      <p>Failed to load countries. Please refresh.</p>
    `;
  }
}

/* =========================
   FETCH PEXELS IMAGES
========================= */



async function fetchTravelImages(countryName) {

  const API_KEY = 'DV5sRdHtf8um10ofdourFU48dXZdIEg5vN0WA2BAtw5pBDQmLdJ3GvbE';

  try {
    const response = await fetch(
      `https://api.pexels.com/v1/search?query=${countryName} tourism landmarks&per_page=8`,
      {
        headers: {
          Authorization: 'DV5sRdHtf8um10ofdourFU48dXZdIEg5vN0WA2BAtw5pBDQmLdJ3GvbE'
        }
      }
    );

    const data = await response.json();

    return data.photos || [];

  } catch (error) {
    console.log(error);
    return [];
  }
}

/* =========================
   DISPLAY COUNTRIES
========================= */

function displayCountries(countries) {
  countryListContainer.innerHTML = '';

  countries.forEach((country, index) => {
    const countryItem = document.createElement('button');

    countryItem.classList.add('country-item');

    countryItem.style.animationDelay = `${index * 0.03}s`;

    countryItem.innerHTML = `
      <img 
        src="${country.flags?.png || country.flags?.svg}" 
        alt="${country.name.common} flag"
      >

      <div class="country-quick-info">
        <h2>${country.name.common}</h2>

        <p>
          <strong>Population:</strong>
          ${country.population.toLocaleString()}
        </p>

        <p>
          <strong>Region:</strong>
          ${country.region || 'N/A'}
        </p>

        <p>
          <strong>Capital:</strong>
          ${country.capital?.[0] || 'N/A'}
        </p>
      </div>
    `;

    countryListContainer.appendChild(countryItem);

    countryItem.addEventListener('click', () => {
      countryListContainer.style.display = 'none';

      countryDetailContainer.classList.add('show');

      displayCountryDetail(country);
    });
  });
}

/* =========================
   SEARCH + FILTER
========================= */

searchInput.addEventListener('input', updateResults);
filterInput.addEventListener('change', updateResults);

function updateResults() {
  const searchTerm =
    searchInput.value.toLowerCase();

  const selectedRegion =
    filterInput.value.toLowerCase();

  const filteredCountries = allCountries.filter(
    (country) => {
      const matchesSearch =
        country.name.common
          .toLowerCase()
          .includes(searchTerm);

      const matchesRegion = selectedRegion
        ? country.region
            .toLowerCase()
            .includes(selectedRegion)
        : true;

      return matchesSearch && matchesRegion;
    }
  );

  displayCountries(filteredCountries);
}

/* =========================
   COUNTRY DETAIL PAGE
========================= */

async function displayCountryDetail(selectedCountry) {

  // Loading skeleton first
  countryDetailContainer.innerHTML = `
    <div class="detail-actions">

  <button class="back-btn" id="back-btn">
    <i class="ri-arrow-left-line"></i>
    Back
  </button>

</div>

    <div class="travel-section">
      <h2>Loading travel experience...</h2>

      <div class="travel-slider">
        ${Array(4)
          .fill(
            `
            <div class="travel-card skeleton-card"></div>
          `
          )
          .join('')}
      </div>
    </div>
  `;

  const images = await fetchTravelImages(
    selectedCountry.name.common
  );

  const travelGallery =
    images.length > 0
      ? images
          .map(
            (image) => `
        <div class="travel-card">

          <img
            src="${image.src.large}"
            alt="${selectedCountry.name.common}"
          >

          <div class="travel-overlay">
            <p>
              ${selectedCountry.name.common}
            </p>
          </div>

        </div>
      `
          )
          .join('')
      : `
        <p>
          No travel images found.
        </p>
      `;

  countryDetailContainer.innerHTML = `

    <div class="detail-actions">

  <button class="back-btn" id="back-btn">
    <i class="ri-arrow-left-line"></i>
    Back
  </button>

</div>

    <div class="country-information">

      <div class="country-flag">
        <img
          src="${
            selectedCountry.flags?.png ||
            selectedCountry.flags?.svg
          }"
        >
      </div>

      <div class="country-details">

        <h1>
          ${selectedCountry.name.common}
        </h1>

        <ul>

          <li>
            <strong>Population:</strong>
            ${selectedCountry.population.toLocaleString()}
          </li>

          <li>
            <strong>Region:</strong>
            ${selectedCountry.region || 'N/A'}
          </li>

          <li>
            <strong>Sub Region:</strong>
            ${selectedCountry.subregion || 'N/A'}
          </li>

          <li>

          <li>
            <strong>Capital:</strong>
            ${selectedCountry.capital?.[0] || 'N/A'}
          </li>

          <li>
            <strong>Timezone:</strong>
            ${selectedCountry.timezones?.[0] || 'N/A'}
          </li>

          <li>
            <strong>Currency:</strong>
            ${
              selectedCountry.currencies
                ? Object.values(
                    selectedCountry.currencies
                  )[0].name
                : 'N/A'
            }
          </li>

          <li>
            <strong>Languages:</strong>
            ${
              selectedCountry.languages
                ? Object.values(
                    selectedCountry.languages
                  ).join(', ')
                : 'N/A'
            }
          </li>

        </ul>

      </div>

    </div>


    <section class="travel-section">

      <h2>
        Explore
        ${selectedCountry.name.common}
      </h2>

      <div
        class="travel-slider"
        id="travel-slider"
      >
        ${travelGallery}
      </div>

    </section>
  `;

  const backBtn =
    document.getElementById('back-btn');

  backBtn.addEventListener('click', () => {

    clearInterval(galleryInterval);

    countryDetailContainer.innerHTML = '';

    countryDetailContainer.classList.remove(
      'show'
    );

    countryListContainer.style.display =
      'grid';
  });

  autoSlideGallery();
}

/* =========================
   AUTO SLIDE GALLERY
========================= */

function autoSlideGallery() {

  const slider =
    document.getElementById(
      'travel-slider'
    );

  if (!slider) return;

  clearInterval(galleryInterval);

  let scrollAmount = 0;

  galleryInterval = setInterval(() => {

    scrollAmount += 340;

    if (
      scrollAmount >=
      slider.scrollWidth -
        slider.clientWidth
    ) {
      scrollAmount = 0;
    }

    slider.scrollTo({
      left: scrollAmount,
      behavior: 'smooth'
    });

  }, 3000);
}

fetchCountries();