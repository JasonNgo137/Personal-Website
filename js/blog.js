import { posts, postItem, showPosts } from "./post-list.js";
showPosts(document.querySelector("#posts"), posts.map(p => postItem(p, "h2")));
