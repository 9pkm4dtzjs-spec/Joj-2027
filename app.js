


const $ = id => document.getElementById(id);

let cfg = {
  letter: "هنا هتظهر رسالتك لجوجو...",
  songTitle: "أغنيتنا المفضلة",
  song: null,
  cover: null,
  photos: []
};

let photoIndex = 0;
let rendered = false;
let loadingStarted = false;

const files = [
  "config.json",
  "config (1).json",
  "config (2).json",
  "config (3).json",
  "config (4).json",
  "config (5).json",
  "config (6).json"
];

async function fetchConfig(file) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(
        "./" + encodeURIComponent(file),
        { cache: "default" }
      );

      if (!response.ok) continue;

      return await response.json();
    } catch (error) {
      console.warn("Could not load:", file, error);
    }
  }

  return null;
}

function show(id) {
  $(id).classList.remove("hidden");
}

function updateLetter() {
  $("letterText").textContent = cfg.letter || "";
}

function updateSong() {
  $("songTitle").textContent = cfg.songTitle || "Our Song";

  if (cfg.song) {
    $("audio").src = cfg.song;
    $("audio").classList.remove("hidden");
  }

  if (cfg.cover) {
    $("songCover").style.backgroundImage =
      `url("${cfg.cover}")`;
  }
}

function updatePhotos() {
  const photos = cfg.photos;

  if (!photos.length) {
    $("photo").removeAttribute("src");
    $("caption").textContent = "الصور لسه بتحمّل ❤️";
    $("pageCount").textContent = "";
    return;
  }

  if (photoIndex >= photos.length) {
    photoIndex = photos.length - 1;
  }

  $("photo").src = photos[photoIndex].src;

  $("caption").textContent =
    photos[photoIndex].caption || "";

  $("pageCount").textContent =
    `${photoIndex + 1} / ${photos.length}`;
}

function addData(data) {
  if (!data) return;

  if (typeof data.letter === "string" && data.letter.trim()) {
    cfg.letter = data.letter;
    updateLetter();
  }

  if (typeof data.song === "string" && data.song.length) {
    cfg.song = data.song;
    cfg.songTitle = data.songTitle || cfg.songTitle;
    updateSong();
  }

  if (typeof data.songTitle === "string" && data.songTitle.trim()) {
    cfg.songTitle = data.songTitle;
    $("songTitle").textContent = cfg.songTitle;
  }

  if (typeof data.cover === "string" && data.cover) {
    cfg.cover = data.cover;
    updateSong();
  }

  if (Array.isArray(data.photos)) {
    const existing = new Set(cfg.photos.map(p => p.src));

    for (const photo of data.photos) {
      if (photo?.src && !existing.has(photo.src)) {
        cfg.photos.push(photo);
        existing.add(photo.src);
      }
    }

    updatePhotos();
  }
}

function render() {
  show("memories");

  updateLetter();
  updateSong();
  updatePhotos();

  if (!rendered) {
    $("audio").addEventListener("play", () => {
      $("vinyl").classList.add("playing");
    });

    $("audio").addEventListener("pause", () => {
      $("vinyl").classList.remove("playing");
    });

    $("prev").onclick = () => {
      if (!cfg.photos.length) return;

      photoIndex =
        (photoIndex - 1 + cfg.photos.length) %
        cfg.photos.length;

      updatePhotos();
    };

    $("next").onclick = () => {
      if (!cfg.photos.length) return;

      photoIndex =
        (photoIndex + 1) % cfg.photos.length;

      updatePhotos();
    };

    rendered = true;
  }
}

// تحميل المحتوى بعد ظهور المفاجأة
async function loadContent() {
  if (loadingStarted) return;
  loadingStarted = true;

  try {
    // الرسالة أولًا
    const letterData = await fetchConfig("config 9.json");

    if (letterData) {
      addData(letterData);
    }

    // الأغنية لها أولوية
    const songData = await fetchConfig("config 2.json");

    if (songData) {
      addData(songData);
    }

    // تحميل باقي الصور والبيانات تدريجيًا
    for (const file of files) {
      const data = await fetchConfig(file);

      if (data) {
        addData(data);
      }
    }

    console.log("All content loaded successfully");

  } catch (error) {
    console.error("Content loading error:", error);
  }
}

function updateTimer() {
  const target =
    new Date("2027-01-01T00:00:00+02:00").getTime();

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

  if (
    Date.now() <
    new Date("2027-01-01T00:00:00+02:00").getTime()
  ) {
    show("countdown");
    updateTimer();
    setInterval(updateTimer, 1000);
  } else {
    show("login");
  }
}

function setupTransitions() {
  const sections = document.querySelectorAll(
    ".hero, .letter-section, .song-section, .album-section, .final-footer"
  );

  if (!("IntersectionObserver" in window)) {
    sections.forEach(section =>
      section.classList.add("is-visible")
    );
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  sections.forEach(section => {
    section.classList.add("scroll-reveal");
    observer.observe(section);
  });
}

$("loginForm").addEventListener("submit", e => {
  e.preventDefault();

  const password =
    $("password").value.replace(/\s/g, "");

  if (["852005", "8/5", "8-5", "0805"].includes(password)) {
    $("error").textContent = "";

    // إظهار المفاجأة فورًا
    $("login").classList.add("hidden");
    $("countdown").classList.add("hidden");

    render();
    window.scrollTo(0, 0);
    setupTransitions();

    // تحميل الملفات في الخلفية دون انتظارها
    loadContent();

  } else {
    $("error").textContent =
      "جربي تاني يا جوجو ❤️";
  }
});

enter();
