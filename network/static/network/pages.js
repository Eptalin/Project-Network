document.addEventListener('DOMContentLoaded', function () {
    
    // By default, load all posts
    load_posts('all');
    resizeAllItems();
    
    // Use buttons to toggle between views
    document.querySelector('#posts').addEventListener('click', () => load_posts('all'));
    document.querySelector('#profile').addEventListener('click', () => load_profile());
    document.querySelector('#following').addEventListener('click', () => load_posts('following'));

    // Edit posts button
    document.querySelectorAll('.edit').forEach(button => {
        button.onclick = (event) => edit_post(event)
    });

    // Resize grid items on page resize
    window.addEventListener('resize', () => {
        requestAnimationFrame(resizeAllItems);
    });
});


function load_profile() {

    // Show profile view and hide other views
    document.querySelector('#posts-view').style.display = 'none';
    document.querySelector('#profile-view').style.display = 'grid';

    // Show title
    user = document.querySelector('#profile').dataset.name;
    document.querySelector('#title').innerHTML =
        `${user}`;

    // Fit the new items to the masonry layout
    resizeAllItems();
}


function load_posts(feed) {
    
    // Show posts view and hide other views
    document.querySelector('#profile-view').style.display = 'none';
    document.querySelector('#posts-view').style.display = 'grid';

    // Show the feed name
    document.querySelector('#title').innerHTML = 
        `Feed (${feed.charAt(0).toUpperCase() + feed.slice(1)})`;

    
    // Fetch the appropriate page of posts


    // Fit the new items to the masonry layout
    resizeAllItems();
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


function push_edit(post) {
    
    // Remove edit styling and restore normal item view
    cancel_edit(post)   
    
    // TODO: Push Edit to the server using a PUT request
    //       and GET the new body content from the server.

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