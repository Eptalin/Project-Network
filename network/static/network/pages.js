document.addEventListener('DOMContentLoaded', function () {
    
    // Load the requested page
    let path = window.location.pathname;
    console.log(path);
    if (path == '/login') {
        login_view();
    } else if (path == '/register') {
        register_view();
    } else if (path == '/following') {
        feed_view('following')
    } else {
        feed_view('all');
    }
    resizeAllItems();
    
    // Use buttons to toggle between views
    document.querySelector('#posts').addEventListener('click', () => feed_view('all'));
    if (document.querySelector('main').dataset.authenticated == 'True') {
        document.querySelector('#profile').addEventListener('click', () => profile_view());
        document.querySelector('#following').addEventListener('click', () => feed_view('following'));
    } else {
        document.querySelector('#login').addEventListener('click', () => login_view());
        document.querySelector('#register').addEventListener('click', () => register_view());
    };

    // Edit posts button
    document.querySelectorAll('.edit').forEach(button => {
        button.onclick = (event) => edit_post(event)
    });

    // Resize grid items on page resize
    window.addEventListener('resize', () => {
        requestAnimationFrame(resizeAllItems);
    });
});


function register_view() {
    // Show register page and hide other views
    document.querySelector('#feed-view').style.display = 'none';
    document.querySelector('#login-view').style.display = 'none';
    document.querySelector('#profile-view').style.display = 'none';
    document.querySelector('#register-view').style.display = 'block';

    // Show title
    document.querySelector('#title').innerHTML =
        ``;
}


function login_view() {
    // Show login page and hide other views
    document.querySelector('#feed-view').style.display = 'none';
    document.querySelector('#profile-view').style.display = 'none';
    document.querySelector('#register-view').style.display = 'none'; 
    document.querySelector('#login-view').style.display = 'block';

    // Show title
    document.querySelector('#title').innerHTML =
        ``;
}


function profile_view() {

    // Show profile view and hide other views
    document.querySelector('#feed-view').style.display = 'none';
    document.querySelector('#login-view').style.display = 'none';
    document.querySelector('#register-view').style.display = 'none';
    document.querySelector('#profile-view').style.display = 'grid';

    // Show title
    document.querySelector('#title').innerHTML =
        `Profile`;
    
    // TODO: Fetch user's profile info

    // TODO: Fetch user's posts

    // Fit the new items to the masonry layout
    resizeAllItems();

}


async function feed_view(feed) {
    
    // Show posts view and hide other views
    document.querySelector('#profile-view').style.display = 'none';
    document.querySelector('#login-view').style.display = 'none';
    document.querySelector('#register-view').style.display = 'none';
    document.querySelector('#feed-view').style.display = 'grid';

    // Show the feed name
    document.querySelector('#title').innerHTML = 
        `Feed (${feed.charAt(0).toUpperCase() + feed.slice(1)})`;

    // Reset body content: New post form or blank
    if (feed == 'all' && document.querySelector('.body').dataset.authenticated == 'True') {
        document.querySelector('#feed-view').innerHTML =
            `<form class="item">` +
            `<div class="content">` +
            `<div class="desc">` +
            `<textarea name="" id="" placeholder="What's on your mind?"></textarea>` +
            `</div>` +
            `<div class="engagement card-btn wide">` +
            `<input type="submit" value="Submit Post">` +
            `</div></div></form>`;
    } else {
        document.querySelector('#feed-view').innerHTML = '';
    }
    
    // Fetch the appropriate page of posts as a promise
    const posts = await fetch_posts(feed)
    posts.forEach(post => {
        document.querySelector('#feed-view').append(post);
    });

    // Fit the new items to the masonry layout
    resizeAllItems();
}


// TODO: FETCH PROFILE


// FETCH POSTS
function fetch_posts(feed) {
    // Return the fetch so it's a promise that can be resolved
    return fetch(`posts/${feed}`)
    .then(response => response.json())
    .then(data => {
        // TEST: Log data to the console
        console.log(data);
        const user = document.querySelector('main').dataset.username;

        // Create an empty array
        let posts = [];

        // Create an card for each post
        data.forEach(post => {

            const item = document.createElement('div');
            item.classList.add('item');
            item.dataset.id = post.id;

            // Grab display name or username
            let name;
            if (post.display_name) {
                name = post.display_name;
            } else {
                name = post.poster;
            }

            let body = post.body;
            body = body.replace(/\r?\n/g, '<br>');

            // Fill in the card template
            item.innerHTML =
                `<div class="content">` +
                `<div class="head">` +
                `<h3 class="name">${name}</h3>` +
                `<div class="timestamp"><p>${post.timestamp}</p></div>` +
                `</div>` +
                `<div class="desc">` +
                `<p>${body}</p>` +
                `</div>` +
                `<div class="engagement">` + 
                `</div></div></div>`;

            // Add Edit button for user's own posts, and Like button for others'
            let likeLabel, likeIcon, likeEvent;
            if (user == post.poster) {
                const editBtn = document.createElement('div');
                editBtn.classList.add("card-btn", "orig");
                editBtn.innerHTML = `<p>Edit</p>`;
                item.querySelector('.engagement').append(editBtn);
                editBtn.onclick = (event) => edit_post(event);
                likeLabel = `Likes: ${post.likes.length}`;
                likeIcon = 'fa-heart';
                likeEvent = null;
            } else if (post.likes.includes(user)) {
                likeLabel = `Liked ( ${post.likes.length} )`;
                likeIcon = 'fa-heart';
                likeEvent = () => like_post();
            } else {
                likeLabel = `Like ( ${post.likes.length} )`;
                likeIcon = 'fa-heart-o';
                likeEvent = () => like_post();
            }
            const likeBtn = document.createElement('div');
            likeBtn.classList.add('card-btn', "orig");
            likeBtn.innerHTML = `<p><i class="fa ${likeIcon}"></i> ${likeLabel}`;
            item.querySelector('.engagement').append(likeBtn);
            likeBtn.onclick = likeEvent;

            posts.push(item);
        })

        return posts;
        
    })
}


// LIKE POSTS
function like_post(post) {
    // TODO: Send a PUT request to toggle the like status
    //       Increment the like counter up/down
}


// EDIT POST CONTENT
function edit_post(event) {    // Diaplay the edit form within a post item
    
    // Store the selected card and desc p DOM elements
    const post = event.target.closest('.item')
    const desc = post.querySelector('.desc')

    // Style the card for editing
    post.querySelector('.head').classList.add('editing');
    post.querySelector('.engagement').classList.add('editing');

    // Grab the text and height from the post for pre-fill data
    const descHeight = desc.querySelector('p').offsetHeight;
    let descText = desc.querySelector('p').innerHTML;
    descText = descText.replaceAll('<br>', '\n');

    // Replace the post content with a textarea
    desc.querySelector('p').style.display = 'none';
    const textArea = document.createElement('textarea');
    textArea.style.height = `${descHeight}px`;
    textArea.innerHTML = `${descText}`;
    desc.append(textArea);

    // Replace the username with 'Editing'
    const label = document.createElement('h3');
    label.classList.add('label');
    label.innerHTML = 'Editing . . .'
    post.querySelector('.head').prepend(label);

    // Replace Edit & Like buttons with Save & Cancel buttons
    const save = document.createElement('div');
    save.classList.add('card-btn', 'alt');
    save.innerHTML = '<p>Save</p>';
    save.addEventListener('click', () => push_edit(post));
    const cancel = document.createElement('div');
    cancel.addEventListener('click', () => cancel_edit(post));
    cancel.classList.add('card-btn', 'alt');
    cancel.innerHTML = '<p>Cancel</p>';
    post.querySelector('.engagement').append(save, cancel);

    // Set focus to the end of the textarea so users can begin typing
    textArea.focus();
    textArea.setSelectionRange(textArea.value.length, textArea.value.length);
}


function cancel_edit(post) {

    // Remove the editing styling
    post.querySelector('.head').classList.remove('editing');
    post.querySelector('.engagement').classList.remove('editing');

    // Remove editing elements and restore original ones.
    post.querySelector('.desc > textarea').remove();
    post.querySelector('.desc > p').style.display = 'block';
    post.querySelector('.label').remove();
    post.querySelectorAll('.alt').forEach(element => element.remove());

}


// TODO: PUSH EDITS TO SERVER
function push_edit(post) {
    
    // Remove edit styling and restore normal item view
    cancel_edit(post)   
    
    // TODO: Push Edit to the server using a PUT request
    //       and GET the new body content from the server.

    // Adjust the layout with the new content size
    resizeAllItems();
}


// MASONRY LAYOUT
function resizeGridItem(item) {    // Resize an individual item

        const grid =    // Store the grid in a variable
            document.querySelector('.grid');
        const rowHeight =    // Get the height of each row
            parseInt(window.getComputedStyle(grid).getPropertyValue('grid-auto-rows'));
        const rowGap =    // Get the height of the row gap
            parseInt(window.getComputedStyle(grid).getPropertyValue('row-gap'));
        const rowSpan =    // Determine how many rows to span
            Math.ceil(
                (item.querySelector('.content').getBoundingClientRect().height + rowGap) 
                / (rowHeight + rowGap));

        item.style.gridRowEnd = `span ${rowSpan}`;    // Apply the row-span styling to the item
}

function resizeAllItems() {    // Resize all of the body items
    items = document.querySelectorAll('.item')

    items.forEach( (item) => {
        resizeGridItem(item);
    });
}