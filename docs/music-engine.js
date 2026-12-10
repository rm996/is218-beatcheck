const musicArtists = [
    "The Weeknd", "Rihanna", "Drake",
    "Fleetwood Mac", "Frank Ocean",
    "Kendrick Lamar", "SZA", "Taylor Swift",
    "Ariana Grande", "Bruno Mars",
    "Michael Jackson", "Queen", "ABBA",
    "Billie Eilish", "Coldplay", "Beyonce",
    "Radiohead", "The Beatles", "Oasis",
    "Daft Punk", "Travis Scott", "Lady Gaga"
];

function fetchArtistTracks(artist) {
    return new Promise(resolve => {
        const callback = "musicCallback_" +
            Math.random().toString(36).slice(2);

        const script = document.createElement("script");

        let timeout;

        function finish(tracks) {
            clearTimeout(timeout);
            script.remove();
            delete window[callback];
            resolve(tracks);
        }

        window[callback] = data => {
            finish((data.results || []).filter(track =>
                track.previewUrl &&
                track.trackName &&
                track.artistName &&
                track.artworkUrl100
            ));
        };

        script.onerror = () => finish([]);

        timeout = setTimeout(() => finish([]), 6000);

        script.src =
            "https://itunes.apple.com/search?term=" +
            encodeURIComponent(artist) +
            "&entity=song&country=US&limit=20&callback=" +
            callback;

        document.head.appendChild(script);
    });
}

let musicTrackPool = [];

async function loadInteractiveTracks() {
    if (musicTrackPool.length >= 12) {
        return shuffle(musicTrackPool);
    }

    const artists = shuffle(musicArtists).slice(0, 8);

    const groups = await Promise.all(
        artists.map(fetchArtistTracks)
    );

    const unique = new Map();

    groups.flat().forEach(track => {
        unique.set(track.trackId, track);
    });

    musicTrackPool = [...unique.values()];

    return shuffle(musicTrackPool);
}

function createMusicQuestion(track, tracks, type) {
    let question;
    let correct;
    let alternatives;

    if (type === "artist") {
        question = "Who is performing this track?";
        correct = track.artistName;
        alternatives = tracks.map(t => t.artistName);
    } else if (type === "cover") {
        question = "Which artist belongs to this mystery cover?";
        correct = track.artistName;
        alternatives = tracks.map(t => t.artistName);
    } else if (type === "decade") {
        question = "Which decade was this release from?";
        const year = new Date(track.releaseDate).getFullYear();

        if (!Number.isFinite(year)) return null;

        correct = Math.floor(year / 10) * 10 + "s";
        alternatives = [
            "1970s", "1980s", "1990s",
            "2000s", "2010s", "2020s"
        ];
    } else {
        question = ({reverse: "Name this track played backwards.", speed: "Identify this sped-up track.", flash: "Can you name this track in one second?"})[type] || "Listen closely. Name this track.";
        correct = track.trackName;
        alternatives = tracks.map(t => t.trackName);
    }

    const wrong = shuffle(
        [...new Set(alternatives)]
            .filter(value => value !== correct)
    ).slice(0, 3);

    if (wrong.length < 3) return null;

    const choices = shuffle([correct, ...wrong]);

    return {
        question,
        choices,
        answer: choices.indexOf(correct),
        type,
        audio: type === "cover" ? null : track.previewUrl,
        artwork: track.artworkUrl100.replace(
            "100x100bb", "600x600bb"
        ),
        track: track.trackName,
        artist: track.artistName,
        storeUrl: track.trackViewUrl
    };
}

const lyricQuestions = [
    {
        question: "Finish the lyric: Amazing grace, how sweet the...",
        choices: ["Sound", "Song", "Night", "Light"],
        answer: 0,
        type: "lyric"
    },
    {
        question: "Finish the lyric: Twinkle, twinkle, little...",
        choices: ["Star", "Moon", "Light", "Sky"],
        answer: 0,
        type: "lyric"
    },
    {
        question: "Finish the lyric: Should old acquaintance be...",
        choices: ["Forgot", "Remembered", "Found", "Loved"],
        answer: 0,
        type: "lyric"
    }
];

async function loadEnhancedQuestions() {
    const [original, tracks] = await Promise.all([
        loadMusicQuestions(),
        loadInteractiveTracks()
    ]);

    const interactive = [];

    const types = [
        "reverse", "speed", "flash",
        "artist", "cover", "track", "decade"
    ];

    tracks.slice(0, types.length).forEach((track, index) => {
        const q = createMusicQuestion(
            track, tracks, types[index]
        );

        if (q) interactive.push(q);
    });

    const lyrics = shuffle(lyricQuestions)
        .slice(0, 1)
        .map(shuffleChoices);

    const combined = [
        ...interactive,
        ...lyrics,
        ...original.questions
    ].slice(0, 10);

    return {
        questions: shuffle(combined),
        source: "Music previews, public-domain lyrics and " +
            original.source
    };
}
