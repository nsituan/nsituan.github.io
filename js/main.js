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

    // Công bố khoa học
    const m = p.metrics || {};
    $("metrics").innerHTML = [
      ["citations", "Trích dẫn"],
      ["hIndex", "h-index"],
      ["i10Index", "i10-index"],
      ["count", "Công bố"],
    ]
      .map(([k, label]) => {
        const v = k === "count" ? (p.publications || []).length : m[k];
        return v || v === 0 ? `<div class="metric"><b>${esc(v)}</b><span>${label}</span></div>` : "";
      })
      .join("") +
      (m.scholarUrl ? `<a class="metric" href="${esc(m.scholarUrl)}" target="_blank" rel="noopener"><b>↗</b><span>Google Scholar</span></a>` : "");
    if (m.source) $("metrics").insertAdjacentHTML("afterend", `<p class="meta" style="margin:-12px 0 20px">${esc(m.source)}</p>`);
    const pubs = [...(p.publications || [])].sort((a, b) => (b.year || 0) - (a.year || 0));
    const me = p.authorName || "";
    const pubHTML = (pu) => `
      <li>
        <span class="year">${esc(pu.year || "")}</span>
        <div>
          ${pu.url ? `<a class="ptitle" href="${esc(pu.url)}" target="_blank" rel="noopener">${esc(pu.title)}</a>` : `<span class="ptitle">${esc(pu.title)}</span>`}
          <div class="authors">${me ? esc(pu.authors).replaceAll(esc(me), `<b>${esc(me)}</b>`) : esc(pu.authors)}</div>
          <div class="venue">${esc(pu.venue || "")}</div>
        </div>
        ${pu.citations ? `<span class="cites">${esc(pu.citations)} trích dẫn</span>` : ""}
      </li>`;
    const LIMIT = 10;
    $("pub-list").innerHTML = pubs.slice(0, LIMIT).map(pubHTML).join("");
    if (pubs.length > LIMIT) {
      $("pub-more").hidden = false;
      $("pub-more").textContent = `Xem tất cả (${pubs.length})`;
      $("pub-more").onclick = () => {
        $("pub-list").innerHTML = pubs.map(pubHTML).join("");
        $("pub-more").hidden = true;
      };
    }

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
    hide("publications", !pubs.length);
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
