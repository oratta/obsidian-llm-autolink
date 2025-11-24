import { App, PluginSettingTab, Setting } from 'obsidian';
import AutoLinkPlugin from './main';

export interface AutoLinkSettings {
    cliCommand: string;
    keywordsDirectory: string;
    autoCreateNotes: boolean;
    additionalPrompt: string;
}

export const DEFAULT_SETTINGS: AutoLinkSettings = {
    cliCommand: 'claude',
    keywordsDirectory: 'Keywords',
    autoCreateNotes: false,
    additionalPrompt: 'Extract key technical terms and important concepts from the following text. Return them as a JSON array of strings.'
}

export class AutoLinkSettingTab extends PluginSettingTab {
    plugin: AutoLinkPlugin;

    constructor(app: App, plugin: AutoLinkPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;

        containerEl.empty();

        containerEl.createEl('h2', { text: 'AutoLink LLM Settings' });

        new Setting(containerEl)
            .setName('CLI Command')
            .setDesc('The command to execute the LLM tool (e.g., "claude", "gh copilot explain"). The note content will be passed via stdin.')
            .addText(text => text
                .setPlaceholder('claude')
                .setValue(this.plugin.settings.cliCommand)
                .onChange(async (value) => {
                    this.plugin.settings.cliCommand = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Keywords Directory')
            .setDesc('The directory where new keyword notes will be created (if enabled).')
            .addText(text => text
                .setPlaceholder('Keywords')
                .setValue(this.plugin.settings.keywordsDirectory)
                .onChange(async (value) => {
                    this.plugin.settings.keywordsDirectory = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Auto-Create Notes')
            .setDesc('If enabled, new notes will be created for linked keywords in the specified directory.')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.autoCreateNotes)
                .onChange(async (value) => {
                    this.plugin.settings.autoCreateNotes = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Additional Prompt')
            .setDesc('Instructions for the LLM on how to identify keywords.')
            .addTextArea(text => text
                .setPlaceholder('Extract key technical terms...')
                .setValue(this.plugin.settings.additionalPrompt)
                .onChange(async (value) => {
                    this.plugin.settings.additionalPrompt = value;
                    await this.plugin.saveSettings();
                }));
    }
}
