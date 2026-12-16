# Contributing

## Suggest a tool

1. Search the repository for its name first.
2. [Open an issue](https://github.com/SaddexRnx/sdxrnx-AI-Tools-Directory/issues/new/choose) and pick "Suggest a tool".

A tool should be live, use AI for its main job, and have its own website or repository.

## Fix a tool

Pick "Report a problem" and say what's wrong: a dead link, an old price, the wrong category.

## Edit it yourself

Every category is one Markdown table in [`categories/`](./categories/). Add a row like this:

```
| **Tool name** | One plain sentence about what it does. | Free | [Visit](https://example.org) |
```

- Price is `Free`, `Paid`, `Varies` or `Unknown`.
- Link to the maker's own site, without tracking parameters.
- Order doesn't matter. Run `python3 scripts/clean.py` and it sorts the pages, removes duplicates and updates the counts.

Then open a pull request against `main`.

## Translate

The five language pages list the categories. Corrections from native speakers are very welcome.

Questions: [Telegram](https://t.me/Saddex_x).
