let activeMusic = null;
let clipTimer = null;
let reverseContext = null;
let playbackGeneration = 0;

function stopMusic() {
    playbackGeneration++;
    if (reverseContext) { reverseContext.close().catch(() => {}); reverseContext = null; }
    clearTimeout(clipTimer);

    if (activeMusic) {
        activeMusic.pause();
        activeMusic.removeAttribute("src");
        activeMusic.load();
        activeMusic = null;
    }
}

function renderMusicChallenge(q) {
    stopMusic();

    document.getElementById("music-challenge")?.remove();

    const panel = document.createElement("section");
    panel.id = "music-challenge";

    const labels = {
        track: "NAME THAT TRACK",
        reverse: "REVERSE CHALLENGE",
        speed: "SPEED SHIFT",
        flash: "ONE SECOND CHALLENGE",
        artist: "GUESS THE ARTIST",
        cover: "MYSTERY ARTWORK",
        decade: "TIME MACHINE",
        lyric: "FINISH THE LYRIC"
    };

    const label = document.createElement("div");
    label.className = "challenge-label";
    label.textContent = labels[q.type] || "MUSIC KNOWLEDGE";
    panel.appendChild(label);

    document.getElementById("question").after(panel);

    if (q.type === "cover") {
        const image = document.createElement("img");
        image.className = "mystery-cover";
        image.src = q.artwork;
        image.alt = "Mystery album artwork";

        const hint = document.createElement("button");
        hint.className = "music-control";
        hint.textContent = "Reveal artwork";

        hint.onclick = () => {
            image.style.filter = "blur(0)";
            hint.disabled = true;
        };

        image.onerror = () => {
            image.hidden = true;
            hint.textContent = "Artwork unavailable";
            hint.disabled = true;
        };

        panel.append(image, hint);
    }

    if (q.audio) {
        const audio = new Audio(q.audio);
        activeMusic = audio;
        audio.preload = "auto";
        audio.volume = 0.65;

        panel.insertAdjacentHTML("beforeend", `
            <div class="music-stage">
                <div class="vinyl">
                    <div class="vinyl-label">BC</div>
                </div>
                <div class="music-deck">
                    <div class="deck-label">MYSTERY AUDIO</div>
                    <div class="equalizer" aria-hidden="true"></div>
                    <progress class="audio-progress"
                        max="5" value="0"></progress>
                    <div class="clip-time">0:00 / 0:05</div>
                    <div class="music-controls">
                        <button class="music-control play-clip">
                            ▶ Play clip
                        </button>
                        <button class="music-control extend-clip">
                            +5 seconds
                        </button>
                    </div>
                    <label class="volume-control">
                        Volume
                        <input type="range" min="0" max="1"
                            step="0.05" value="0.65">
                    </label>
                    <p class="audio-message" aria-live="polite">
                        Listen before choosing your answer.
                    </p>
                </div>
            </div>
        `);

        const bars = panel.querySelector(".equalizer");

        for (let i = 0; i < 32; i++) {
            const bar = document.createElement("i");

            bar.style.setProperty(
                "--height", 15 + Math.random() * 85 + "%"
            );

            bar.style.animationDelay =
                -(Math.random() * 1.5) + "s";

            bars.appendChild(bar);
        }

        const play = panel.querySelector(".play-clip");
        const extend = panel.querySelector(".extend-clip");
        const progress = panel.querySelector("progress");
        const message = panel.querySelector(".audio-message");
        const clock = panel.querySelector(".clip-time");

        let duration = q.type === "flash" ? 1 : 5;
        if (q.type === "speed") audio.playbackRate = 1.5;
        if (q.type === "flash") { extend.disabled = true; extend.hidden = true; }
        updatePlayback();

        function updatePlayback() {
            progress.max = duration;
            progress.value = Math.min(audio.currentTime, duration);

            clock.textContent =
                "0:" + String(Math.floor(audio.currentTime))
                    .padStart(2, "0") +
                " / 0:" + String(duration).padStart(2, "0");

            if (audio.currentTime >= duration) {
                audio.pause();
            }
        }

        audio.addEventListener("timeupdate", updatePlayback);

        audio.addEventListener("playing", () => {
            panel.classList.add("is-playing");
            play.textContent = "Ⅱ Pause";
            message.textContent = "Now playing mystery clip";
        });

        audio.addEventListener("pause", () => {
            panel.classList.remove("is-playing");
            play.textContent = "▶ Replay clip";
        });

        audio.addEventListener("ended", () => {
            panel.classList.remove("is-playing");
            play.textContent = "▶ Replay clip";
        });

        function playbackError() {
            if (activeMusic !== audio) return;

            message.textContent =
                "Preview unavailable. Use the text hint below.";

            play.disabled = true;
            extend.disabled = true;

            if (!panel.querySelector(".fallback-hint")) {
                const hint = document.createElement("p");
                hint.className = "fallback-hint";

                hint.textContent = q.type === "artist"
                    ? "Track: " + q.track
                    : q.type === "decade"
                    ? "Artist: " + q.artist + " · " + q.track
                    : "Artist: " + q.artist;

                panel.appendChild(hint);
            }
        }

        if (q.type !== "reverse") audio.addEventListener("error", playbackError);
        else audio.preload = "none";

        play.onclick = async () => {
            if (q.type === "reverse") {
                if (reverseContext) { reverseContext.close().catch(() => {}); reverseContext = null; playbackGeneration++; panel.classList.remove("is-playing"); play.textContent = "▶ Replay clip"; return; }
                const generation = ++playbackGeneration;
                try {
                    const ctx = new (window.AudioContext || window.webkitAudioContext)();
                    reverseContext = ctx;
                    await ctx.resume();
                    message.textContent = "Preparing reversed audio…";
                    const url = location.pathname.startsWith("/experience/") ? "/api/music-preview?url=" + encodeURIComponent(q.audio) : q.audio;
                    const response = await fetch(url);
                    if (!response.ok) throw Error("Preview unavailable");
                    const decoded = await ctx.decodeAudioData(await response.arrayBuffer());
                    if (generation !== playbackGeneration) return;
                    const length = Math.min(decoded.length, Math.floor(duration * decoded.sampleRate));
                    const reversed = ctx.createBuffer(decoded.numberOfChannels, length, decoded.sampleRate);
                    for (let c = 0; c < decoded.numberOfChannels; c++) reversed.copyToChannel(decoded.getChannelData(c).slice(0, length).reverse(), c);
                    const source = ctx.createBufferSource(); source.buffer = reversed;
                    const gain = ctx.createGain(); gain.gain.value = Number(panel.querySelector("input").value);
                    source.connect(gain).connect(ctx.destination);
                    panel.querySelector("input").oninput = e => gain.gain.value = Number(e.target.value);
                    source.onended = () => { if (generation !== playbackGeneration) return; ctx.close().catch(() => {}); reverseContext = null; panel.classList.remove("is-playing"); play.textContent = "▶ Replay clip"; };
                    source.start(); panel.classList.add("is-playing"); play.textContent = "Ⅱ Stop"; message.textContent = "Playing backwards";
                } catch { if (generation === playbackGeneration) { if (reverseContext) reverseContext.close().catch(() => {}); reverseContext = null; playbackError(); } }
                return;
            }
            if (!audio.paused) {
                audio.pause();
                return;
            }

            try {
                audio.currentTime = 0;
                await audio.play();
            } catch {
                playbackError();
            }
        };

        extend.onclick = () => {
            duration = Math.min(duration + 5, 15);
            progress.max = duration;
            updatePlayback();

            message.textContent =
                duration + "-second clip unlocked. Press replay.";

            if (duration === 15) extend.disabled = true;
        };

        panel.querySelector("input").oninput = event => {
            audio.volume = Number(event.target.value);
        };
    }
}

function revealMusicChallenge(q, correct) {
    stopMusic();

    const panel = document.getElementById("music-challenge");

    if (!panel) return;

    panel.classList.remove("is-playing");

    panel.classList.add(
        correct ? "music-correct" : "music-wrong"
    );

    panel.querySelectorAll("button, input").forEach(control => {
        control.disabled = true;
    });

    const image = panel.querySelector(".mystery-cover");

    if (image) image.style.filter = "none";

    if (q.artwork) {
        const reveal = document.createElement("div");
        reveal.className = "track-reveal";

        const artwork = document.createElement("img");
        artwork.src = q.artwork;
        artwork.alt = "Album artwork";

        const title = document.createElement("strong");
        title.textContent = q.track + " — " + q.artist;

        reveal.append(artwork, title);

        if (q.storeUrl) {
            const link = document.createElement("a");
            link.href = q.storeUrl;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "View track";
            reveal.appendChild(link);
        }

        panel.appendChild(reveal);
    }

    if (correct) {
        const burst = document.createElement("div");
        burst.className = "music-burst";
        burst.setAttribute("aria-hidden", "true");

        for (let i = 0; i < 18; i++) {
            const particle = document.createElement("i");

            particle.style.setProperty(
                "--angle", i * 20 + "deg"
            );

            burst.appendChild(particle);
        }

        panel.appendChild(burst);
        setTimeout(() => burst.remove(), 900);
    }
}

window.addEventListener("pagehide", stopMusic);

document.addEventListener("keydown", event => {
    if (event.repeat ||
        event.ctrlKey || event.metaKey || event.altKey ||
        /INPUT|TEXTAREA|SELECT|BUTTON/.test(event.target.tagName)) {
        return;
    }

    const game = document.getElementById("game");

    if (!game || game.hidden) return;

    if (["1", "2", "3", "4"].includes(event.key)) {
        const button = document.querySelectorAll(
            "#choices button"
        )[Number(event.key) - 1];

        if (button && !button.disabled) button.click();
    }
});
