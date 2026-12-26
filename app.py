
import os
import re
from collections import Counter
from urllib.parse import urlparse, parse_qs

from flask import Flask, jsonify, render_template, request
from youtube_transcript_api import YouTubeTranscriptApi

app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 2 * 1024 * 1024

STOPWORDS = set("""
a an the and or but if then than so because as at by for from in into
of on onto to up with without is am are was were be been being do does
did have has had can could will would should may might must this that
these those it its i you he she we they them their our your my me us
what which who whom when where why how not no yes very more most some
any all each every few many much also just about after before during
over under again further once here there out off own same too only
""".split())


def extract_video_id(url):
    parsed = urlparse(url.strip())
    host = parsed.netloc.lower().replace("www.", "")

    if host == "youtu.be":
        video_id = parsed.path.strip("/").split("/")[0]

    elif host in ("youtube.com", "m.youtube.com", "music.youtube.com"):
        if parsed.path == "/watch":
            video_id = parse_qs(parsed.query).get("v", [""])[0]
        else:
            match = re.match(
                r"^/(?:embed|shorts|live)/([^/?]+)",
                parsed.path
            )
            video_id = match.group(1) if match else ""

    else:
        video_id = ""

    if not re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id):
        raise ValueError("Please enter a valid YouTube video URL.")

    return video_id


def get_transcript(video_id):
    api = YouTubeTranscriptApi()

    try:
        transcript = api.fetch(video_id, languages=["en", "en-US", "en-GB"])
    except Exception:
        try:
            transcript_list = api.list(video_id)
            transcript = None

            for item in transcript_list:
                if item.language_code.startswith("en"):
                    transcript = item.fetch()
                    break

            if transcript is None:
                transcript = next(iter(transcript_list)).fetch()

        except Exception as error:
            raise RuntimeError(
                "Could not retrieve captions. This video may not have "
                "available transcripts, or YouTube may be blocking access."
            ) from error

    return [
        {
            "text": item.text.replace("\n", " ").strip(),
            "start": float(item.start),
            "duration": float(item.duration)
        }
        for item in transcript
        if item.text.strip()
    ]


def split_sentences(text):
    sentences = re.split(r'(?<=[.!?])\s+', text)

    return [
        sentence.strip()
        for sentence in sentences
        if len(sentence.strip().split()) >= 5
    ]


def summarize_transcript(segments):
    full_text = " ".join(segment["text"] for segment in segments)
    sentences = split_sentences(full_text)

    if not sentences:
        return [], []

    words = re.findall(r"\b[a-zA-Z]{3,}\b", full_text.lower())
    frequencies = Counter(
        word for word in words if word not in STOPWORDS
    )

    scored = []

    for index, sentence in enumerate(sentences):
        sentence_words = re.findall(
            r"\b[a-zA-Z]{3,}\b", sentence.lower()
        )

        score = sum(
            frequencies[word] for word in sentence_words
        ) / max(len(sentence_words), 1)

        scored.append((score, index, sentence))

    top_sentences = sorted(
        scored, key=lambda item: item[0], reverse=True
    )[:8]

    key_points = [
        item[2] for item in sorted(top_sentences, key=lambda x: x[1])
    ]

    summary_sentences = sorted(
        scored, key=lambda item: item[0], reverse=True
    )[:4]

    summary = [
        item[2] for item in sorted(summary_sentences, key=lambda x: x[1])
    ]

    return summary, key_points


def make_timestamp(seconds):
    seconds = int(seconds)
    hours, remainder = divmod(seconds, 3600)
    minutes, seconds = divmod(remainder, 60)

    if hours:
        return f"{hours:02}:{minutes:02}:{seconds:02}"

    return f"{minutes:02}:{seconds:02}"


def generate_notes(segments):
    summary, key_points = summarize_transcript(segments)

    return {
        "summary": summary,
        "key_points": key_points,
        "transcript": [
            {
                "text": segment["text"],
                "start": segment["start"],
                "timestamp": make_timestamp(segment["start"])
            }
            for segment in segments
        ]
    }


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/notes", methods=["POST"])
def create_notes():
    data = request.get_json(silent=True) or {}
    url = data.get("url", "").strip()

    if not url:
        return jsonify({"error": "Please enter a YouTube URL."}), 400

    try:
        video_id = extract_video_id(url)
        segments = get_transcript(video_id)

        if not segments:
            return jsonify({"error": "No transcript found."}), 404

        notes = generate_notes(segments)

        return jsonify({
            "success": True,
            "video_id": video_id,
            "video_url": f"https://www.youtube.com/watch?v={video_id}",
            "embed_url": f"https://www.youtube-nocookie.com/embed/{video_id}",
            "total_segments": len(segments),
            "notes": notes
        })

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except RuntimeError as error:
        return jsonify({"error": str(error)}), 422

    except Exception:
        app.logger.exception("Unexpected error while generating notes")
        return jsonify({
            "error": "Something went wrong. Please try again."
        }), 500


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=int(os.environ.get("PORT", 5000)),
        debug=os.environ.get("FLASK_DEBUG") == "1"
    )
