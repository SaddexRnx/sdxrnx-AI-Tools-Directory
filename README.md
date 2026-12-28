<p align="center"><b>English</b> · <a href="./ar/README.md">العربية</a> · <a href="./fr/README.md">Français</a> · <a href="./es/README.md">Español</a> · <a href="./zh/README.md">中文</a> · <a href="./hi/README.md">हिन्दी</a></p>

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/logo-dark.svg">
  <img src="./docs/logo.svg" width="112" height="112" alt="AI Tools Directory logo">
</picture>

# AI Tools Directory

<p><b>More than 25,000 AI tools, sorted by what they do.</b></p>

<p><a href="https://aitools.sdxrnx.xyz"><b>Search the directory</b></a> &nbsp;|&nbsp; <a href="https://t.me/Saddex_x">Telegram</a> &nbsp;|&nbsp; <a href="https://sdxrnx.xyz">My other projects</a></p>

</div>

<p align="center">
  <img src="./docs/site.webp" width="100%" alt="aitools.sdxrnx.xyz">
</p>

## Categories

| Category | Tools |
| :--- | ---: |
| [Audio & Music](./categories/Audio_Music.md) | 19 |
| [Automation & Agents](./categories/Automation_Agents.md) | 28 |
| [Business & Finance](./categories/Business_Finance.md) | 58 |
| [Coding & Development](./categories/Coding_Development.md) | 189 |
| [Customer Service & Chat](./categories/Customer_Service_Chat.md) | 21 |
| [Data & Analytics](./categories/Data_Analytics.md) | 83 |
| [Design & UX](./categories/Design_UX.md) | 73 |
| [Image Generation](./categories/Image_Generation.md) | 52 |
| [Productivity & Assistant](./categories/Productivity_Assistant.md) | 375 |
| [Research & Education](./categories/Research_Education.md) | 45 |
| [Sales & Marketing](./categories/Sales_Marketing.md) | 14 |
| [Video & Animation](./categories/Video_Animation.md) | 72 |
| [Writing & Content](./categories/Writing_Content.md) | 69 |
| [Miscellaneous](./categories/Miscellaneous.md) | 2,110 |

The [website](https://aitools.sdxrnx.xyz) searches every name and description. It also covers about 22,000 more tools from [`data/more-tools.json`](./data/more-tools.json) that we only know by name and description, with a web search link instead of an address. It's built from these pages with `node site/build.mjs`, so editing a page here updates the site.

## What to expect

- Each entry has a name, a short description, a price hint and a link.
- **Miscellaneous is big.** It holds open models from Hugging Face and tools nobody has sorted yet. Moving some to a proper category is the most useful help you can give.
- Links go to other people's sites. Being listed isn't an endorsement, and prices change, so check before you pay.
- The menus are translated into five languages. Tool descriptions are in English.

## Add or fix a tool

[Open an issue](https://github.com/SaddexRnx/sdxrnx-AI-Tools-Directory/issues/new/choose), or edit the category page yourself. [CONTRIBUTING.md](./CONTRIBUTING.md) shows the format.

`python3 scripts/clean.py` sorts every page, removes duplicates and updates the counts.

## Use the data

[`all_tools_translated_sample.json`](./all_tools_translated_sample.json) is a small sample of entries with translations, for anyone who wants to build on it.

## License

[MIT](./LICENSE).

## Contact

Found a bug, or want to talk about it? Write to me on **[Telegram: @Saddex_x](https://t.me/Saddex_x)**.

Built by [Saddek Renane](https://github.com/SaddexRnx), a developer from Algeria living in Doha.
