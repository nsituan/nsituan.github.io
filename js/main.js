// Theme toggle (dùng chung)
document.getElementById("theme-toggle")?.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("theme", next);
});

const $ = (id) => document.getElementById(id);
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtDate = (d) => new Date(d).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

async function loadJSON(path) {
  // thêm query để tránh cache khi vừa cập nhật nội dung
  const res = await fetch(`${path}?v=${Date.now()}`);
  if (!res.ok) throw new Error(`Không tải được ${path}`);
  return res.json();
}

async function init() {
  try {
    const [p, posts] = await Promise.all([loadJSON("data/profile.json"), loadJSON("data/posts.json")]);

    document.title = `${p.name} — ${p.title}`;
    $("logo").textContent = p.name.split(" ").pop();
    $("name").textContent = p.name;
    $("title").textContent = p.title;
    $("tagline").textContent = p.tagline;
    $("avatar").src = p.avatar;
    $("footer-name").textContent = p.name;
    $("year").textContent = new Date().getFullYear();
    $("updated").textContent = p.updated ? fmtDate(p.updated) : "";

    $("socials").innerHTML = (p.socials || [])
      .map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`)
      .join("");

    $("about-text").innerHTML = (p.about || []).map((t) => `<p>${esc(t)}</p>`).join("");
    $("skills").innerHTML = (p.skills || []).map((s) => `<span class="tag">${esc(s)}</span>`).join("");

    $("project-list").innerHTML = (p.projects || [])
      .map(
        (pr) => `
      <div class="card">
        <h3>${esc(pr.name)}</h3>
        <p>${esc(pr.description)}</p>
        <div class="tags">${(pr.tech || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <div class="links">
          ${pr.demo ? `<a href="${esc(pr.demo)}" target="_blank" rel="noopener">Demo ↗</a>` : ""}
          ${pr.source ? `<a href="${esc(pr.source)}" target="_blank" rel="noopener">Mã nguồn ↗</a>` : ""}
        </div>
      </div>`
      )
      .join("");

    $("timeline").innerHTML = (p.experience || [])
      .map(
        (e) => `
      <li>
        <div class="period">${esc(e.period)}</div>
        <h3>${esc(e.role)} · ${esc(e.company)}</h3>
        <p>${esc(e.description)}</p>
      </li>`
      )
      .join("");

    const sorted = [...posts].sort((a, b) => new Date(b.date) - new Date(a.date));
    $("post-list").innerHTML = sorted.length
      ? sorted
          .map(
            (po) => `
      <a class="post-item" href="post.html?slug=${encodeURIComponent(po.slug)}">
        <span class="meta">${fmtDate(po.date)}${po.tags ? " · " + po.tags.map(esc).join(", ") : ""}</span>
        <h3>${esc(po.title)}</h3>
        <p>${esc(po.summary)}</p>
      </a>`
          )
          .join("")
      : "<p>Chưa có bài viết nào.</p>";

    if (p.email) {
      $("email-btn").href = `mailto:${p.email}`;
    } else {
      const first = (p.socials || [])[0];
      $("email-btn").href = first ? first.url : "#";
      $("email-btn").textContent = first ? `Liên hệ qua ${first.label}` : "Liên hệ";
      $("contact").querySelector("p").textContent = "Bạn muốn hợp tác hoặc trò chuyện? Hãy liên hệ với tôi.";
    }

    // Ẩn các mục chưa có dữ liệu
    const hide = (id, empty) => {
      if (!empty) return;
      $(id).style.display = "none";
      document.querySelector(`nav a[href="#${id}"]`)?.style.setProperty("display", "none");
    };
    hide("projects", !(p.projects || []).length);
    hide("experience", !(p.experience || []).length);
    hide("blog", !sorted.length);
  } catch (err) {
    console.error(err);
    $("name").textContent = "Lỗi tải dữ liệu";
    $("tagline").textContent = "Hãy mở trang qua web server (xem README), không mở trực tiếp file.";
  }
}

init();
