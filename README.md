# NETWORK
#### Video Demo: <https://www.youtube.com/watch?v=JZ-fiFAn9So>
#### Description:
Network is a fully responsive single-page web application where users can register, log in, create posts, follow others, and interact via likes. It was built using Django for the backend and vanilla JavaScript on the frontend. It was developed as a part of Harvard's CS50 Web Programming course.

**Features:**
- User authentication (register, login, logout).
- Create and edit posts.
- Pagination.
- Like/unlike system.
- Follow/unfollow other users.
- Profile pages.

**Technologies Used:**
- Python, Django.
- JavaScript, HTML, SCSS.
- SQLite.

#### Design Considerations:
**Layout & Design:**

Displaying paginated posts 10 to a page was a project requirement, so I used that to guide the general design of my application. Social media applications usually use endless scroll, which really suits a column layout that's pretty ubiquitous among them. 

With this limitation I decided to experiment with a mosaic layout with wide gaps, which gave the page a bit of a bulletin board-like appearance, and helped the paginated view feel more natural.
To go along with that, I coloured the cards similarly to sticky notes. Yellow for posts, pink for profiles, and blue for editing.

The app is of course fully responsive, adjusting the layout to fit screens of any width.

**Pages & Routes:**

This application uses Django on the backend which serves the SPA when users access any url path. Based on the url path, the app uses JavaScript to display the desired view, and sends a fetch request to the appropriate API on Django to load the appropriate content. The application utilises the History API, allowing users to access content again seamlessly through their browser's back and forward buttons.

The default view is the All Posts feed, where users can see all posts from all users, in reverse-chronological order. The mosaic layout displays them in order vertically, but when multiple posts occupy the same row, newer posts will be to the left. Authenticated users also have a New Post form on this page. 

The Following and Profile pages also use the same functions to fetch posts from the server and generate HTML to display them, only with more narrow filters on which posts are returned. The profile page also contains a bio for the user, and some information about their activity on the site.

In the navbar, authenticated users have links to this page, their own profile, a Following feed, and the logout button. Unauthenticated users instead have All Posts, Log In, and Register. As the page becomes more narrow, the sidebar eventually disappears and is replaced by a menu icon in the top right.

The API contains routes for creating and editing posts, fetching posts, liking/unliking posts, registering users, authenticating users, editing users, and following other users.

**What I Learned:**

I experimented with my workflow in this project. In past projects I worked on the backend first, got it sending all the data to the frontend and generating some basic HTML for it next, and lastly dressed it up with additional HTML, CSS and JS. However, that last step always took a long time and caused headaches as I'd have to keep rearranging HTML to try and get it to work how I want. 

As an experiment, I did that first this time. I created the full layout and design using static HTML to mock up how the final product would look and feel to interact with. Once I was happy with it, I then wrote the backend API to generate the data I'd decided it would need, and the JS on the frontend generated HTML in the same format as the template I'd mocked up. It was a much smoother process.

There is still more to improve, though. I left pagination until the end as it was entirely new to me and I wanted to get the basic site working first without it. However, leaving a feature deeply connected to page navigation out until the end was a terrible idea. It required me to rethink my directory function, my functions which fetch data from the server, and my use of the history API.

I'll attempt largely the same workflow on my next project, only ensuring that all my interconnected features are considered from the very beginning.