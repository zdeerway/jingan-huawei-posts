const posts = window.campaignPosts;
const viewer = document.querySelector("#photo-viewer");
const status = document.querySelector("#copy-status");
let statusTimer;

function notify(message) {
  clearTimeout(statusTimer);
  status.textContent = message;
  statusTimer = setTimeout(() => { status.textContent = ""; }, 2800);
}

function copyWithSelection(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
  document.body.append(field);
  field.select();
  field.setSelectionRange(0, text.length);
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
  }
}

async function copyText(text, renderedText, message) {
  try {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        if (!copyWithSelection(text)) throw new Error("Copy unavailable");
      }
    } else if (!copyWithSelection(text)) {
      throw new Error("Copy unavailable");
    }
    notify(message);
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(renderedText);
    selection.removeAllRanges();
    selection.addRange(range);
    notify("请长按选中的文字复制");
  }
}

function renderPost(post) {
  const title = document.querySelector("#post-title");
  const body = document.querySelector("#post-body");
  title.textContent = post.title;
  for (const text of post.body.split("\n\n")) {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    if (text.startsWith("#")) paragraph.className = "tags";
    body.append(paragraph);
  }
  document.querySelector("#copy-title").addEventListener("click", () => copyText(post.title, title, "标题已复制"));
  document.querySelector("#copy-body").addEventListener("click", () => copyText(post.body, body, "正文和话题已复制"));

  const labels = ["首图", "第二张", "活动规则"];
  post.images.forEach((filename, index) => {
    const source = "photos/" + filename;
    const link = document.createElement("a");
    link.href = source;
    link.className = "photo";
    const img = document.createElement("img");
    img.src = source;
    img.alt = labels[index] + "：华为潮玩店围挡照片";
    img.decoding = "async";
    const label = document.createElement("span");
    label.textContent = labels[index];
    link.append(img, label);
    link.addEventListener("click", (event) => {
      if (!viewer.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const largePhoto = document.querySelector("#large-photo");
      largePhoto.src = source;
      largePhoto.alt = img.alt;
      const savePhoto = document.querySelector("#save-photo");
      savePhoto.href = source;
      savePhoto.download = filename;
      viewer.showModal();
    });
    document.querySelector("#photos").append(link);
  });

  document.querySelector("#post").hidden = false;
}

if (Array.isArray(posts) && posts.length) {
  renderPost(posts[Math.floor(Math.random() * posts.length)]);
} else {
  document.querySelector("#error").hidden = false;
}
