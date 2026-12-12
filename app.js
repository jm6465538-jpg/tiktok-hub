const feed = document.getElementById("feed");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const dialog = document.getElementById("linkDialog");
const linkForm = document.getElementById("linkForm");
const linkInput = document.getElementById("linkInput");
const linkResult = document.getElementById("linkResult");

if (new URLSearchParams(window.location.search).get("setup") === "tiktok") {
  openLinkDialog();
  linkResult.innerHTML = `
    <p>Copy <strong>.env.example</strong> to <strong>.env</strong>, add your TikTok Developer client key and client secret, then restart the server.</p>
    <p>Register <strong>${window.location.origin}/auth/tiktok/callback</strong> as the app redirect URI.</p>
  `;
}

const posts = [
  {
    creator: "@adventure.daily",
    name: "Maya",
    caption: "The view was worth the early start 🌅 #travel #nature",
    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 900 1600'%3E%3Cdefs%3E%3ClinearGradient id='g' x2='0' y2='1'%3E%3Cstop stop-color='%238ec5ff'/%3E%3Cstop offset='.55' stop-color='%23f8b6a3'/%3E%3Cstop offset='1' stop-color='%23374d31'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='900' height='1600' fill='url(%23g)'/%3E%3Ccircle cx='650' cy='380' r='110' fill='%23fff4b8'/%3E%3Cpath d='M0 1050L260 650l180 240 220-360 240 520v550H0z' fill='%23334a36'/%3E%3Cpath d='M0 1180L260 820l170 200 250-300 220 460v420H0z' fill='%23233a29'/%3E%3C/svg%3E",
    url: "https://www.tiktok.com/@tiktok"
  },
  {
    creator: "@makeitbright",
    name: "Jordan",
    caption: "One tiny room, one big transformation ✨ #design #diy",
    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 900 1600'%3E%3Crect width='900' height='1600' fill='%23ddd1bd'/%3E%3Crect x='70' y='160' width='760' height='880' rx='12' fill='%23f7f3ea'/%3E%3Crect x='115' y='220' width='300' height='380' fill='%23a7cad5'/%3E%3Crect x='450' y='220' width='320' height='380' fill='%23e7b98e'/%3E%3Crect x='115' y='650' width='655' height='330' rx='10' fill='%23bd8c66'/%3E%3Ccircle cx='450' cy='1060' r='170' fill='%23eee2c9'/%3E%3Cpath d='M110 1240h680v360H110z' fill='%23b28a68'/%3E%3C/svg%3E",
    url: "https://www.tiktok.com/@tiktok"
  },
  {
    creator: "@tasteclub",
    name: "Alex",
    caption: "Trying the trend and it actually worked! #food #easyrecipe",
    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 900 1600'%3E%3Crect width='900' height='1600' fill='%232c1612'/%3E%3Ccircle cx='450' cy='700' r='330' fill='%23f2ead7'/%3E%3Ccircle cx='450' cy='700' r='270' fill='%23efb66d'/%3E%3Ccircle cx='450' cy='700' r='205' fill='%23d94e38'/%3E%3Ccircle cx='450' cy='700' r='80' fill='%23f5d36f'/%3E%3Cpath d='M150 1190h600v410H150z' fill='%23544b43'/%3E%3C/svg%3E",
    url: "https://www.tiktok.com/@tiktok"
  }
];

function renderPosts(items) {
  if (!items.length) {
    feed.innerHTML = '<div class="empty"><h2>No posts found</h2><p>Try another search.</p></div>';
    return;
  }

  feed.innerHTML = items.map((post, index) => `
    <article class="video-card">
      <div class="creator-avatar" role="img" aria-label="${post.name}"></div>
      <div>
        <div class="creator-row">
          <strong>${post.creator}</strong>
          <span>· ${post.name}</span>
          <button class="follow-button" type="button" data-follow="${index}">Follow</button>
        </div>
        <p class="caption">${post.caption}</p>
        <div class="video" data-url="${post.url}" tabindex="0" role="button" aria-label="Open TikTok video">
          <img src="${post.image}" alt="" />
          <div class="video-overlay"><button class="play" type="button" aria-label="Play">▶</button></div>
        </div>
      </div>
    </article>
  `).join("");
}

renderPosts(posts);

feed.addEventListener("click", (event) => {
  const follow = event.target.closest("[data-follow]");
  if (follow) {
    const following = follow.textContent === "Following";
    follow.textContent = following ? "Follow" : "Following";
    follow.style.color = following ? "var(--pink)" : "#fff";
    follow.style.borderColor = following ? "var(--pink)" : "#777";
    return;
  }

  const video = event.target.closest(".video");
  if (video) openLinkDialog(video.dataset.url);
});

feed.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches(".video")) {
    event.preventDefault();
    openLinkDialog(event.target.dataset.url);
  }
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const term = searchInput.value.trim().toLowerCase();
  if (!term) {
    renderPosts(posts);
    return;
  }
  renderPosts(posts.filter((post) =>
    `${post.creator} ${post.name} ${post.caption}`.toLowerCase().includes(term)
  ));
});

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelector(".nav-item.active")?.classList.remove("active");
    item.classList.add("active");
    if (item.dataset.view === "explore") openLinkDialog();
  });
});

document.getElementById("loginButton").addEventListener("click", async () => {
  try {
    const response = await fetch("/api/tiktok/status");
    if (!response.ok) throw new Error("Login server unavailable");
    const status = await response.json();
    if (status.loggedIn) {
      linkResult.innerHTML = `<a class="profile-link" href="/api/tiktok/logout">Log out of TikTok</a>`;
      openLinkDialog();
      return;
    }
  } catch {}

  openLinkDialog();
  linkResult.innerHTML = `
    <p>Official TikTok Login needs a server deployment. GitHub Pages hosts the static app only.</p>
    <p>GitHub repository: <a class="profile-link" href="https://github.com/jm6465538-jpg/tiktok-hub" target="_blank" rel="noopener noreferrer">Open source code ↗</a></p>
  `;
});
document.getElementById("uploadButton").addEventListener("click", () => openLinkDialog());
document.getElementById("profileButton").addEventListener("click", () => openLinkDialog());
document.getElementById("closeDialog").addEventListener("click", () => dialog.close());

linkForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const url = linkInput.value.trim();
  if (!isTikTokUrl(url)) {
    linkResult.innerHTML = '<p style="color:#fe2c55">Please enter a valid www.tiktok.com URL.</p>';
    return;
  }

  const videoMatch = url.match(/\/video\/(\d+)/);
  if (videoMatch) {
    const videoId = videoMatch[1];
    linkResult.innerHTML = `
      <div class="embed-wrap">
        <iframe src="https://www.tiktok.com/player/v1/${videoId}?controls=1&progressBar=1" allow="fullscreen" title="TikTok video"></iframe>
      </div>
    `;
  } else {
    linkResult.innerHTML = `<a class="profile-link" href="${escapeAttribute(url)}" target="_blank" rel="noopener noreferrer">Open this TikTok page ↗</a>`;
  }
});

function openLinkDialog(value = "") {
  linkResult.innerHTML = "";
  linkInput.value = value;
  dialog.showModal();
}

function isTikTokUrl(value) {
  try {
    const url = new URL(value);
    return ["www.tiktok.com", "tiktok.com", "vm.tiktok.com"].includes(url.hostname);
  } catch {
    return false;
  }
}

function escapeAttribute(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}
