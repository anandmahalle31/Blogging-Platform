/* script.js — handles posts in localStorage, renders index and post pages */
const STORAGE_KEY = 'bloom_posts_v1';

/* Utilities */
function uid() {
  return Math.random().toString(36).slice(2,9);
}
function formatDate(ts) {
  const d = new Date(ts);
  return d.toLocaleString();
}

/* Starter demo posts (only used if no posts exist) */
const starter = [
  {
    id: 'p1',
    title: 'Welcome to Bloom',
    author: 'Admin',
    content: 'This is a demo post to show how Bloom works. Edit or create new posts using the Write page.',
    image: 'https://images.unsplash.com/photo-1506765515384-028b60a970df?w=1200&q=60&auto=format&fit=crop',
    created: Date.now() - 1000*60*60*24*3
  },
  {
    id: 'p2',
    title: 'Tips for writing online',
    author: 'Editor',
    content: 'Short paragraphs, headings, and images help readers scan your content quickly. Keep it friendly and clear.',
    image: 'https://images.unsplash.com/photo-1492724441997-5dc865305da7?w=1200&q=60&auto=format&fit=crop',
    created: Date.now() - 1000*60*60*24*1
  },
  {
    id: 'p3',
    title: 'Why local demos are useful',
    author: 'Dev',
    content: 'This static demo stores posts in your browser. To make it multi-user, you would add a backend API and database.',
    image: 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=1200&q=60&auto=format&fit=crop',
    created: Date.now() - 1000*60*60*10
  }
];

function loadPosts() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if(!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(starter));
    return starter.slice();
  }
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch(e){
    console.error('Failed to parse posts', e);
    return [];
  }
}

function savePosts(posts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

/* INDEX PAGE */
function initIndexPage(){
  const grid = document.querySelector('#posts');
  if(!grid) return;
  const posts = loadPosts().sort((a,b)=>b.created - a.created);
  const tpl = document.querySelector('#post-card-template');

  grid.innerHTML = '';
  posts.forEach(p=>{
    const node = tpl.content.cloneNode(true);
    node.querySelector('.thumb').src = p.image || ('https://via.placeholder.com/900x500?text=No+Image');
    node.querySelector('.thumb').alt = p.title;
    node.querySelector('.title').textContent = p.title;
    node.querySelector('.excerpt').textContent = (p.content.length>120)? p.content.slice(0,120)+'…' : p.content;
    node.querySelector('.author').textContent = p.author || 'Anonymous';
    node.querySelector('.date').textContent = formatDate(p.created);
    node.querySelector('.read-more').href = 'post.html?id='+encodeURIComponent(p.id);
    grid.appendChild(node);
  });

  if(posts.length===0){
    grid.innerHTML = '<p class="muted">No posts yet — write the first one!</p>';
  }
}

/* POST PAGE */
function initPostPage(){
  const root = document.querySelector('#post-root');
  if(!root) return;
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const posts = loadPosts();
  const post = posts.find(p=>p.id===id);
  if(!post){
    root.innerHTML = '<div class="post"><h2>Post not found</h2><p class="muted">Return <a href="index.html">home</a>.</p></div>';
    return;
  }

  root.innerHTML = `
    <article class="post">
      <img style="width:100%;border-radius:8px;margin-bottom:12px;max-height:420px;object-fit:cover" src="${post.image||'https://via.placeholder.com/1200x600?text=No+Image'}" alt="${post.title}">
      <h1>${post.title}</h1>
      <div class="meta muted">${post.author||'Anonymous'} · ${formatDate(post.created)}</div>
      <div style="margin-top:1rem;white-space:pre-wrap">${escapeHtml(post.content)}</div>
      <div style="margin-top:1rem"><a class="ghost" href="index.html">Back to home</a></div>
    </article>
  `;
}

/* NEW POST PAGE */
function initNewPostPage(){
  const form = document.querySelector('#post-form');
  if(!form) return;
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const title = document.querySelector('#title').value.trim();
    const author = document.querySelector('#author').value.trim() || 'Anonymous';
    const image = document.querySelector('#image').value.trim();
    const content = document.querySelector('#content').value.trim();
    if(!title || !content) return alert('Please add title and content.');
    const posts = loadPosts();
    const newPost = {
      id: uid(),
      title, author, image, content, created: Date.now()
    };
    posts.push(newPost);
    savePosts(posts);
    location.href = 'post.html?id=' + encodeURIComponent(newPost.id);
  });
}

/* helper to avoid XSS when inserting content */
function escapeHtml(s){
  return s.replace(/[&<>"']/g, (m)=>{
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];
  });
}

/* Expose for pages */
window.initIndexPage = initIndexPage;
window.initPostPage = initPostPage;
window.initNewPostPage = initNewPostPage;
