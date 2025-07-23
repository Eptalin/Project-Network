// Store DOM items in variables
const menuBtn = document.querySelector('.menu-btn');
const menu = document.querySelector('.sidebar');

// Set initial menu state
let showMenu = false;

menuBtn.addEventListener('click', toggleMenu);

function toggleMenu() {
    if (!showMenu) {
        menuBtn.classList.add('close');
        menu.classList.add('show');
        showMenu = true;
    } else {
        menuBtn.classList.remove('close');
        menu.classList.remove('show');
        showMenu = false;
    }
}

// Close menu when a link is clicked
document.querySelector('#posts').addEventListener('click', () => toggleMenu());
if (document.querySelector('main').dataset.authenticated == 'True') {
    document.querySelector('#profile').addEventListener('click', () => toggleMenu());
    document.querySelector('#following').addEventListener('click', () => toggleMenu());
} else {
    document.querySelector('#login').addEventListener('click', () => toggleMenu());
    document.querySelector('#register').addEventListener('click', () => toggleMenu());
};