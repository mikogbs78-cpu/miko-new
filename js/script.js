'use strict';

// Attraction information used on the home, attractions and favourites pages.
const places = [
    {
        id: 'eiffel',
        name: 'Eiffel Tower',
        category: 'Landmark',
        area: 'Champ de Mars, 7th arrondissement',
        description: 'The iconic iron tower offers memorable views across Paris.',
        detail: 'Walk through the surrounding Champ de Mars gardens. Check the official Eiffel Tower website for ticket options and opening times.',
        image: '../media/eiffel-poster.jpg'
    },
    {
        id: 'louvre',
        name: 'Louvre Museum',
        category: 'Museum',
        area: '1st arrondissement',
        description: 'Explore world-famous artworks in a former royal palace.',
        detail: 'The glass pyramid is a striking entrance landmark. Book museum admission in advance where possible.',
        image: '../media/louvre.jpg'
    },
    {
        id: 'arc',
        name: 'Arc de Triomphe',
        category: 'Landmark',
        area: 'Place Charles de Gaulle',
        description: 'A monumental arch at the western end of the Champs-Élysées.',
        detail: 'Use the designated pedestrian underpass to reach the monument safely.',
        image: '../media/arc-poster.jpg'
    },
    {
        id: 'montmartre',
        name: 'Montmartre',
        category: 'Neighbourhood',
        area: '18th arrondissement',
        description: 'Discover winding streets, artists and the Sacré-Cœur basilica.',
        detail: 'Wear comfortable shoes: the neighbourhood has steep streets and steps.',
        image: '../media/montmartre.jpg'
    },
    {
        id: 'sacre-coeur',
        name: 'Sacré-Cœur Basilica',
        category: 'Landmark',
        area: 'Montmartre, 18th arrondissement',
        description: 'A white-domed basilica overlooking Paris.',
        detail: 'Enjoy the architecture and views from the hill. Check official visitor guidance before arriving.',
        image: '../media/sacre-coeur.jpg'
    },
    {
        id: 'tuileries',
        name: 'Tuileries Garden',
        category: 'Park',
        area: '1st arrondissement',
        description: 'A historic formal garden between the Louvre and Place de la Concorde.',
        detail: 'Enjoy a stroll along tree-lined paths. The garden photo location should be confirmed by the photographer before publication.',
        image: '../media/garden.jpg'
    }
];

// Favourites are stored in this browser, not on a server.
const storeKey = 'miko-paris-favourites';

function getFavourites() {
    try {
        const items = JSON.parse(localStorage.getItem(storeKey) || '[]');
        return Array.isArray(items) ? items.filter(function (id) {
            return places.some(function (place) { return place.id === id; });
        }) : [];
    } catch (error) {
        return [];
    }
}

function updateCount() {
    const counts = document.querySelectorAll('.count');
    counts.forEach(function (count) {
        count.textContent = getFavourites().length;
    });
}

function toggleFavourite(id) {
    const items = getFavourites();
    const index = items.indexOf(id);
    if (index === -1) {
        items.push(id);
    } else {
        items.splice(index, 1);
    }
    try {
        localStorage.setItem(storeKey, JSON.stringify(items));
    } catch (error) {
        alert('Your browser could not save this place.');
    }
    updateCount();
}

// Create one attraction card using the DOM.
function createCard(place) {
    const card = document.createElement('article');
    card.className = 'card';
    const mapUrl = 'https://www.google.com/maps/search/?api=1&query=' +
        encodeURIComponent((place.id === 'montmartre' ? 'Place du Tertre, Montmartre' : place.name) + ', Paris, France');

    card.innerHTML = `
        <img src="${place.image}" alt="${place.name} in Paris" loading="lazy">
        <div class="card-body">
            <span class="tag">${translate(place.category)}</span>
            <h3>${translate(place.name)}</h3>
            <p class="area">📍 ${place.area}</p>
            <p>${translate(place.description)}</p>
            <div class="actions">
                <button type="button" class="action details-btn" aria-expanded="false">${translate("View details")}</button>
                <button type="button" class="action fav-btn">Save place</button>
            </div>
            <a class="map-btn" href="${mapUrl}" target="_blank" rel="noopener noreferrer" aria-label="View ${place.name} on Google Maps (opens in a new tab)">${translate("View on Google Maps ↗")}</a>
            <div class="details" hidden>${place.detail}</div>
        </div>`;

    const details = card.querySelector('.details');
    const detailsButton = card.querySelector('.details-btn');
    detailsButton.addEventListener('click', function () {
        details.hidden = !details.hidden;
        detailsButton.setAttribute('aria-expanded', String(!details.hidden));
        detailsButton.textContent = translate(details.hidden ? 'View details' : 'Hide details');
    });

    const saveButton = card.querySelector('.fav-btn');
    function updateSaveButton() {
        const saved = getFavourites().includes(place.id);
        saveButton.textContent = translate(saved ? '♥ Remove saved place' : '♡ Save place');
        saveButton.setAttribute('aria-pressed', String(saved));
        saveButton.classList.toggle('faved', saved);
    }
    updateSaveButton();
    saveButton.addEventListener('click', function () {
        toggleFavourite(place.id);
        updateSaveButton();
        if (document.getElementById('favourites')) {
            showFavourites();
            document.querySelector('main h1').focus();
        }
    });
    return card;
}

function displayCards(container, items) {
    if (!container) return;
    container.textContent = '';
    items.forEach(function (place) {
        container.appendChild(createCard(place));
    });
    if (items.length === 0) {
        const message = document.createElement('p');
        message.className = 'empty';
        message.textContent = translate(container.id === 'favourites'
            ? 'No saved places yet. Visit Attractions to save some!'
            : 'No attractions match your search.');
        container.appendChild(message);
    }
}

// Search and category filter work together.
const search = document.getElementById('search');
const category = document.getElementById('category');
function filterPlaces() {
    const keyword = search.value.toLowerCase().trim();
    const selected = category.value;
    const matches = places.filter(function (place) {
        const text = (place.name + ' ' + place.area + ' ' + place.description + ' ' + place.category + ' ' + translate(place.name) + ' ' + translate(place.description)).toLowerCase();
        return text.includes(keyword) && (selected === 'all' || place.category === selected);
    });
    displayCards(document.getElementById('attractions'), matches);
    document.getElementById('results').textContent = 'Showing ' + matches.length + ' of ' + places.length + ' attractions';
}

function showFavourites() {
    const saved = getFavourites();
    const items = places.filter(function (place) {
        return saved.includes(place.id);
    });
    displayCards(document.getElementById('favourites'), items);
}

// Mobile menu: change the CSS class when the button is clicked.
const menu = document.querySelector('.menu');
if (menu) {
    menu.addEventListener('click', function () {
        const nav = document.querySelector('nav');
        const open = nav.classList.toggle('open');
        menu.setAttribute('aria-expanded', String(open));
    });
}

// Contact form checks input locally. It does not send an email.
const form = document.getElementById('contact-form');
if (form) {
    // Pre-fill the local demo enquiry from a package link.
    const packageNames = {
        wedding: 'Paris Dream Wedding',
        proposal: 'Marry Me in Paris',
        birthday: 'Paris Birthday Experience',
        anniversary: 'Forever in Paris'
    };
    const selectedPackage = new URLSearchParams(location.search).get('package');
    if (Object.hasOwn(packageNames, selectedPackage)) {
        document.getElementById('message').value = translate(packageNames[selectedPackage]);
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        const name = document.getElementById('name');
        const email = document.getElementById('email');
        const message = document.getElementById('message');
        const status = document.getElementById('form-status');
        if (name.value.trim().length < 2) {
            status.textContent = 'Please enter your name (at least 2 characters).';
            name.focus();
        } else if (!email.validity.valid) {
            status.textContent = 'Please enter a valid email address.';
            email.focus();
        } else if (message.value.trim().length < 10) {
            status.textContent = 'Please enter a message of at least 10 characters.';
            message.focus();
        } else {
            status.textContent = 'Your message passes validation. This demo does not send emails.';
            form.reset();
        }
    });
}

// Start the features needed by the current page.
displayCards(document.getElementById('featured'), places.slice(0, 3));
if (search && category) {
    search.addEventListener('input', filterPlaces);
    category.addEventListener('change', filterPlaces);
    filterPlaces();
}
showFavourites();
updateCount();
document.querySelectorAll('.year').forEach(function (year) {
    year.textContent = new Date().getFullYear();
});

// Theme button: remember the selected colour scheme on every page.
const themeButton = document.querySelector('.theme-toggle');

function applyTheme(isDark) {
    document.body.classList.toggle('dark-theme', isDark);
    themeButton.textContent = isDark ? '☀' : '☾';
    themeButton.setAttribute('aria-pressed', String(isDark));
    themeButton.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}

if (themeButton) {
    applyTheme(localStorage.getItem('miko-theme') === 'dark');

    themeButton.addEventListener('click', function () {
        const isDark = !document.body.classList.contains('dark-theme');
        applyTheme(isDark);
        localStorage.setItem('miko-theme', isDark ? 'dark' : 'light');
    });
}

// Translate the static page after the cards are created.
translatePage();


// Highlight the navigation link matching the current HTML page.
const currentPage = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('#main-nav a').forEach(function (link) {
    if (link.getAttribute('href') === currentPage) {
        link.setAttribute('aria-current', 'page');
    } else {
        link.removeAttribute('aria-current');
    }
});

// Show the floating button after scrolling down the page.
const topButton = document.getElementById('back-to-top');
if (topButton) {
    const topLabels = {
        en: 'Back to top', fr: 'Retour en haut', es: 'Volver arriba',
        it: 'Torna in alto', de: 'Nach oben'
    };
    topButton.setAttribute('aria-label', topLabels[language] || topLabels.en);

    function updateTopButton() {
        topButton.hidden = window.scrollY < 300 && document.activeElement !== topButton;
    }

    window.addEventListener('scroll', updateTopButton);
    topButton.addEventListener('blur', updateTopButton);
    updateTopButton();

    topButton.addEventListener('click', function () {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        document.getElementById('main').focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
    });
}
