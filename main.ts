import { Editor, MarkdownView, Notice, Plugin } from 'obsidian';
import { AutoLinkSettings, AutoLinkSettingTab, DEFAULT_SETTINGS } from './settings';
import { LLMService } from './llm-service';
import { Linker } from './linker';

export default class AutoLinkPlugin extends Plugin {
    settings: AutoLinkSettings;

    async onload() {
        await this.loadSettings();

        // Command to auto-link the current note
        this.addCommand({
            id: 'auto-link-current-note',
            name: 'Auto-Link Current Note',
            editorCallback: async (editor: Editor, view: MarkdownView) => {
                new Notice('Auto-linking started...');

                const llmService = new LLMService(this.settings);
                const linker = new Linker(this.app, this.settings);

                try {
                    const content = editor.getValue();
                    new Notice('Analyzing text with LLM...');
                    const keywords = await llmService.extractKeywords(content);

                    new Notice(`Found ${keywords.length} keywords. Linking...`);
                    await linker.linkKeywords(editor, keywords);

                    new Notice('Auto-linking complete!');
                } catch (error) {
                    console.error(error);
                    new Notice(`Error: ${error.message}`);
                }
            }
        });

        // Settings Tab
        this.addSettingTab(new AutoLinkSettingTab(this.app, this));
    }

    onunload() {

    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    async saveSettings() {
        await this.saveData(this.settings);
    }
}
