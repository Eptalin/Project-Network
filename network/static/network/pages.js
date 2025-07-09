document.addEventListener('DOMContentLoaded', function () {

    // Use buttons to toggle between views
    document.querySelector('#posts').addEventListener('click', () => load_posts('all'));
    document.querySelector('#profile').addEventListener('click', () => load_profile());
    document.querySelector('#following').addEventListener('click', () => load_posts('following'));

    // By default, load all posts
    load_posts('all');
});


function load_profile() {

    // Show profile view and hide other views
    document.querySelector('#posts-view').style.display = 'none';
    document.querySelector('#profile-view').style.display = 'block';

    // Show title
    user = document.querySelector('#profile').firstChild.innerHTML
    document.querySelector('#title').innerHTML =
        `${user}`
}


function load_posts(feed) {
    
    // Show posts view and hide other views
    document.querySelector('#profile-view').style.display = 'none';
    document.querySelector('#posts-view').style.display = 'block';

    // Show the feed name
    document.querySelector('#title').innerHTML = 
        `Feed (${feed.charAt(0).toUpperCase() + feed.slice(1)})`;
}