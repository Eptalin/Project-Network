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
        isPopstate = true;
        history.pushState({path: '/all'}, '', '/all');
        directory(path, isPopstate);
    });
    if (document.querySelector('main').dataset.authenticated == 'True') {
        document.querySelector('#profile').addEventListener('click', () => {
            const username = document.querySelector('.body').dataset.username
            const profilePath = `/user/${username}`;
            isPopstate = true;
            history.pushState({path: `/user/${username}`}, '', `/user/${username}`);
            determine_profile(profilePath, isPopstate);
        });
        document.querySelector('#following').addEventListener('click', () => {
            path = '/following';
            isPopstate = true;
            history.pushState({path: '/following'}, '', '/following');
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

    // Disable pagination
    document.querySelector('#pagination').style.display = 'none';
    document.querySelector('main').style.minHeight = '100vh';
    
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
    // If user is signed in, redirect to the index page
    if (document.querySelector('.body').dataset.authenticated == 'True') {
        feed_view('all');
        return;
    }

    // Disable pagination
    document.querySelector('#pagination').style.display = 'none';
    document.querySelector('main').style.minHeight = '100vh';
    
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
    if (window.location.search.startsWith('?page=')) {
        let page = window.location.search;
        if (isPopstate == false) {history.pushState({path: `/user/${username + page}`}, '', `/user/${username + page}`)}
        page = page.split('?')[1];
        profile_view(username + '&' + page);
    } else {
        if (isPopstate == false) {history.pushState({path: `/user/${username}`}, '', `/user/${username}`);}
        profile_view(username);
    }
}


// SERVE PROFILE PAGE
async function profile_view(username) {
    
    // Eable pagination
    document.querySelector('#pagination').style.display = 'flex';
    document.querySelector('main').style.minHeight = 'calc(100vh - 40px)';    
    
    // Show profile view and hide other views
    document.querySelector('#feed-view').style.display = 'none';
    document.querySelector('#login-view').style.display = 'none';
    document.querySelector('#register-view').style.display = 'none';
    document.querySelector('#profile-view').style.display = 'grid';
    document.querySelectorAll('.lr-button').forEach(element => {element.style.display = 'flex'});
    document.querySelector('.label').style.display = 'flex';

    // Show title
    if (window.location.search.startsWith('?page=')) {
        const title_page = window.location.search.split('=')[1];
        document.querySelector('#title').innerHTML =
            `Profile &nbsp <span>Pg.${title_page}</span>`;
    } else {
        document.querySelector('#title').innerHTML =
            `Profile`;
    }
    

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
            // Handle Errors
            show_alert(data.message, 'error');
            return
        }

        // Current user's data
        const user = document.querySelector('.body').dataset.username;

        // Select display name if it exists, else username
        let name, display_name;
        if (data.profile.display_name) {
            name = data.profile.display_name;
            display_name = data.profile.display_name;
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
        profile.dataset.username = username;
        profile.dataset.display_name = display_name;
        profile.id = `user-${data.profile.id}`;
        profile.innerHTML =
            `<div class="content">` +
            `<div class="head profile">` +
            `<h3 class="name" id="nametag">${name}</h3>` +
            `<div class="timestamp"><p>Joined ${data.profile.join_date}</p></div>` +
            `</div>` +
            `<div class="desc">` +
            `<h4>About:</h4>` +
            `<p>${bio}</p>` +
            `<hr>` +
            `<p class="follow">` +
            `<strong>Following:</strong> ${data.profile.following.length} ${following}.<br>` +
            `<strong>Followers:</strong> ${data.profile.followers.length} ${followers}.</p>` +
            `</div>` +
            `<div class="engagement profile">` +
            `</div></div></div>`;
        document.querySelector('#profile-view').append(profile);

        // Add Edit or Follow contextually
        const button = document.createElement('div');
        
        let btnLabel, btnIcon, btnEvent;
        if (document.querySelector('.body').dataset.authenticated == 'False') {
            // No Button
            button.classList.add('unclickable');
            btnLabel = '';
            btnIcon = null;
            btnEvent = null;
        } else if (user == username) {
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

        button.classList.add('card-btn', 'wide', 'clickable');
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
    
    // Eable pagination
    document.querySelector('#pagination').style.display = 'flex';
    document.querySelector('main').style.minHeight = 'calc(100vh - 40px)';     
    
    // Show posts view and hide other views
    document.querySelector('#profile-view').style.display = 'none';
    document.querySelector('#login-view').style.display = 'none';
    document.querySelector('#register-view').style.display = 'none';
    document.querySelector('#feed-view').style.display = 'grid';

    // Show the feed name
    if (feed.startsWith('all')) {
        if (window.location.search.startsWith('?page=')) {
            const title_page = window.location.search.split('=')[1];
            document.querySelector('#title').innerHTML =
                `All &nbsp <span>Pg.${title_page}</span>`;
        } else {
            document.querySelector('#title').innerHTML = 'All';
        }
    } else if (feed.startsWith('following')) {
        if (window.location.search.startsWith('?page=')) {
            const title_page = window.location.search.split('=')[1];
            document.querySelector('#title').innerHTML =
                `Following &nbsp <span>Pg.${title_page}</span>`;
        } else {
            document.querySelector('#title').innerHTML = 'Following';
        }
    }

    // Reset body content: New post form or blank
    if (feed.startsWith('all') && document.querySelector('.body').dataset.authenticated == 'True') {
        document.querySelector('#feed-view').innerHTML =
            `<form class="item" id="post-form">` +
            `<div class="content">` +
            `<div class="desc">` +
            `<textarea name="" id="post-body" placeholder="What's on your mind?"></textarea>` +
            `</div>` +
            `<div class="engagement card-btn wide clickable">` +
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
            // Handle Errors
            show_alert(data.message, 'error');
            return
        }

        // Set the pagination UI
        pagination(data.current_page, data.max_page);

        // Create an empty array
        let posts = [];

        // Create an card for each post
        data.posts.forEach(post => {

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

            // Contextually add the 'edited' icon
            let edited = '';
            if (post.edited == true) {
                edited = `<i class="fa fa-pencil"></i>`;
            }

            // Format the body text
            let body = post.body;
            body = body.replace(/\r?\n/g, '<br>');

            // Fill in the card template
            item.innerHTML =
                `<input type="hidden" name="id" value="${post.id}">` +
                `<input type="hidden" name="poster" value="${post.poster}">` +
                `<div class="content">` +
                `<div class="head">` +
                `<h3 class="name">${name}</h3>` +
                `<div class="timestamp"><p>${edited} &nbsp ${post.timestamp}</p></div>` +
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
                editBtn.classList.add("card-btn", "orig", "clickable");
                editBtn.innerHTML = `<p>Edit</p>`;
                item.querySelector('.engagement').prepend(editBtn);
                editBtn.onclick = (event) => edit_post(event);
            }

            // Different Like button for different situations
            let btnClass, likeLabel, likeIcon, likeEvent;
            if (user == post.poster || document.querySelector('.body').dataset.authenticated == 'False') {
                likeLabel = `Likes: ${post.likes.length}`;
                likeIcon = 'fa-heart';
                likeEvent = null;
            } else if (post.likes.includes(user)) {
                btnClass = 'clickable';
                likeLabel = `Liked ( ${post.likes.length} )`;
                likeIcon = 'fa-heart';
                likeEvent = () => like_post(post.id);
            } else {
                btnClass = 'clickable';
                likeLabel = `Like ( ${post.likes.length} )`;
                likeIcon = 'fa-heart-o';
                likeEvent = () => like_post(post.id);
            }
            const likeBtn = document.createElement('div');
            likeBtn.classList.add('card-btn', 'like-btn', 'orig', btnClass);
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
            // Handle Errors
            show_alert(data.message, 'error');
            return
        }

        // Success alert
        show_alert(data.message, 'success');

        path = '/all';
        isPopstate = true;
        history.pushState({path: '/all'}, '', '/all');
        directory(path, isPopstate);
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
            show_alert(data.message, 'error');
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


// STYLE POST AS AN EDIT FORM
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
    save.classList.add('card-btn', 'alt', 'clickable');
    save.innerHTML = '<input type="submit" value="Save">';
    const cancel = document.createElement('div');
    cancel.addEventListener('click', () => cancel_post_edit(post));
    cancel.classList.add('card-btn', 'alt', 'clickable');
    cancel.innerHTML = '<p>Cancel</p>';
    post.querySelector('.engagement').append(save, cancel);

    // Add event listener for form submission
    post.onsubmit = (event) => push_post_edit(event, post);

    // Set focus to the end of the textarea so users can begin typing
    textArea.focus();
    textArea.setSelectionRange(textArea.value.length, textArea.value.length);

    // Resize to fit content
    resizeAllItems();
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

    // Resize items
    resizeAllItems();
}


// PUSH POST EDITS TO SERVER
async function push_post_edit(event, post) {
    event.preventDefault();

    // Grab the form
    const form = event.target;
    let id = form.getAttribute('id');
    id = id.split('-')[1];

    // Push Edit to the server using a PUT request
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
            show_alert(data.message, 'error');
            return
        }

        // Report Success
        show_alert(data.message, 'success');

        // Update post with new body, and add 'edited' icon
        let body = data.post.body;
        body = body.replace(/\r?\n/g, '<br>');
        post.querySelector('.desc > p').innerHTML = body;

        post.querySelector('.timestamp').innerHTML =
            `<p><i class="fa fa-pencil"></i> &nbsp ${data.post.timestamp}</p>`;
        
        // Return to normal styling and fix the layout
        cancel_post_edit(post);
        resizeAllItems();
    })
}


// FOLLOW USERS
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
        // Handle errors
        if (!status >= 200 && !status < 300) {
            show_alert(data.message, 'error');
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


// STYLE PROFILE AS AN EDIT FORM
function edit_profile(profile_id) {
    
    // Store the selected card and desc p DOM elements
    const profile = document.querySelector(`#user-${profile_id}`);
    const desc = profile.querySelector('.desc');

    // Style the card for editing
    profile.querySelector('.head').classList.add('editing');
    profile.querySelector('.engagement').classList.add('editing');
    profile.querySelector('hr').classList.add('editing');

    // Grab the text and height from the profile for pre-fill data
    const descHeight = desc.querySelector('p').offsetHeight;
    let descText = desc.querySelector('p').innerHTML;
    descText = descText.replaceAll('<br>', '\n');

    // Replace the profile content with a textarea
    desc.querySelector('p').style.display = 'none';
    const hr = desc.querySelector('hr');
    const textArea = document.createElement('textarea');
    textArea.style.height = `${descHeight + 10}px`;
    textArea.name = 'body';
    textArea.innerHTML = `${descText}`;
    desc.insertBefore(textArea, hr);

    // Add a Display Name field
    const textFieldLabel = document.createElement('h4');
    textFieldLabel.innerHTML ='Display Name: <span>(Optional)</span>';
    const textField = document.createElement('input');
    textField.type = 'text';
    textField.placeholder = "(none)";
    if (profile.dataset.display_name != "undefined") {
        textField.value = profile.dataset.display_name;
    }
    desc.prepend(textFieldLabel, textField);

    // Replace the username with 'Editing'
    const label = document.createElement('h3');
    label.classList.add('label');
    label.innerHTML = 'Editing . . .'
    profile.querySelector('.head').prepend(label);

    // Replace Edit & Like buttons with Save & Cancel buttons
    const save = document.createElement('div');
    save.classList.add('card-btn', 'alt', 'clickable');
    save.innerHTML = '<input type="submit" value="Save">';
    const cancel = document.createElement('div');
    cancel.addEventListener('click', () => {
        profile.querySelector('hr').classList.remove('editing');
        textField.remove();
        textFieldLabel.remove();
        cancel_post_edit(profile);
    });
    cancel.classList.add('card-btn', 'alt', 'clickable');
    cancel.innerHTML = '<p>Cancel</p>';
    profile.querySelector('.engagement').append(save, cancel);

    // Add event listener for form submission
    profile.onsubmit = (event) => push_profile_edit(event, profile);

    // Set focus to the end of the textarea so users can begin typing
    textArea.focus();
    textArea.setSelectionRange(textArea.value.length, textArea.value.length);

    // Resize to fit the screen better
    resizeAllItems();
}


// PUSH PROFILE EDITS TO SERVER
async function push_profile_edit(event, profile) {
    event.preventDefault();

    // Grab user ID from profile
    let id = profile.getAttribute('id');
    id = id.split('-')[1];

    // Push Edit to the server using a PUT request
    let status;
    const csrftoken = getCookie('csrftoken');
    await fetch(`/api/users/${id}`, {
        method: 'PUT',
        headers: {'X-CSRFToken': csrftoken},
        mode: 'same-origin', // Do not send CSRF token to another domain.
        body: JSON.stringify({
            action: "edit_profile",
            bio: profile.querySelector('.desc > textarea').value,
            display_name: profile.querySelector('.desc > input').value
        })
    })
    .then(response => {
        status = response.status;
        return response.json();
    })
    .then(data => {
        // Handle errors
        if (!status >= 200 && !status < 300) {
            show_alert(data.message, 'error');
            return
        }    

        show_alert(data.message, 'success');
        
        // Update bio with new content
        let bio = data.profile.bio;
        bio = bio.replace(/\r?\n/g, '<br>');
        profile.querySelector('.desc > p').innerHTML = bio;

        // Update profile dataset and name with username/display name
        if (data.profile.display_name) {
            profile.dataset.display_name = data.profile.display_name;
            profile.querySelector('#nametag').innerHTML = data.profile.display_name;
        } else {
            profile.dataset.display_name = '';
            profile.querySelector('#nametag').innerHTML = data.profile.username;
        }

        // Return to normal styling and fix the layout
        profile.querySelector('hr').classList.remove('editing');
        profile.querySelector('.desc > input').remove();
        profile.querySelector('.desc > h4').remove();      
        cancel_post_edit(profile);
        resizeAllItems();
    })
}


// ALERT POP-UP
function show_alert(message, status) {
    // Select the alert and reset its position just in case
    alert = document.querySelector('#alert');
    alert.classList.remove('popup', 'success', 'error');
    void alert.offsetWidth;
    
    // Insert message and display alert
    alert.innerHTML = message;
    alert.classList.add('popup', status);    
}


// DIRECT TO CORRECT PAGE
function directory(path, isPopstate) {
    
    // Login & Register Pages
    if (path == '/login') {
        if (isPopstate == false) {history.pushState({path: '/login'}, '', '/login');}
        login_view();
    } else if (path == '/register') {
        if (isPopstate == false) {history.pushState({path: '/register'}, '', '/register');}
        register_view();
    } 
    
    // Pages with posts may take a 'page' search
    else if (path.startsWith('/user')) {
        determine_profile(path, isPopstate);
    } 
    else if (path.startsWith('/following')) {
        if (window.location.search.startsWith('?page=')) {
            page = window.location.search;
            if (isPopstate == false) {history.pushState({path: `/following${page}`}, '', `/following${page}`)}
            feed_view(`following${page}`);
        } else {
            if (isPopstate == false) {history.pushState({path: `/following`}, '', `/following`);}
            feed_view('following')
        }
    } 
    else {
        if (window.location.search.startsWith('?page=')) {
            page = window.location.search;
            if (isPopstate == false) {history.pushState({path: `/all${page}`}, '', `/all${page}`)}
            feed_view(`all${page}`);
        } else {
            if (isPopstate == false) {history.pushState({path: '/all'}, '', '/all');}
            feed_view('all');
        }
    }
}


// PAGINATION
function pagination(current, max) {
    
    const paginator = document.querySelector('#pagination');
    const previous_btn = paginator.querySelector('.left');
    const next_btn = paginator.querySelector('.right')

    // Reset the class list for the buttons
    paginator.querySelectorAll('.lr-btn').forEach( button => {
        if (button.classList.contains('end')) {
            button.classList.remove('end');
        };
    });

    // Set label text
    paginator.querySelector('.label').innerHTML =
        `Page ${current} of ${max}`;

    // Remove old onclick event handlers
    previous_btn.onclick = () => {};
    next_btn.onclick = () => {};

    const path = window.location.pathname;
    let page;

    // Previous button
    if (current == 1) {
        // Disable button if on the first page
        previous_btn.classList.add('end');
    } else {
        // Add new event listener
        previous_btn.onclick = () => {
            // Set the page search query
            page = `?page=${current - 1}`;
            
            // Profile page
            if (path.startsWith('/user')) {
                const username = path.split('/')[2]
                history.pushState({path: `/user/${username + page}`}, '', `/user/${username + page}`)
                page = page.split('?')[1];
                profile_view(username + '&' + page);
            } 
            // Following feed
            else if (path.startsWith('/following')) {
                history.pushState({path: `/following${page}`}, '', `/following${page}`)
                feed_view(`following${page}`);
            } 
            // All feed
            else if (path.startsWith('/all')) {
                history.pushState({path: `/all${page}`}, '', `/all${page}`)
                feed_view(`all${page}`);
            }
        };
    }
    
    // Next button
    if (current == max) {
        // Disable button if on the last page
        next_btn.classList.add('end');
    } else {
        // Add new event listener
        next_btn.onclick = () => {
            // Set the page search query
            const number = parseInt(current) + 1;
            page = `?page=${number}`;
            
            // Profile page
            if (path.startsWith('/user')) {
                const username = path.split('/')[2]
                history.pushState({path: `/user/${username + page}`}, '', `/user/${username + page}`)
                page = page.split('?')[1];
                profile_view(username + '&' + page);
            } 
            // Following feed
            else if (path.startsWith('/following')) {
                history.pushState({path: `/following${page}`}, '', `/following${page}`)
                feed_view(`following${page}`);
            } 
            // All feed
            else if (path.startsWith('/all')) {
                history.pushState({path: `/all${page}`}, '', `/all${page}`)
                feed_view(`all${page}`);
            }
        };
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