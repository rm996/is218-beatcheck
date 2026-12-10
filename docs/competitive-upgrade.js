let hotStreak = 0;
let bestStreak = 0;
let usedFifty = false;
let usedRescue = false;

function resetUpgrade() {
    hotStreak = 0;
    bestStreak = 0;
    usedFifty = false;
    usedRescue = false;
}

function showUpgrade(q) {
    document.getElementById("upgrade-panel")?.remove();
    document.getElementById("second-chance")?.remove();

    const panel = document.createElement("div");
    panel.id = "upgrade-panel";

    panel.innerHTML = `
        <div class="upgrade-stat">
            <small>HOT STREAK</small>
            <strong id="live-streak"></strong>
        </div>
        <div class="upgrade-stat">
            <small>BEST STREAK</small>
            <strong id="live-best"></strong>
        </div>
        <button id="fifty-button">50/50</button>
    `;

    document.getElementById("question").before(panel);

    document.getElementById("live-streak").textContent =
        hotStreak;

    document.getElementById("live-best").textContent =
        bestStreak;

    const fifty = document.getElementById("fifty-button");

    fifty.disabled = usedFifty;
    fifty.textContent = usedFifty ? "50/50 USED" : "50/50";

    fifty.onclick = () => {
        if (locked || usedFifty) return;

        const buttons = [
            ...document.querySelectorAll("#choices button")
        ];

        shuffle(buttons.map((button, index) => ({
            button, index
        })).filter(item => item.index !== q.answer))
        .slice(0, 2)
        .forEach(item => {
            item.button.disabled = true;
            item.button.classList.add("eliminated");
        });

        usedFifty = true;
        fifty.disabled = true;
        fifty.textContent = "50/50 USED";
    };
}

function updateUpgrade(correct) {
    hotStreak = correct ? hotStreak + 1 : 0;
    bestStreak = Math.max(bestStreak, hotStreak);

    const streak = document.getElementById("live-streak");

    if (streak) {
        streak.textContent = hotStreak;
        streak.classList.toggle("on-fire", hotStreak >= 3);
    }

    const best = document.getElementById("live-best");

    if (best) best.textContent = bestStreak;

    const fifty = document.getElementById("fifty-button");

    if (fifty) fifty.disabled = true;
}

function secondChance() {
    if (usedRescue || lives >= 3) return;

    const button = document.createElement("button");

    button.id = "second-chance";
    button.textContent = "SECOND CHANCE · +1 LIFE";

    button.onclick = () => {
        if (!locked || usedRescue || lives >= 3) return;

        usedRescue = true;
        lives++;
        updateHUD();

        el("next").textContent =
            current === roundQuestions.length - 1
                ? "VIEW RESULTS" : "NEXT ROUND";

        button.remove();
    };

    document.getElementById("next").before(button);
}

function addUpgradeResults(finalScore, total) {
    document.getElementById("upgrade-results")?.remove();

    const arcade = document.body.classList.contains(
        "arcade-mode"
    );

    const panel = document.createElement("div");
    panel.id = "upgrade-results";

    const rank = arcade
        ? finalScore >= 5000 ? "LEGEND"
          : finalScore >= 2500 ? "HEADLINER"
          : "RISING STAR"
        : finalScore === total ? "PERFECT EAR"
          : finalScore >= 7 ? "TASTEMAKER"
          : "MUSIC EXPLORER";

    panel.innerHTML = `
        <small>YOUR PERFORMANCE</small>
        <h2>${rank}</h2>
        <p>Longest streak: ${bestStreak}</p>
        <button id="copy-challenge">Challenge a friend</button>
        <p id="share-status" aria-live="polite"></p>
        <a href="${location.pathname.startsWith('/experience/')?'/dashboard':'dashboard.html'}">Return to dashboard</a>
    `;

    document.getElementById("replay").after(panel);

    panel.querySelector("#copy-challenge").onclick =
        async () => {
            const message = arcade
                ? `I scored ${finalScore} in Beat Arcade!`
                : `I scored ${finalScore}/${total} in BeatCheck!`;

            const challenge = message +
                ` My rank is ${rank}. Can you beat me?`;

            try {
                await navigator.clipboard.writeText(challenge);
                panel.querySelector("#share-status")
                    .textContent = "Challenge copied!";
            } catch {
                panel.querySelector("#share-status")
                    .textContent = challenge;
            }
        };
}
