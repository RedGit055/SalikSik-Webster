
/* 1. LOADING SCREEN */

// Kunin ang loading screen at itakda ang tagal nito.
const loadingScreen = document.getElementById("loadingScreen");
const LOADING_DURATION = 3000;

// Itago ang loading screen pagkatapos mag-load ng page.
window.addEventListener("load", function () {
    setTimeout(() => {
        loadingScreen.classList.add("loading-hidden");
    }, LOADING_DURATION);
});


/* 2. KASABIHAN */

// Kunin ang mga elementong gagamitin sa Kasabihan section.
const kasabihanOptions = document.querySelectorAll(".kasabihan-option");
const kasabihanNumber = document.getElementById("kasabihanNumber");
const kasabihanTitle = document.getElementById("kasabihanTitle");
const kasabihanMeaning = document.getElementById("kasabihanMeaning");
const kasabihanDisplay = document.getElementById("kasabihanDisplay");

// Pigilan ang sunod-sunod na pag-click habang may animation.
let isAnimating = false;

// Kunin ang listahan ng kasabihan mula sa JSON file.
fetch("./SaliksikWebsterData/0Kasabihan.json")
    .then(response => {
        if (!response.ok) {
            throw new Error("Hindi mahanap ang 0Kasabihan.json file.");
        }

        return response.json();
    })
    .then(data => {
        console.log("Kasabihan JSON successfully loaded!", data);

        const kasabihanList = data.kasabihan;

        // Ipakita ang napiling kasabihan sa card.
        function displayKasabihan(index) {
            const selectedKasabihan = kasabihanList[index];

            if (!selectedKasabihan) {
                console.error("Kasabihan not found!");
                return;
            }

            kasabihanNumber.textContent =
                "KASABIHAN " + String(index + 1).padStart(2, "0");

            kasabihanTitle.textContent =
                '"' + selectedKasabihan.kasabihan + '"';

            kasabihanMeaning.textContent =
                selectedKasabihan.meaning;

            // I-update kung aling button ang napili.
            kasabihanOptions.forEach(option => {
                option.classList.remove("active");
            });

            kasabihanOptions[index].classList.add("active");
        }

        // Magdagdag ng click event sa bawat kasabihan button.
        kasabihanOptions.forEach(option => {
            option.addEventListener("click", function () {

                if (isAnimating) {
                    return;
                }

                const index = Number(this.dataset.index);

                if (!kasabihanList[index]) {
                    return;
                }

                // I-disable muna ang mga button.
                isAnimating = true;

                kasabihanOptions.forEach(button => {
                    button.disabled = true;
                });

                // Ipakita ang bagong kasabihan.
                displayKasabihan(index);

                // Ulitin ang card animation.
                kasabihanDisplay.classList.remove("is-animating");

                void kasabihanDisplay.offsetWidth;

                kasabihanDisplay.classList.add("is-animating");

                // Payagang pumili ulit pagkatapos ng animation.
                setTimeout(() => {
                    kasabihanDisplay.classList.remove("is-animating");

                    kasabihanOptions.forEach(button => {
                        button.disabled = false;
                    });

                    isAnimating = false;
                }, 1000);
            });
        });

        // Ipakita ang unang kasabihan bilang default.
        displayKasabihan(0);
    })
    .catch(error => {
        console.error("ERROR LOADING KASABIHAN:", error);
    });


/* 3. DICTIONARY SEARCH */

// Kunin ang search form, input at suggestion list.
const dictionarySearchForm = document.getElementById("dictionarySearchForm");
const dictionarySearchInput = document.getElementById("dictionarySearchInput");
const searchSuggestions = document.getElementById("searchSuggestions");

// Kunin ang mga elementong gagamitin sa word modal.
const wordModal = document.getElementById("wordModal");
const wordModalClose = document.getElementById("wordModalClose");

const wordModalTitle = document.getElementById("wordModalTitle");
const wordModalPronunciation = document.getElementById("wordModalPronunciation");
const wordModalPOS = document.getElementById("wordModalPOS");
const wordModalMeaning = document.getElementById("wordModalMeaning");
const wordModalSynonyms = document.getElementById("wordModalSynonyms");
const wordModalAntonyms = document.getElementById("wordModalAntonyms");
const wordModalExample = document.getElementById("wordModalExample");

// Itugma ang bawat titik sa katumbas nitong JSON file.
const dictionaryFiles = {
    A: "A.json",
    B: "B.json",
    C: "C.json",
    D: "D.json",
    E: "E.json",
    F: "F.json",
    G: "G.json",
    H: "H.json",
    I: "I.json",
    J: "J.json",
    K: "K.json",
    L: "L.json",
    M: "M.json",
    N: "N.json",
    Ñ: "Ñ.json",
    NG: "NG.json",
    O: "O.json",
    P: "P.json",
    Q: "Q.json",
    R: "R.json",
    S: "S.json",
    T: "T.json",
    U: "U.json",
    V: "V.json",
    W: "W.json",
    X: "X.json",
    Y: "Y.json",
    Z: "Z.json"
};

// Itago muna sa cache ang mga JSON na na-load na.
const dictionaryCache = {};

// I-load ang JSON file batay sa unang titik ng salita.
function loadDictionary(letter) {

    // Walang laman ang Q.json kaya walang kailangang i-load.
    if (letter === "Q") {
        return Promise.resolve([]);
    }

    // Gamitin ang naka-save na data kung na-load na ito.
    if (dictionaryCache[letter]) {
        return dictionaryCache[letter];
    }

    const fileName = dictionaryFiles[letter];

    if (!fileName) {
        return Promise.resolve([]);
    }

    dictionaryCache[letter] = fetch(
        "./SaliksikWebsterData/" + fileName
    )
        .then(response => {
            if (!response.ok) {
                throw new Error("Hindi ma-load ang " + fileName);
            }

            return response.json();
        })
        .then(data => {
            return Array.isArray(data.words) ? data.words : [];
        })
        .catch(error => {
            console.error("DICTIONARY ERROR:", error);

            // Subukang i-load ulit kapag pumalya ang request.
            delete dictionaryCache[letter];

            return [];
        });

    return dictionaryCache[letter];
}

// Tukuyin kung aling JSON file ang kailangang hanapin.
function getDictionaryLetters(query) {
    const firstLetter = query.charAt(0).toLocaleUpperCase("tl");

    // Isama ang NG kapag N ang unang titik ng hinahanap.
    if (firstLetter === "N") {
        if (query.toLocaleLowerCase("tl").startsWith("ng")) {
            return ["NG"];
        }

        return ["N", "NG"];
    }

    // Ihiwalay ang espesyal na titik na Ñ.
    if (firstLetter === "Ñ") {
        return ["Ñ"];
    }

    return dictionaryFiles[firstLetter] ? [firstLetter] : [];
}

// Maghanap ng mga salitang tugma sa inilagay ng user.
let searchRequestNumber = 0;

async function searchDictionary() {
    const query = dictionarySearchInput.value
        .trim()
        .toLocaleLowerCase("tl");

    searchSuggestions.innerHTML = "";

    if (query.length === 0) {
        searchSuggestions.hidden = true;
        return;
    }

    const currentRequest = ++searchRequestNumber;
    const letters = getDictionaryLetters(query);

    if (letters.length === 0) {
        searchSuggestions.hidden = false;
        showNoSearchResults();
        return;
    }

    const dictionaryResults = await Promise.all(
        letters.map(letter => loadDictionary(letter))
    );

    // Huwag palitan ang mas bagong resulta ng lumang search.
    if (currentRequest !== searchRequestNumber) {
        return;
    }

    const allWords = dictionaryResults.flat();

    const matchingWords = allWords.filter(entry => {
        return entry.word &&
            entry.word.toLocaleLowerCase("tl").startsWith(query);
    });

    searchSuggestions.hidden = false;

    if (matchingWords.length === 0) {
        showNoSearchResults();
        return;
    }

    // Hanggang sampung mungkahing salita lang ang ipakita.
    matchingWords.slice(0, 10).forEach(entry => {
        const suggestion = document.createElement("button");

        suggestion.type = "button";
        suggestion.className = "search-suggestion";
        suggestion.setAttribute("role", "option");

        const wordName = document.createElement("span");
        wordName.className = "suggestion-word";
        wordName.textContent = entry.word;

        const pronunciation = document.createElement("span");
        pronunciation.className = "suggestion-pronunciation";
        pronunciation.textContent = entry.pronunciation || "";

        suggestion.appendChild(wordName);
        suggestion.appendChild(pronunciation);

        // Buksan ang detalye kapag pinili ang salita.
        suggestion.addEventListener("click", function () {
            openWordModal(entry);
        });

        searchSuggestions.appendChild(suggestion);
    });
}

// Ipakita ang mensahe kapag walang katugmang salita.
function showNoSearchResults() {
    const message = document.createElement("div");

    message.className = "search-no-results";
    message.textContent = "Walang natagpuang katugmang salita.";

    searchSuggestions.appendChild(message);
}

// Ipakita ang buong detalye ng napiling salita.
function openWordModal(entry) {
    wordModalTitle.textContent = entry.word || "";

    wordModalPronunciation.textContent =
        entry.pronunciation || "Walang nakatalang pagbigkas";

    wordModalPOS.textContent =
        entry.part_of_speech || "Walang nakatalang bahagi ng pananalita";

    wordModalMeaning.textContent =
        entry.meaning || "Walang nakatalang kahulugan.";

    wordModalSynonyms.textContent = formatWordList(entry.synonyms);
    wordModalAntonyms.textContent = formatWordList(entry.antonyms);

    wordModalExample.textContent =
        entry.example || "Walang nakatalang halimbawang pangungusap.";

    // Buksan ang modal at pigilan ang pag-scroll sa background.
    wordModal.hidden = false;
    document.body.style.overflow = "hidden";

    // Itago ang mga mungkahing salita.
    searchSuggestions.hidden = true;
}

// Ayusin ang pagpapakita ng mga kasingkahulugan at kasalungat.
function formatWordList(words) {
    if (Array.isArray(words)) {
        return words.length > 0
            ? words.join(", ")
            : "Walang nakatalang salita.";
    }

    return words || "Walang nakatalang salita.";
}

// Isara ang modal at ibalik ang pag-scroll sa page.
function closeWordModal() {
    wordModal.hidden = true;
    document.body.style.overflow = "";
}

// Mga event para sa search form at modal.
dictionarySearchInput.addEventListener("input", searchDictionary);

dictionarySearchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    searchDictionary();
});

wordModalClose.addEventListener("click", closeWordModal);


/* 4. SALITA NG ARAW */

// Itakda ang Philippine timezone at random sequence.
const WOTD_TIMEZONE = "Asia/Manila";
const WOTD_BASE_SEED = 20261206;

// I-save ang word pool at huling petsang na-display.
let wotdPoolPromise = null;
let lastWotdDate = null;

// Kunin ang kasalukuyang petsa ayon sa oras sa Pilipinas.
function getPhilippineDateParts() {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: WOTD_TIMEZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const date = {};

    parts.forEach(part => {
        if (part.type !== "literal") {
            date[part.type] = Number(part.value);
        }
    });

    return date;
}

// Gawing YYYY-MM-DD ang petsa sa Pilipinas.
function getPhilippineDateKey() {
    const { year, month, day } = getPhilippineDateParts();

    return [
        year,
        String(month).padStart(2, "0"),
        String(day).padStart(2, "0")
    ].join("-");
}

// Gawing tuloy-tuloy na bilang ang bawat araw.
function getPhilippineDayNumber() {
    const { year, month, day } = getPhilippineDateParts();

    return Math.floor(
        Date.UTC(year, month - 1, day) / 86400000
    );
}

// I-load ang lahat ng salita mula sa A hanggang Z.
async function loadWotdPool() {

    // Gamitin ang naunang na-load na word pool.
    if (wotdPoolPromise) {
        return wotdPoolPromise;
    }

    wotdPoolPromise = (async () => {

        // Hindi kasama ang Ñ at NG sa daily word pool.
        const letters = Object.keys(dictionaryFiles)
            .filter(letter => /^[A-Z]$/.test(letter))
            .sort();

        const results = await Promise.all(
            letters.map(async letter => {
                const filename = dictionaryFiles[letter];

                try {
                    const response = await fetch(
                        `./SaliksikWebsterData/${filename}`
                    );

                    if (!response.ok) {
                        throw new Error(`Unable to load ${filename}`);
                    }

                    const data = await response.json();

                    return Array.isArray(data.words)
                        ? data.words
                        : [];

                } catch (error) {
                    console.warn(`WOTD skipped ${filename}:`, error);
                    return [];
                }
            })
        );

        // Pagsamahin ang mga salita mula sa lahat ng files.
        const allWords = results.flat();

        // Alisin ang mga salitang may kaparehong baybay.
        const uniqueWords = [];
        const seenWords = new Set();

        allWords.forEach(entry => {
            if (
                !entry ||
                typeof entry.word !== "string" ||
                !entry.word.trim()
            ) {
                return;
            }

            const normalizedWord = entry.word
                .trim()
                .normalize("NFKC")
                .toLocaleLowerCase("tl-PH");

            if (seenWords.has(normalizedWord)) {
                return;
            }

            seenWords.add(normalizedWord);
            uniqueWords.push(entry);
        });

        console.log(
            `Salita ng Araw pool: ${uniqueWords.length} unique words`
        );

        return uniqueWords;
    })();

    return wotdPoolPromise;
}

// Gumawa ng random number na pare-pareho ang resulta gamit ang seed.
function createWotdRandom(seed) {
    let state = seed >>> 0;

    return function () {
        state += 0x6D2B79F5;

        let value = state;

        value = Math.imul(
            value ^ (value >>> 15),
            value | 1
        );

        value ^= value + Math.imul(
            value ^ (value >>> 7),
            value | 61
        );

        return (
            (value ^ (value >>> 14)) >>> 0
        ) / 4294967296;
    };
}

// Ihalo ang pagkakasunod-sunod ng mga salita.
function shuffleWotdWords(words, seed) {
    const shuffled = [...words];
    const random = createWotdRandom(seed);

    // Gamit ang Fisher-Yates shuffle.
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(
            random() * (i + 1)
        );

        [shuffled[i], shuffled[j]] =
            [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

// Piliin at ipakita ang nakatalagang salita para sa araw na ito.
async function updateSalitaNgAraw() {
    const currentDate = getPhilippineDateKey();

    // Huwag palitan ang salita kung pareho pa rin ang petsa.
    if (currentDate === lastWotdDate) {
        return;
    }

    const words = await loadWotdPool();

    if (!words.length) {
        console.error("Salita ng Araw: Walang available words.");
        return;
    }

    // Tukuyin ang araw at kasalukuyang rotation cycle.
    const dayNumber = getPhilippineDayNumber();

    const cycleNumber = Math.floor(
        dayNumber / words.length
    );

    const position = dayNumber % words.length;

    // Gumamit ng bagong random order sa bawat cycle.
    const cycleSeed = (
        WOTD_BASE_SEED + cycleNumber
    ) >>> 0;

    const shuffledWords = shuffleWotdWords(
        words,
        cycleSeed
    );

    const selectedWord = shuffledWords[position];

    // Kunin ang mga elementong papalitan sa HTML.
    const wordElement = document.getElementById("wotdWord");
    const pronunciationElement = document.getElementById("wotdPronunciation");
    const posElement = document.getElementById("wotdPOS");
    const meaningElement = document.getElementById("wotdMeaning");
    const exampleElement = document.getElementById("wotdExample");

    if (
        !wordElement ||
        !pronunciationElement ||
        !posElement ||
        !meaningElement ||
        !exampleElement
    ) {
        console.error(
            "Salita ng Araw: May HTML element na hindi makita."
        );

        return;
    }

    // Ilagay ang detalye ng napiling salita sa page.
    wordElement.textContent = selectedWord.word;

    pronunciationElement.textContent =
        selectedWord.pronunciation
            ? `/${selectedWord.pronunciation}/`
            : "";

    posElement.textContent =
        selectedWord.part_of_speech || "";

    meaningElement.textContent =
        selectedWord.meaning || "";

    exampleElement.textContent =
        selectedWord.example || "";

    // Itala ang petsang na-update na.
    lastWotdDate = currentDate;

    console.log(
        `Salita ng Araw (${currentDate}):`,
        selectedWord.word
    );
}

// Itakda ang susunod na update sa hatinggabi ng Pilipinas.
function scheduleNextWotdUpdate() {
    const { year, month, day } = getPhilippineDateParts();

    // Gawing UTC ang oras ng susunod na Philippine midnight.
    const PHILIPPINE_OFFSET = 8 * 60 * 60 * 1000;

    const nextMidnight = Date.UTC(
        year,
        month - 1,
        day + 1
    ) - PHILIPPINE_OFFSET;

    const delay = Math.max(
        1000,
        nextMidnight - Date.now()
    );

    setTimeout(async () => {
        await updateSalitaNgAraw();

        // Magtakda ulit ng update para sa susunod na araw.
        scheduleNextWotdUpdate();
    }, delay);
}

// Simulan ang Salita ng Araw system.
async function initializeSalitaNgAraw() {
    await updateSalitaNgAraw();
    scheduleNextWotdUpdate();
}

initializeSalitaNgAraw();

// Tingnan kung nagbago ang petsa kapag bumalik ang user sa tab.
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
        updateSalitaNgAraw();
    }
});
