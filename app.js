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

const storageKey = "tiktok-hub-videos-v2";
let storageNotice = "";
let videos = loadVideos();
renderVideos();

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const term = searchInput.value.trim();
  if (!term) return;
  window.open(
    `https://www.tiktok.com/search?q=${encodeURIComponent(term)}`,
    "_blank",
    "noopener,noreferrer"
  );
});

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelector(".nav-item.active")?.classList.remove("active");
    item.classList.add("active");
    if (item.dataset.view === "explore") {
      window.open("https://www.tiktok.com/explore", "_blank", "noopener,noreferrer");
    }
  });
});

document.getElementById("loginButton").addEventListener("click", async () => {
  window.open("https://www.tiktok.com/login", "_blank", "noopener,noreferrer");
});
document.getElementById("uploadButton").addEventListener("click", () => {
  window.open("https://www.tiktok.com/upload", "_blank", "noopener,noreferrer");
});
document.getElementById("profileButton").addEventListener("click", () => {
  window.open("https://www.tiktok.com/profile", "_blank", "noopener,noreferrer");
});
document.getElementById("addVideoButton").addEventListener("click", () => openLinkDialog());
document.getElementById("closeDialog").addEventListener("click", () => dialog.close());

linkForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const url = linkInput.value.trim();
  const videoId = getTikTokVideoId(url);
  if (!videoId) {
    linkResult.textContent = "Please use a full TikTok video link containing /video/ and its video ID. Short links are not supported.";
    return;
  }

  if (!videos.some((video) => video.id === videoId)) {
    videos.unshift({ id: videoId, url });
    saveVideos();
    renderVideos();
  }
  dialog.close();
  linkInput.value = "";
});

function openLinkDialog(value = "") {
  linkResult.textContent = "";
  linkInput.value = value;
  dialog.showModal();
}

function getTikTokVideoId(value) {
  try {
    const url = new URL(value);
    if (!["www.tiktok.com", "tiktok.com", "m.tiktok.com"].includes(url.hostname)) return null;
    return url.pathname.match(/\/video\/(\d+)/)?.[1] || null;
  } catch {
    return null;
  }
}

function loadVideos() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(saved)
      ? saved.filter((video) =>
        video && typeof video.id === "string" && /^\d+$/.test(video.id) &&
        typeof video.url === "string" && getTikTokVideoId(video.url) === video.id
      )
      : [];
  } catch {
    storageNotice = "Saved videos could not be loaded from this browser.";
    return [];
  }
}

function saveVideos() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(videos));
    storageNotice = "";
  } catch {
    storageNotice = "Videos are available for this session, but your browser could not save them for next time.";
  }
}

function renderVideos() {
  feed.replaceChildren();
  if (storageNotice) {
    const notice = document.createElement("p");
    notice.className = "storage-notice";
    notice.textContent = storageNotice;
    feed.append(notice);
  }
  if (videos.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.innerHTML = "<h2>Your video feed is ready</h2><p>Select <strong>Add video</strong> and paste a full TikTok video URL. Videos play here using TikTok's official player.</p>";
    feed.append(empty);
    return;
  }

  for (const video of videos) {
    const article = document.createElement("article");
    article.className = "video-card";

    const content = document.createElement("div");
    content.className = "video-content";

    const heading = document.createElement("div");
    heading.className = "creator-row";
    const title = document.createElement("strong");
    title.textContent = "TikTok video";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove this video from your feed");
    remove.addEventListener("click", () => {
      videos = videos.filter((savedVideo) => savedVideo.id !== video.id);
      saveVideos();
      renderVideos();
    });
    heading.append(title, remove);

    const player = document.createElement("iframe");
    player.className = "tiktok-player";
    player.src = `https://www.tiktok.com/player/v1/${video.id}?controls=1&progress_bar=1&play_button=1&volume_control=1`;
    player.title = "TikTok video player";
    player.loading = "lazy";
    player.allow = "fullscreen; picture-in-picture; encrypted-media";
    player.referrerPolicy = "strict-origin-when-cross-origin";

    const directLink = document.createElement("a");
    directLink.className = "profile-link";
    directLink.href = video.url;
    directLink.target = "_blank";
    directLink.rel = "noopener noreferrer";
    directLink.textContent = "Open on TikTok ↗";

    content.append(heading, player, directLink);
    article.append(content);
    feed.append(article);
  }
}
