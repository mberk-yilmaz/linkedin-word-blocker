# LinkedIn Feed Filter (AI Content Blocker) 🛡️

A lightweight, open-source Google Chrome extension designed for those who want to keep their LinkedIn feed clean and are tired of seeing endless AI-related content, "Write code 10x faster with ChatGPT" posts, and prompt-engineering spam.

## Features ✨

- **Customizable Filter:** Add or remove any keywords you don't want to see (e.g., `chatgpt`, `copilot`, `#ai`, `midjourney`).
- **Instant Detection & Hiding:** Posts containing your blacklisted keywords are instantly hidden from your feed without leaving awkward blank spaces.
- **Session Log:** A transparent "Hidden this session" list in the extension popup lets you see exactly which posts were blocked and by which keyword in the background.
- **One-Click Toggle:** Easily pause the extension and reveal your entire feed with a simple ON/OFF switch.
- **Local & Secure:** Your data and keywords are stored entirely in your browser's local storage (`localStorage`). Absolutely no data is sent to external servers.

---

## How to Install (Manual Installation) 🚀

While we prepare for the Chrome Web Store release, you can easily install the extension via "Developer Mode" in just 30 seconds:

1. Download this project to your computer (Download as ZIP and extract, or clone via `git`).
2. Open your Google Chrome browser, type the following into the address bar, and hit Enter:
   ```text
   chrome://extensions/
   ```
3. Turn on the **"Developer mode"** switch in the top right corner.
4. Click the **"Load unpacked"** button that appears in the top left.
5. Select the `ai-blocker` folder you downloaded to your computer.

Congratulations! The extension is installed. You can click the puzzle 🧩 icon in the top right corner of Chrome to pin the **Feed Filter** extension for easy access.

---

## How to Use 💡

- Go to your LinkedIn homepage. The extension will run silently in the background.
- Click the extension icon to open the control panel.
- Type any keyword you want to block into the **Add a keyword...** input box and click **Add**. (You can also use the quick-add suggestions).
- As you scroll through your feed, any posts containing those keywords will be automatically hidden.
- If you want to temporarily disable the filter, simply use the **ON/OFF** switch at the top of the panel.

---

## Contributing 🤝

If you'd like to improve the project, feel free to open an Issue or submit a Pull Request!
