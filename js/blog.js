import { posts, postItem } from "./post-list.js";
document.querySelector("#posts").append(...posts.map(p => postItem(p, "h2")));
