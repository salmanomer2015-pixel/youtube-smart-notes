
# ✦ YouTube Smart Notes

> Turn YouTube videos into smart summaries, key takeaways and organized study notes.

YouTube Smart Notes is a free and open-source web application that extracts available YouTube captions and converts them into organized notes.

Spend less time searching through videos and more time learning.

## ✨ Features

- 🔗 YouTube video URL support
- 📝 Automatic transcript extraction
- 📌 Smart extractive summaries
- 💡 Important key takeaways
- ⏱️ Timestamp-based transcript navigation
- 📄 Full transcript viewer
- 📋 Copy notes to clipboard
- ⬇️ Export notes as Markdown
- 📱 Responsive mobile-friendly interface
- 🌙 Modern dark UI
- 🆓 Free and open source

## 🖥️ Preview

The application provides a modern dashboard with:
- YouTube video player
- Summary and key takeaways
- Timestamped transcript
- Markdown export functionality

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Python | Backend language |
| Flask | Web framework |
| YouTube Transcript API | Transcript extraction |
| HTML5 | Application structure |
| CSS3 | User interface |
| JavaScript | Frontend functionality |

## 📁 Project Structure

```text
youtube-smart-notes/
├── app.py
├── requirements.txt
├── .env.example
├── .gitignore
├── LICENSE
├── README.md
├── templates/
│   └── index.html
└── static/
    ├── css/
    │   └── style.css
    └── js/
        └── app.js
```

## 🚀 Installation

### 1. Clone the repository

```bash
git clone https://github.com/salmanomer2015-pixel/youtube-smart-notes.git
```

### 2. Open the project folder

```bash
cd youtube-smart-notes
```

### 3. Create a virtual environment

```bash
python -m venv venv
```

Activate it:

**Windows:**
```bash
venv\Scripts\activate
```

**Linux / macOS:**
```bash
source venv/bin/activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the application

```bash
python app.py
```

### 6. Open in your browser

```text
http://127.0.0.1:5000
```

## 📖 How to Use

1. Open YouTube Smart Notes.
2. Copy a YouTube video URL.
3. Paste the URL into the input field.
4. Click Generate Notes.
5. Wait for transcript extraction and note generation.
6. Read the summary and key takeaways.
7. Explore the full transcript using timestamps.
8. Copy or download your notes.

## 🧠 How Summarization Works

The current version uses extractive summarization.

It:
1. Extracts the available transcript.
2. Splits the transcript into sentences.
3. Calculates word importance using frequency.
4. Ranks sentences based on their scores.
5. Selects important sentences for the summary and key takeaways.

This version does not require an AI API key.

## ⚠️ Limitations

- Videos must have accessible captions.
- Some videos may restrict transcript access.
- The current summarizer is extractive, not an advanced generative AI model.
- Transcript availability depends on YouTube.
- Very long transcripts may take longer to process.
- The video player requires an internet connection.

## 🗺️ Roadmap

Planned improvements:

- [ ] AI-powered summaries using an LLM
- [ ] Support for multiple transcript languages
- [ ] Automatic chapter generation
- [ ] User accounts
- [ ] Save notes and access them later
- [ ] PDF export
- [ ] Dark/light mode switch
- [ ] Browser extension
- [ ] Batch video processing
- [ ] YouTube playlist support

## 🤝 Contributing

Contributions are welcome!

1. Fork this repository.
2. Create a feature branch.
3. Commit your changes.
4. Push the branch.
5. Open a Pull Request.

Please open an issue before making major changes.

## 🔒 Privacy

The application does not currently store user accounts or notes in a database.

Video URLs and transcripts are processed by the backend. Transcript retrieval involves requests to YouTube through the transcript library.

Do not submit private or confidential video content.

## 📜 License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for details.

## ⭐ Support

If you find this project useful, consider giving it a star on GitHub!

Made with ❤️ for lifelong learners.
