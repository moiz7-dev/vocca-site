<p align="center">
  <a href="https://moiz7-dev.github.io/vocca-site/"><img src="media/banner.png" alt="Vocca, an AI desktop agent for Windows. Say it or type it: Vocca clicks, types and finishes it on your screen."></a>
</p>

<h1 align="center">The best alternative to OpenAI Skydive for Windows</h1>

<p align="center">
  <b>The most optimized, token-efficient, polished and feature-rich Skydive alternative.</b><br>
  Control your PC by voice or text, with OpenAI, Claude, Gemini, Grok or a free local model.
</p>

<p align="center">
  <a href="https://github.com/moiz7-dev/vocca-site/releases/latest"><img alt="Download Vocca for Windows" src="https://img.shields.io/badge/Download_for_Windows-46_MB-f6b94a?style=for-the-badge&labelColor=241a2e"></a>
</p>

<p align="center">
  <a href="#see-it-work">Demos</a> ·
  <a href="#vocca-vs-openai-skydive">Compare with Skydive</a> ·
  <a href="#start-in-three-steps">Quick start</a> ·
  <a href="#everything-it-does">Features</a> ·
  <a href="#questions">Questions</a> ·
  <a href="https://moiz7-dev.github.io/vocca-site/">Website</a>
</p>

<p align="center">
  <img src="media/fill-form.gif" width="800" alt="Screen recording: asked to fill in a form for Sam Rao and send it, Vocca types the name and note, picks the day, the service and the time, counts down and sends the request.">
</p>

<p align="center"><sub>“Fill this in for Sam Rao, then send it.” A real run with an OpenAI model. Only the typing of the request is sped up, and the dentist is a page made for this demo.</sub></p>

## Why Vocca

<table>
<tr><td width="20%"><b>Token-efficient</b></td><td>80 short test tasks cost <b>$0.06</b> in total with OpenAI's <code>gpt-6-luna</code>. Each step sends one small picture and gets back a few words. Commands like “next tab” use no AI at all.</td></tr>
<tr><td width="20%"><b>Optimized</b></td><td>Native Rust, not Electron. The bar opens in <b>under 75 ms</b>, the first step typically starts in <b>1.5 s</b>, and Vocca adds less than 1 ms of its own to each action.</td></tr>
<tr><td width="20%"><b>Polished</b></td><td>One calm bar, a guided setup and a safe practice desk. Vo, the mascot, shows you where every click lands.</td></tr>
<tr><td width="20%"><b>Feature-rich</b></td><td>Screen tasks, dictation, recipes, reminders, clipboard history, circle to ask and more, in one app.</td></tr>
</table>

[How these were measured](benchmarks.md)

## See it work

<table>
<tr>
<td width="50%"><img src="media/voice-reply.gif" alt="Animation: someone holds the keys and says reply to Priya and say Friday works. Vocca opens the reply, types it, counts down and sends it."></td>
<td width="50%"><img src="media/show-me-how.gif" alt="Screen recording: asked how to book a check-up, Vocca puts numbered rings on the real buttons and lists the steps."></td>
</tr>
<tr>
<td><b>Say it, and it is done.</b> Hold the keys, talk, let go.</td>
<td><b>Or let it teach you.</b> “Show me how” marks the real buttons, and you do the clicking.</td>
</tr>
<tr>
<td><img src="media/circle.gif" alt="Animation: a late fee on an invoice is circled, and Vocca explains why it is there."></td>
<td><img src="media/settings.gif" alt="Screen recording: Vocca turns on dark mode and turns off sounds in the practice window."></td>
</tr>
<tr>
<td><b>Circle anything and ask.</b> Bills, errors, charts, words you don't know.</td>
<td><b>Give it two jobs at once.</b> It checks the screen again before it says done.</td>
</tr>
</table>

<sub>The two on the right are screen recordings. The two on the left are animations.</sub>

## Vocca vs. OpenAI Skydive

Skydive came to Windows on 18 December 2026, inside the ChatGPT app. Vocca is for you if you want to choose the AI, pay once, or skip the ChatGPT plan.

| | **Vocca** | OpenAI Skydive | Opensky |
| --- | --- | --- | --- |
| Open source | No | No | ✅ MIT |
| Price | 3 days free, then Rs 199 once | Needs ChatGPT Pro or Business Premium | Free |
| Works on | Windows 10 and 11 | Windows and macOS | Windows, macOS and Linux |
| Choose your AI | ✅ OpenAI, Claude, Gemini, Grok and more | OpenAI models | ✅ ChatGPT, Gemini and more |
| Local models | ✅ Ollama or your own server | Not listed | ✅ |
| Built with | Rust, about 46 MB | Part of the ChatGPT app | Electron, about 190 MB |
| Where you can use it | No region limit of its own | Pro plans: not in the EEA, UK or Switzerland | No region limit listed |
| Shows you where to click | ✅ | ✅ | ✅ |
| Pauses before sending or deleting | ✅ | ✅ | ✅ |
| Limit it to one app | ✅ | Not listed | ✅ |
| Hands-free wake phrase | ✅ | Not listed | ✅ |
| Follows only your voice | ✅ | Not listed | Not listed |
| Dictation into any app, with clean-up | ✅ | Not listed | Not listed |
| Reminders, to-dos and focus timer | ✅ | Not listed | Not listed |
| Clipboard history | ✅ | Not listed | Not listed |
| Takes tasks from Claude over MCP | ✅ | Not listed | Not listed |
| Signed installer | Not yet | ✅ | ✅ |

<sub>Checked on 31 December 2026 in OpenAI's <a href="https://learn.chatgpt.com/docs/features/skydive">Skydive guide</a> and <a href="https://openai.com/index/meet-skydive/">announcement</a> and <a href="https://help.openai.com/articles/20001745">help page</a>, and in <a href="https://github.com/saadkamal/opensky">Opensky's</a> documentation. “Not listed” means we did not find it there. Something wrong or out of date? <a href="https://github.com/moiz7-dev/vocca-site/issues">Tell us</a> and we will fix it.</sub>

## Start in three steps

**1. Install it.** [Download Vocca](https://github.com/moiz7-dev/vocca-site/releases/latest) for Windows 10 or 11. It needs no administrator password. The installer is not signed yet, so Windows shows a blue box: press **More info**, then **Run anyway**. [Check your download first](https://moiz7-dev.github.io/vocca-site/#windows-warning).

**2. Choose your AI.** Paste a key, or pick a free Ollama model that runs on your PC. Setup tests it for you.

**3. Try the practice desk.** It has pretend files, settings and messages, so nothing can go wrong.

<table>
<tr>
<td width="50%"><img src="media/setup-ai.png" alt="Setup: choose your AI from OpenAI, Gemini, Claude, Ollama, Grok, OpenRouter, Groq, DeepSeek and Mistral"></td>
<td width="50%"><img src="media/setup-voice.png" alt="Setup: teach Vocca your voice with four short lines, so it answers to you and not to other people in the room"></td>
</tr>
<tr>
<td><img src="media/setup-control.png" alt="Setup: try the countdown before sending, and press Esc twice to stop everything"></td>
<td><img src="media/practice.png" alt="The practice desk, with pretend settings, files and a message to try tasks on"></td>
</tr>
</table>

| Do this | Press |
| --- | --- |
| Type a task | <kbd>Ctrl</kbd> <kbd>Alt</kbd> <kbd>Enter</kbd> |
| Say a task | Hold <kbd>Ctrl</kbd> <kbd>Alt</kbd> <kbd>Space</kbd>, or say “Hey Vocca” |
| Dictate into any app | Hold <kbd>Ctrl</kbd> <kbd>Win</kbd> |
| Say a rough idea, get finished text | <kbd>Ctrl</kbd> <kbd>Alt</kbd> <kbd>W</kbd> |
| Circle something and ask | <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>Space</kbd> |
| Stop everything | <kbd>Esc</kbd> <kbd>Esc</kbd> |

**Good first tasks:** “Put mail beside calendar”, “Show me how to rename this”, “Remind me to stretch at 5 pm”, “dark mode on kar do”.

## Everything it does

<table>
<tr>
<td width="33%"><img src="media/tile-listen.png" alt="The Vocca bar listening to: Reply to Priya and say Friday works"><br><b>Hears you</b><br>Hold a key or say “Hey Vocca”. Teach it your voice and it leaves out the TV and other people.</td>
<td width="33%"><img src="media/tile-countdown.png" alt="A card that counts down before Vocca presses Send in Mail"><br><b>Asks first</b><br>Sending and deleting count down. Paying always waits for your own click.</td>
<td width="33%"><img src="media/tile-answer.png" alt="An answer card with three numbered steps for turning on dark mode"><br><b>Explains</b><br>Clear steps in writing, with “Do it for me” one press away.</td>
</tr>
<tr>
<td><img src="media/tile-tools.png" alt="The slash menu with recipes, copy text from the screen, pick a colour, clipboard history, summarise and translate"><br><b>Has the small tools too</b><br>Copy text out of pictures, pick a colour, translate or summarise a selection.</td>
<td><img src="media/tile-clipboard.png" alt="A list of recently copied text"><br><b>Remembers what you copied</b><br>Clipboard history, off until you turn it on.</td>
<td><img src="media/tile-reminders.png" alt="A reminder card and a running focus timer"><br><b>Keeps you on track</b><br>Reminders, to-dos, notes, habits and a focus timer.</td>
</tr>
</table>

<details>
<summary><b>More features</b></summary>

- **Instant commands.** Open apps, switch tabs, scroll, change the volume or move windows, with no AI and no cost.
- **Recipes.** Save a task under a name. Run it by name or with its own shortcut.
- **Preview mode.** See every step marked on the screen before anything is touched.
- **Change your mind.** Add to a task while it runs. Moving the mouse pauses it.
- **Keeps listening.** After a task, just say the next one. “Play the second video” works after “open YouTube”.
- **Memory you control.** “Remember that my sister is Priya.” You can read and delete every line.
- **Notes for one app.** Tell Vocca how you like things done in a single program.
- **Hinglish and other languages.** It listens for the languages set in Windows.
- **Works with Claude.** Connect over MCP to share notes, or let Claude ask Vocca for a task. Each one starts only after you press Allow.

</details>

## Use the AI you already have

| AI | Tasks | Voice |
| --- | :---: | :---: |
| OpenAI, Gemini, Grok, Groq, Mistral | ✅ | ✅ |
| Claude, OpenRouter, DeepSeek | ✅ | With another key, or offline |
| Ollama, on your PC | ✅ Free | Offline, best in English |
| Your own OpenAI-compatible server | ✅ | With another key, or offline |

You pay your provider directly and Vocca shows the running total. A task stops and asks at **$0.50**, a limit you can change.

## You stay in charge

- **Stop at any time.** Esc twice ends everything. Moving the mouse or typing pauses the task.
- **Your keys stay yours.** They are encrypted on your PC and go only to their own provider. There is no Vocca account.
- **Private things stay private.** Password boxes, password managers and private browser windows are blacked out before a picture is sent.
- **Share one app, not your screen.** With this switch on, every other window reaches the AI as solid black.
- **Pictures are sent only during a task**, and only to the AI you chose. With a local model they stay on your PC.

Like any AI, Vocca can get things wrong. Watch it work, most of all with things that matter. [Privacy policy](https://moiz7-dev.github.io/vocca-site/privacy.html)

## Questions

<details>
<summary><b>Is there an alternative to OpenAI Skydive for Windows?</b></summary>

Yes. Vocca is an independent alternative made for Windows 10 and 11. It looks at your screen, clicks, types and checks the result, like Skydive, with the AI you choose.
</details>

<details>
<summary><b>Can I use it without ChatGPT Pro?</b></summary>

Yes. Vocca needs no ChatGPT plan. Use an API key from any provider above, or a free local model. You pay the provider only for what you use.
</details>

<details>
<summary><b>Can I use Claude, Gemini or Ollama instead of OpenAI?</b></summary>

Yes. Pick one in setup and change it at any time on the AI providers page.
</details>

<details>
<summary><b>Does it work offline?</b></summary>

With Ollama and the offline speech model, tasks and voice both run on your PC. Smaller local models are slower and make more mistakes than cloud ones.
</details>

<details>
<summary><b>Is Vocca free?</b></summary>

It is free for 3 days, then Rs 199 plus tax, once. There is no subscription. You pay your AI provider separately, or nothing with a local model.
</details>

<details>
<summary><b>Is Vocca open source?</b></summary>

No. This page holds the downloads, the website and the place to report problems. Each release lists the installer, and the <a href="https://moiz7-dev.github.io/vocca-site/#windows-warning">website</a> shows how to check the file you downloaded.
</details>

<details>
<summary><b>Does it run on macOS or Linux?</b></summary>

No. Vocca is made for Windows. On a Mac or Linux, look at <a href="https://github.com/saadkamal/opensky">Opensky</a> or <a href="https://github.com/walidboulanouar/freefall">Freefall</a>.
</details>

<details>
<summary><b>Does it talk back?</b></summary>

No. You can talk to it, and it answers in writing.
</details>

## Help it grow

If Vocca saves you some clicks, **give it a star** so that other people can find it. [Report a bug or suggest a feature](https://github.com/moiz7-dev/vocca-site/issues/new/choose).

## License

Copyright 2026 Moiz Ratlamwala. All rights reserved. Using the app falls under the [terms](https://moiz7-dev.github.io/vocca-site/terms.html).

<sub>Vocca is an independent project. It is not affiliated with, endorsed by or sponsored by OpenAI, Anthropic, Google, Microsoft or any other company named here. Their names are trademarks of their owners.</sub>
