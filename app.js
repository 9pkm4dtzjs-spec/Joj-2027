

const $ = id => document.getElementById(id);

let cfg = {};
let dataReady = null;

const fallback = {
  letter: "هنا هتظهر رسالتك لجوجو...",
  songTitle: "أغنيتنا المفضلة",
  song: null,
  cover: null,
  photos: []
};

async function fetchConfig(file) {
  const url = "./" + encodeURIComponent(file);

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, { cache: "default" });
      if (!response.ok) continue;
      return await response.json();
    } catch (error) {
      if (attempt === 1) console.warn("Could not load", file, error);
    }
  }

  return null;
}

async function load() {
  const files = [
    "config.json",
    "config (1).json",
    "config (2).json",
    "config (3).json",
    "config (4).json",
    "config (5).json",
    "config (6).json",
    "config 2.json",
    "config 9.json"
  ];

  const data = [];

  for (const file of files) {
    const item = await fetchConfig(file);
    if (item) data.push(item);
  }

  const songData = data.find(
    x => typeof x.song === "string" && x.song.length
  );

  const letterData = data.find(
    x => typeof x.letter === "string" && x.letter.trim()
  );

  cfg = {
    ...fallback,
    letter: letterData?.letter || fallback.letter,
    songTitle: songData?.songTitle || fallback.songTitle,
    song: songData?.song || null,
    cover: songData?.cover ||
      data.find(x => typeof x.cover === "string" && x.cover)?.cover ||
      null,

    photos: [
      ...new Map(
        data.flatMap(x =>
          Array.isArray(x.photos) ? x.photos : []
        )
        .filter(p => p?.src)
        .map(p => [p.src, p])
      ).values()
    ]
  };
}

function show(id) {
  $(id).classList.remove("hidden");
}

function updateTimer() {
  const target = new Date("2027-01-01T00:00:00+02:00").getTime();
  const d = Math.max(0, target - Date.now());

  const days = Math.floor(d / 86400000);
  const hours = Math.floor(d % 86400000 / 3600000);
  const mins = Math.floor(d % 3600000 / 60000);
  const secs = Math.floor(d % 60000 / 1000);

  $("timer").textContent =
    `${days} يوم • ${hours} ساعة • ${mins} دقيقة • ${secs} ثانية`;

  if (d <= 0) {
    $("countdown").classList.add("hidden");
    show("login");
  }
}

function enter() {
  const preview =
    new URLSearchParams(location.search).get("preview") === "1";

  if (preview) {
    show("login");
    return;
  }

  if (Date.now() < new Date("2027-01-01T00:00:00+02:00").getTime()) {
    show("countdown");
    updateTimer();
    setInterval(updateTimer, 1000);
  } else {
    show("login");
  }
}

function render() {
  show("memories");

  $("letterText").textContent = cfg.letter || "";
  $("songTitle").textContent = cfg.songTitle || "Our Song";

  if (cfg.song) {
    $("audio").src = cfg.song;
    $("audio").classList.remove("hidden");
  } else {
    $("audio").classList.add("hidden");
  }

  if (cfg.cover) {
    $("songCover").style.backgroundImage =
      `url("${cfg.cover}")`;
  }

  $("audio").addEventListener("play", () =>
    $("vinyl").classList.add("playing")
  );

  $("audio").addEventListener("pause", () =>
    $("vinyl").classList.remove("playing")
  );

  let i = 0;
  const photos = cfg.photos || [];

  function draw() {
    if (!photos.length) {
      $("photo").src = "";
      $("caption").textContent = "صوركم هتظهر هنا ❤️";
      $("pageCount").textContent = "";
      return;
    }

    $("photo").src = photos[i].src;
    $("caption").textContent = photos[i].caption || "";
    $("pageCount").textContent =
      `${i + 1} / ${photos.length}`;
  }

  $("prev").onclick = () => {
    if (photos.length) {
      i = (i - 1 + photos.length) % photos.length;
      draw();
    }
  };

  $("next").onclick = () => {
    if (photos.length) {
      i = (i + 1) % photos.length;
      draw();
    }
  };

  draw();
}

$("loginForm").addEventListener("submit", async e => {
  e.preventDefault();

  const p = $("password").value.replace(/\s/g, "");

  if (["8/5", "8-5", "0805"].includes(p)) {
    $("error").textContent = "ثواني بنجهز المفاجأة... ❤️";

    const button = $("loginForm").querySelector(
      "button[type=submit]"
    );

    button.disabled = true;

    try {
      await dataReady;
      render();
    } catch (error) {
      console.error(error);
      $("error").textContent =
        "حصلت مشكلة في تحميل المحتوى. حدّثي الصفحة وجربي تاني.";

      button.disabled = false;
    }
  } else {
    $("error").textContent = "جربي تاني يا جوجو ❤️";
  }
});

enter();
dataReady = load();
