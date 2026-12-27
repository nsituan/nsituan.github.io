document.getElementById("theme-toggle")?.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("theme", next);
});

async function loadPost() {
  const slug = new URLSearchParams(location.search).get("slug");
  const titleEl = document.getElementById("post-title");
  const contentEl = document.getElementById("content");
  try {
    if (!slug || !/^[a-z0-9-]+$/i.test(slug)) throw new Error("Slug không hợp lệ");
    const posts = await (await fetch(`data/posts.json?v=${Date.now()}`)).json();
    const post = posts.find((p) => p.slug === slug);
    if (!post) throw new Error("Không tìm thấy bài viết");

    const res = await fetch(`posts/${slug}.md?v=${Date.now()}`);
    if (!res.ok) throw new Error("Không tải được nội dung");
    const md = await res.text();

    document.title = post.title;
    titleEl.textContent = post.title;
    document.getElementById("meta").textContent =
      new Date(post.date).toLocaleDateString("vi-VN") + (post.tags ? " · " + post.tags.join(", ") : "");
    contentEl.innerHTML = marked.parse(md);
  } catch (e) {
    titleEl.textContent = "Không tìm thấy bài viết";
    contentEl.innerHTML = `<p>${e.message}. <a href="index.html#blog">Quay lại danh sách</a></p>`;
  }
}

loadPost();
