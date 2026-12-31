# How Vocca was measured

All figures come from one Windows 11 PC in December 2026, with OpenAI's `gpt-6-luna` where a model was used. Your PC,
connection and model will give other numbers. No other app was run in these tests, so they do not show that Vocca is
faster or cheaper than a particular one.

| What | Result | How |
| --- | --- | --- |
| Cost of 80 short tasks | $0.06 in all | 15 requests in the practice window, 5 runs each, and 5 runs that were stopped |
| Tasks that passed | 69 of 75 | The same runs. Ten were paused by real use of the mouse or keyboard; 61 of the other 65 passed |
| First step after the request | 1.5 s, median | The same runs |
| Bar opens after the shortcut | 32 to 74 ms | 20 presses |
| Vocca's own time for each action | 0.3 to 0.4 ms, median | A stand-in model that answers at once |
| Looking at the screen (picture, controls, encoding) | 86 ms, median | 20 runs at 1920 x 1080 |
| Animation | 95% of frames within 5.8 ms | Every bar scene, on a 180 Hz display |

The practice window is simpler than most real apps, so expect real tasks to take longer and fail more often.

## Why it uses few tokens

- A 1280 x 720 picture is about 1,100 input tokens with this model, and each step sends one.
- The model answers in short command lines, such as `press #12`, not in long JSON.
- Commands Vocca knows by heart ("next tab", "scroll down", "open notepad") never reach a model.
- A task stops and asks when it reaches the spending limit, $0.50 unless you change it.
