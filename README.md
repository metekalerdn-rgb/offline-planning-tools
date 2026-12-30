# Offline Planning Tools

Small planning and budgeting apps that run in your browser. No account, no server, no tracking.

They are designed with adults with ADHD in mind: one thing on screen at a time, few choices, and no penalty for unfinished tasks. They are not medical tools.

| App | What it does |
|---|---|
| **One Thing Planner** (`planner.html`) | Write everything down, pick three tasks at most for today, then see one at a time. |
| **Safe to Spend** (`budget.html`) | Enter your account amount, your bills and your next income date. It shows what you can spend per day. |

## Use it

1. Choose **Code**, then **Download ZIP**, and unzip the file.
2. Open `index.html` in a browser. It works without an internet connection.

## Your data

Everything is saved in your browser's local storage and never sent anywhere. Clearing your browser data erases it, so use **Save a backup** in each app. Backups are plain JSON files and are not encrypted.

## Status

Early version. The logic has automated tests. Wider testing on phones and with screen readers is still to do.

Next:

- Install on a phone and keep working offline
- Test with screen readers
- Add translations, starting with French

## Development

There is no build step and no dependency. With Node.js 20 or later:

```
node --test
```

- `lib/planner.js` and `lib/budget.js`: logic, with no access to the page
- `lib/common.js`: saving, backups and page helpers
- `tests/`: automated tests

Bug reports and ideas are welcome in Issues. For code changes, keep the apps free of dependencies and network requests, and add a test when you change the logic.

This project is developed with the help of Claude, an AI assistant.

## License

[MIT](LICENSE)
