# Obsidian AutoLink LLM

This is an Obsidian plugin that automatically links keywords in your notes using a local CLI LLM tool (like `llm` or `codex-cli`).

## Features

-   **Auto-Linking**: Analyzes the current note's content and automatically creates wikilinks `[[keyword]]` for relevant terms found by the LLM.
-   **Local LLM Support**: Designed to work with CLI-based LLM tools for privacy and flexibility.
-   **Customizable Prompt**: You can tweak the prompt sent to the LLM to refine keyword extraction.

## Prerequisites

You must have a CLI tool installed that can accept a prompt via `stdin` and return text via `stdout`.

Examples:
-   [llm](https://llm.datasette.io/en/stable/) by Simon Willison
-   Any custom script that wraps an LLM API.

## Installation

1.  Download the latest release.
2.  Extract the `obsidian-autolink-llm` folder into your vault's `.obsidian/plugins/` directory.
3.  Reload Obsidian.
4.  Enable the plugin in settings.

## Configuration

1.  Go to **Settings** > **AutoLink LLM**.
2.  **CLI Command**: Enter the command to run your LLM.
    -   Example: `llm -m gpt-3.5-turbo` or `/path/to/my/script.sh`
3.  **Additional Prompt**: (Optional) Add custom instructions to guide the keyword extraction.

## Usage

1.  Open a note you want to process.
2.  Open the Command Palette (`Cmd/Ctrl + P`).
3.  Run `AutoLink LLM: Auto-Link Current Note`.
4.  The plugin will analyze the text and replace keywords with links.

## License

MIT
