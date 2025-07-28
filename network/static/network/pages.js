document.addEventListener('DOMContentLoaded', function () {
    
    // Declare variables for serving page content
    let path;
    let isPopstate;

    // On page load, serve the requested page
    path = window.location.pathname;
    isPopstate = false;
    directory(path, isPopstate);

    // HISTORY API: On popstate, serve the requested page
    window.onpopstate = (event) => {
        path = event.state.path;
        isPopstate = true;
        directory(path, isPopstate);
    }
    
    // Use buttons to serve page content
    document.querySelector('#posts').addEventListener('click', () => {
        path = '/all';
        isPopstate = false;
        directory(path, isPopstate);
    });
    if (document.querySelector('main').dataset.authenticated == 'True') {
        document.querySelector('#profile').addEventListener('click', () => {
            const username = document.querySelector('.body').dataset.username
            const profilePath = `/user/${username}`;
            isPopstate = false;
            determine_profile(profilePath, isPopstate);
        });
        document.querySelector('#following').addEventListener('click', () => {
            path = '/following';
            isPopstate = false;
            directory(path, isPopstate);
        });
    } else {
        document.querySelectorAll('.login').forEach(link => {
            link.onclick = () => {
                path = '/login';
                isPopstate = false;
                directory(path, isPopstate);
            }
        }); 
            
        document.querySelectorAll('.register').forEach(link => {
            link.onclick = () => {
                path = '/register';
                isPopstate = false;
                directory(path, isPopstate);
            }
        }); 
    };

    // Resize grid items on page resize
    window.addEventListener('resize', () => {
        requestAnimationFrame(resizeAllItems);
    });
});


// SERVE REGISTER PAGE
function register_view() {
    // If user is signed in, redirect to the index page
    if (document.querySelector('.body').dataset.authenticated == 'True') {
        feed_view('all');
        return;
    }
    
    // Show register page and hide other views
    document.querySelector('#feed-view').style.display = 'none';
    document.querySelector('#login-view').style.display = 'none';
    document.querySelector('#profile-view').style.display = 'none';
    document.querySelector('#register-view').style.display = 'block';

    // Show title
    document.querySelector('#title').innerHTML =
        ``;
}


// SERVE LOGIN PAGE
function login_view() {
    console.log(document.querySelector('.body').dataset.authenticated)
    // If user is signed in, redirect to the index page
    if (document.querySelector('.body').dataset.authenticated == 'True') {
        feed_view('all');
        return;
    }
    
    // Show login page and hide other views
    document.querySelector('#feed-view').style.display = 'none';
    document.querySelector('#profile-view').style.display = 'none';
    document.querySelector('#register-view').style.display = 'none'; 
    document.querySelector('#login-view').style.display = 'block';

    // Show title
    document.querySelector('#title').innerHTML =
        ``;
}


// DETERMINE PROFILE TO PASS TO profile_view()
function determine_profile(path, isPopstate) {
    // The username will always be at index 2
    let username = path.split('/')[2]
    console.log(username);
    if (isPopstate == false) {history.pushState({path: `/user/${username}`}, '', `/user/${username}`);}
    profile_view(username);
}


// SERVE PROFILE PAGE
async function profile_view(username) {

    // Show profile view and hide other views
    document.querySelector('#feed-view').style.display = 'none';
    document.querySelector('#login-view').style.display = 'none';
    document.querySelector('#register-view').style.display = 'none';
    document.querySelector('#profile-view').style.display = 'grid';

    // Show title
    document.querySelector('#title').innerHTML =
        `Profile`;

    // Clear view for new page content
    document.querySelector('#profile-view').innerHTML = '';

    // Fetch user's profile info
    let status;
    await fetch(`/api/users?username=${username}`)
    .then(response => {
        status = response.status;
        return response.json()
    })
    .then(data => {
        // Check for errors
        if (!status >= 200 && !status < 300) {
            // TODO: Handle Errors
            console.log(data.error);
        }

        // Current user's data
        const user = document.querySelector('.body').dataset.username;

        // Select display name if it exists, else username
        let name;
        if (data.profile.display_name) {
            name = data.profile.display_name;
        } else {
            name = data.profile.username;
        }

        // Format Bio, Following, Followers
            let bio = data.profile.bio;
            bio = bio.replace(/\r?\n/g, '<br>');
            let following, followers;
            if (data.profile.following.length == 1) {
                following = 'user'
            } else {
                following = 'users'
            }
            if (data.profile.followers.length == 1) {
                followers = 'user';
            } else {
                followers = 'users';
            }

        
        // Create profile item
        const profile = document.createElement('form');
        profile.classList.add('item');
        profile.id = `user-${data.profile.id}`;
        profile.innerHTML =
            `<div class="content">` +
            `<div class="head editing">` +
            `<h3>${name}</h3>` +
            `<div class="timestamp"><p>${data.profile.join_date}</p></div>` +
            `</div>` +
            `<div class="desc">` +
            `<h4>About:</h4>` +
            `<p>${bio}</p>` +
            `<hr>` +
            `<p class="follow">` +
            `<strong>Following:</strong> ${data.profile.following.length} ${following}.<br>` +
            `<strong>Followers:</strong> ${data.profile.followers.length} ${followers}.</p>` +
            `</div>` +
            `<div class="engagement editing">` +
            `</div></div></div>`;
        document.querySelector('#profile-view').append(profile);

        // Add Edit or Follow contextually
        let btnLabel, btnIcon, btnEvent;
        if (user == username) {
            // Edit Button
            btnLabel = 'Edit Profile';
            btnIcon = null;
            btnEvent = () => edit_profile(data.profile.id);
        } else if (data.profile.followers.includes(user)) {
            // Following Button (Check Icon)
            btnLabel = 'Following';
            btnIcon = 'fa-check-circle'
            btnEvent = () => follow_user(data.profile.id);
        } else {
            // Follow Button (Hollow Icon)
            btnLabel = 'Follow';
            btnIcon = 'fa-circle-o';
            btnEvent = () => follow_user(data.profile.id);
        }
        const button = document.createElement('div');
        button.classList.add('card-btn', 'wide');
        button.innerHTML = `<p><i class="fa ${btnIcon}"></i> ${btnLabel}</p>`;
        profile.querySelector('.engagement').append(button);
        button.onclick = btnEvent;
    })

    // Fetch user's posts
    const posts = await fetch_posts(`user?username=${username}`);
    posts.forEach(post => {
        document.querySelector('#profile-view').append(post);
    });

    // Fit the new items to the masonry layout
    resizeAllItems();
    fade_in();
}


// SERVE FEED PAGE
async function feed_view(feed) {
    console.log('feed_view() called')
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
            `<form class="item" id="post-form">` +
            `<div class="content">` +
            `<div class="desc">` +
            `<textarea name="" id="post-body" placeholder="What's on your mind?"></textarea>` +
            `</div>` +
            `<div class="engagement card-btn wide">` +
            `<input type="submit" value="Submit Post">` +
            `</div></div></form>`;
        document.querySelector('#post-form').onsubmit = compose;
    } else {
        document.querySelector('#feed-view').innerHTML = '';
    }
    
    // Fetch the appropriate page of posts as a promise
    const posts = await fetch_posts(feed)
    posts.forEach(post => {
        document.querySelector('#feed-view').append(post);
    });

    // Fit the new items to the masonry layout, then display them
    resizeAllItems();
    fade_in();
}


// FETCH POSTS
function fetch_posts(feed) {
    // Return the fetch so it's a promise that can be resolved
    let status;
    return fetch(`/api/posts/${feed}`)
    .then(response => {
        status = response.status;
        return response.json()
    })
    .then(data => {
        // Check for errors
        if (!status >= 200 && !status < 300) {
            // TODO: Handle Errors
            console.log(data.error);
        }


        // Create an empty array
        let posts = [];

        // Create an card for each post
        data.forEach(post => {

            const item = document.createElement('form');
            item.classList.add('item');
            item.id = `post-${post.id}`;

            // Grab display name or username
            const user = document.querySelector('.body').dataset.username;
            let name;
            if ( user == post.poster) {
                name = 'You:'
            } else if (post.display_name) {
                name = post.display_name;
            } else {
                name = post.poster;
            }

            let body = post.body;
            body = body.replace(/\r?\n/g, '<br>');

            // Fill in the card template
            item.innerHTML =
                `<input type="hidden" name="id" value="${post.id}">` +
                `<input type="hidden" name="poster" value="${post.poster}">` +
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
            
            // Name is a link to the profile
            item.querySelector('.name').addEventListener('click', () => {
                history.pushState({path: `/user/${post.poster}`}, '', `/user/${post.poster}`);
                profile_view(post.poster);
            });

            // Add Edit button for user's own posts
            if (user == post.poster) {
                const editBtn = document.createElement('div');
                editBtn.classList.add("card-btn", "orig");
                editBtn.innerHTML = `<p>Edit</p>`;
                item.querySelector('.engagement').prepend(editBtn);
                editBtn.onclick = (event) => edit_post(event);
            }

            // Different Like button for different situations
            let likeLabel, likeIcon, likeEvent;
            if (user == post.poster || document.querySelector('.body').dataset.authenticated == 'False') {
                likeLabel = `Likes: ${post.likes.length}`;
                likeIcon = 'fa-heart';
                likeEvent = null;
            } else if (post.likes.includes(user)) {
                likeLabel = `Liked ( ${post.likes.length} )`;
                likeIcon = 'fa-heart';
                likeEvent = () => like_post(post.id);
            } else {
                likeLabel = `Like ( ${post.likes.length} )`;
                likeIcon = 'fa-heart-o';
                likeEvent = () => like_post(post.id);
            }
            const likeBtn = document.createElement('div');
            likeBtn.classList.add('card-btn', 'like-btn', 'orig');
            likeBtn.innerHTML = `<p><i class="fa ${likeIcon}"></i> ${likeLabel}</p>`;
            item.querySelector('.engagement').prepend(likeBtn);
            likeBtn.onclick = likeEvent;

            posts.push(item);
        })

        return posts;
        
    })
}


// COMPOSE NEW POSTS
function compose(event) {
    // Prevent form-submission from reloading the page
    event.preventDefault()

    // Send POST request to server
    let status;
    const csrftoken = getCookie('csrftoken');
    fetch('/api/posts', {
        method: 'POST',
        headers: {'X-CSRFToken': csrftoken},
        mode: 'same-origin', // Do not send CSRF token to another domain.
        body: JSON.stringify(document.querySelector('#post-body').value)
    })
    .then(response => {
        status = response.status;
        return response.json()
    })
    .then(data => {
        if (!status >= 200 && !status < 300) {
            // TODO: Handle Errors
            console.log(data.error);            
        }
        // TODO: Success alert
        feed_view('all');
    })
}


// LIKE POSTS
function like_post(post) {
    // Send a PUT request to add or remove user from post's likes
    let status;
    const csrftoken = getCookie('csrftoken');
    fetch(`/api/posts/${post}`, {
        method: 'PUT',
        headers: {'X-CSRFToken': csrftoken},
        mode: 'same-origin',
        body: JSON.stringify({
            like: true
        })
    })
    .then(response => {
        status = response.status;
        return response.json()
    })
    .then(data => {
        // Handle errors
        if (!status >= 200 && !status < 300) {
            console.log(data.error);
            return
        }

        // Update like button
        const element = document.querySelector(`#post-${post}`);
        const button = element.querySelector('.like-btn');
        const user = document.querySelector('.body').dataset.username;

        if (data.post.likes.includes(user)) {
            button.innerHTML =
                `<p><i class="fa fa-heart"></i> Liked ( ${data.post.likes.length} )</p>`;
        } else {
            button.innerHTML =
                `<p><i class="fa fa-heart-o"></i> Like ( ${data.post.likes.length} )</p>`;
        }
    })
}


// CHANGE POST APPEARANCE INTO EDIT FORM
function edit_post(event) {    
    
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
    textArea.style.height = `${descHeight + 10}px`;
    textArea.name = 'body';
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
    save.innerHTML = '<input type="submit" value="Save">';
    const cancel = document.createElement('div');
    cancel.addEventListener('click', () => cancel_post_edit(post));
    cancel.classList.add('card-btn', 'alt');
    cancel.innerHTML = '<p>Cancel</p>';
    post.querySelector('.engagement').append(save, cancel);

    // Add event listener for form submission
    post.onsubmit = (event) => push_post_edit(event, post);

    // Set focus to the end of the textarea so users can begin typing
    textArea.focus();
    textArea.setSelectionRange(textArea.value.length, textArea.value.length);
}


// RETURN POST TO NORMAL APPEARANCE
function cancel_post_edit(post) {

    // Remove the editing styling
    post.querySelector('.head').classList.remove('editing');
    post.querySelector('.engagement').classList.remove('editing');

    // Remove editing elements and restore original ones.
    post.querySelector('.desc > textarea').remove();
    post.querySelector('.desc > p').style.display = 'block';
    post.querySelector('.label').remove();
    post.querySelectorAll('.alt').forEach(element => element.remove());

}


// PUSH POST EDITS TO SERVER
async function push_post_edit(event, post) {
    event.preventDefault();

    // Grab the form
    const form = event.target;
    let id = form.getAttribute('id');
    id = id.split('-')[1];

    // TODO: Push Edit to the server using a PUT request
    let status;
    const csrftoken = getCookie('csrftoken');
    await fetch(`/api/posts/${id}`, {
        method: 'PUT',
        headers: {'X-CSRFToken': csrftoken},
        mode: 'same-origin', // Do not send CSRF token to another domain.
        body: JSON.stringify({
            body: form.querySelector('.desc > textarea').value
        })
    })
    .then(response => {
        status = response.status;
        return response.json()
    })
    .then(data => {
        // Handle errors
        if (!status >= 200 && !status < 300) {
            console.log(data.error);
            return
        }

        // Report Success
        console.log(data.success);

        // Remove edit styling and restore normal item view
        let body = data.post.body;
        body = body.replace(/\r?\n/g, '<br>');
        post.querySelector('.desc > p').innerHTML = body;
        cancel_post_edit(post)   
        
        // Adjust the layout with the new content size
        resizeAllItems();
    })
}


// TODO: FOLLOW USERS
function follow_user(user) {
    let status;
    const csrftoken = getCookie('csrftoken');
    fetch(`/api/users/${user}`, {
        method: 'PUT',
        headers: {'X-CSRFToken': csrftoken},
        mode: 'same-origin',
        body: JSON.stringify({
            action: 'follow'
        })
    })
    .then(response => {
        status = response.status;
        return response = response.json()
    })
    .then(data => {
        console.table(data);

        // Handle errors
        if (!status >= 200 && !status < 300) {
            console.log(data.error);
            return
        }

        // Update Follow Button and Follower Count
        const element = document.querySelector(`#user-${data.profile.id}`);
        const button = element.querySelector('.wide');
        const user = document.querySelector('.body').dataset.username;

        // Follow Button
        if (data.profile.followers.includes(user)) {
            button.innerHTML =
                `<p><i class="fa fa-check-circle"></i> Following</p>`;
        } else {
            button.innerHTML =
                `<p><i class="fa fa-circle-o"></i> Follow</p>`;
        }

        // Follower Count
        let following, followers;
        if (data.profile.following.length == 1) {
            following = 'user'
        } else {
            following = 'users'
        }
        if (data.profile.followers.length == 1) {
            followers = 'user';
        } else {
            followers = 'users';
        }

        element.querySelector('.follow').innerHTML =
            `<strong>Following:</strong> ${data.profile.following.length} ${following}.<br>` +
            `<strong>Followers:</strong> ${data.profile.followers.length} ${followers}.`;
    })
}


// TODO: EDIT PROFILE
function edit_profile() {

}


// TODO: CANCEL PROFILE EDIT
function cancel_profile_edit() {

}


// TODO: PUSH PROFILE EDITS TO SERVER
function push_profile_edit() {

}


// DIRECT TO CORRECT PAGE
function directory(path, isPopstate) {
    if (path == '/login') {
        if (isPopstate == false) {history.pushState({path: '/login'}, '', '/login');}
        login_view();
    } else if (path == '/register') {
        if (isPopstate == false) {history.pushState({path: '/register'}, '', '/register');}
        register_view();
    } else if (path == '/following') {
        if (isPopstate == false) {history.pushState({path: `/following`}, '', `/following`);}
        feed_view('following')
    } else if (path.startsWith('/user')) {
        determine_profile(path, isPopstate);
    } else {
        if (isPopstate == false) {history.pushState({path: '/all'}, '', '/all');}
        feed_view('all');
    }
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


// FADE-IN ANIMATION
function fade_in() {
    const items = document.querySelectorAll('.item');

    items.forEach( (item, index) => {
        setTimeout( () => {
            item.style.opacity = 1;
            item.style.transform = 'translateY(0)';
        }, index * 50);
    })
}


// GET CSRF TOKEN (Taken from Django documentation)
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            // Does this cookie string begin with the name we want?
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}