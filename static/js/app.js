
const urlInput = document.getElementById("youtubeUrl");
const generateBtn = document.getElementById("generateBtn");

const loading = document.getElementById("loading");
const results = document.getElementById("results");
const errorBox = document.getElementById("errorBox");
const errorMessage = document.getElementById("errorMessage");

let currentNotes = null;

function showError(message) {
    errorMessage.textContent = message;
    errorBox.classList.remove("hidden");
}

function hideError() {
    errorBox.classList.add("hidden");
}

function formatTimestamp(seconds) {
    const total = Math.floor(seconds);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const secs = total % 60;

    if (hours > 0) {
        return [hours, minutes, secs]
            .map(n => String(n).padStart(2, "0"))
            .join(":");
    }

    return [minutes, secs]
        .map(n => String(n).padStart(2, "0"))
        .join(":");
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function displayNotes(data) {
    currentNotes = data;

    results.classList.remove("hidden");

    document.getElementById("videoFrame").src = data.embed_url;

    document.getElementById("videoTitle").textContent =
        "YouTube video · " + data.video_id;

    document.getElementById("videoMeta").textContent =
        `${data.total_segments} transcript segments extracted`;

    const summaryList = document.getElementById("summaryList");
    summaryList.replaceChildren();

    data.notes.summary.forEach(point => {
        const li = createElement("li", "", point);
        summaryList.appendChild(li);
    });

    const keyPoints = document.getElementById("keyPoints");
    keyPoints.replaceChildren();

    data.notes.key_points.forEach((point, index) => {
        const item = createElement("div", "key-point");

        item.appendChild(
            createElement("span", "point-number", `0${index + 1}`)
        );

        item.appendChild(
            createElement("span", "", point)
        );

        keyPoints.appendChild(item);
    });

    const transcriptList = document.getElementById("transcriptList");
    transcriptList.replaceChildren();

    data.notes.transcript.forEach(segment => {
        const button = createElement("button", "transcript-item");

        button.type = "button";

        button.appendChild(
            createElement(
                "span",
                "transcript-time",
                segment.timestamp
            )
        );

        button.appendChild(
            createElement("span", "", segment.text)
        );

        button.addEventListener("click", () => {
            const seconds = Math.floor(segment.start);

            document.getElementById("videoFrame").src =
                `${data.embed_url}?start=${seconds}&autoplay=1`;
        });

        transcriptList.appendChild(button);
    });

    document.getElementById("transcriptCount").textContent =
        `${data.notes.transcript.length} segments`;

    results.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

async function generateNotes() {
    const url = urlInput.value.trim();

    hideError();

    if (!url) {
        showError("Please paste a YouTube video URL first.");
        return;
    }

    generateBtn.disabled = true;
    generateBtn.textContent = "Generating...";

    results.classList.add("hidden");
    loading.classList.remove("hidden");

    try {
        const response = await fetch("/api/notes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ url })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to generate notes.");
        }

        displayNotes(data);

    } catch (error) {
        showError(error.message || "Something went wrong.");

    } finally {
        loading.classList.add("hidden");
        generateBtn.disabled = false;
        generateBtn.innerHTML = 'Generate notes <span>→</span>';
    }
}

function exportMarkdown() {
    if (!currentNotes) return;

    const notes = currentNotes.notes;

    const markdown = [
        "# YouTube Smart Notes",
        "",
        `Video: https://www.youtube.com/watch?v=${currentNotes.video_id}`,
        "",
        "## Summary",
        "",
        ...notes.summary.map(item => `- ${item}`),
        "",
        "## Key Takeaways",
        "",
        ...notes.key_points.map(item => `- ${item}`),
        "",
        "## Full Transcript",
        "",
        ...notes.transcript.map(
            item => `- [${item.timestamp}] ${item.text}`
        ),
        "",
        "---",
        "Generated using YouTube Smart Notes."
    ].join("\n");

    const blob = new Blob([markdown], {
        type: "text/markdown;charset=utf-8"
    });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = `youtube-notes-${currentNotes.video_id}.md`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(link.href);
}

async function copyNotes() {
    if (!currentNotes) return;

    const notes = currentNotes.notes;

    const text = [
        "YOUTUBE SMART NOTES",
        "",
        "SUMMARY",
        ...notes.summary.map(item => "- " + item),
        "",
        "KEY TAKEAWAYS",
        ...notes.key_points.map(item => "- " + item),
        "",
        "VIDEO TRANSCRIPT",
        ...notes.transcript.map(
            item => `[${item.timestamp}] ${item.text}`
        )
    ].join("\n");

    try {
        await navigator.clipboard.writeText(text);

        const button = document.getElementById("copyBtn");
        button.textContent = "Copied ✓";

        setTimeout(() => {
            button.textContent = "Copy notes";
        }, 2000);

    } catch {
        showError("Clipboard access is unavailable. Please use Export Markdown.");
    }
}

generateBtn.addEventListener("click", generateNotes);

urlInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        generateNotes();
    }
});

document.getElementById("downloadBtn")
    .addEventListener("click", exportMarkdown);

document.getElementById("copyBtn")
    .addEventListener("click", copyNotes);
