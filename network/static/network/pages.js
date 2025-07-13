document.addEventListener('DOMContentLoaded', function () {
    
    // By default, load all posts
    load_posts('all');
    resizeAllItems();
    
    // Use buttons to toggle between views
    document.querySelector('#posts').addEventListener('click', () => load_posts('all'));
    document.querySelector('#profile').addEventListener('click', () => load_profile());
    document.querySelector('#following').addEventListener('click', () => load_posts('following'));
});


function load_profile() {

    // Show profile view and hide other views
    document.querySelector('#posts-view').style.display = 'none';
    document.querySelector('#profile-view').style.display = 'grid';

    // Show title
    user = document.querySelector('#profile').dataset.name;
    document.querySelector('#title').innerHTML =
        `${user}`;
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


// MASONRY LAYOUT

// Resize items on page resize:
window.addEventListener('resize', () => {
    requestAnimationFrame(resizeAllItems);
});

function resizeGridItem(item) {    // Resize an individual item

        const grid =    // Store the grid in a variable
            document.querySelector('#posts-view');
        const rowHeight =    // Get the height of each row
            parseInt(window.getComputedStyle(grid).getPropertyValue('grid-auto-rows'));
        const rowGap =    // Get the height of the row gap
            parseInt(window.getComputedStyle(grid).getPropertyValue('row-gap'));
        const rowSpan =    // Determine how many rows to span
            Math.ceil((item.querySelector('.content').getBoundingClientRect().height+ rowGap) / (rowHeight + rowGap));
        
        item.style.gridRowEnd = `span ${rowSpan}`;    // Apply the row-span styling to the item
}

function resizeAllItems() {    // Resize all of the body items
    items = document.querySelectorAll('.item')

    items.forEach( (item) => {
        resizeGridItem(item);
    });
}