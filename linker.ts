import { App, Editor, TFile, normalizePath } from 'obsidian';
import { AutoLinkSettings } from './settings';

export class Linker {
    app: App;
    settings: AutoLinkSettings;

    constructor(app: App, settings: AutoLinkSettings) {
        this.app = app;
        this.settings = settings;
    }

    async linkKeywords(editor: Editor, keywords: string[]) {
        const content = editor.getValue();
        let newContent = content;

        // Mask code blocks and inline code
        const placeholders: Map<string, string> = new Map();
        let placeholderIndex = 0;

        const mask = (text: string, regex: RegExp) => {
            return text.replace(regex, (match) => {
                const placeholder = `__AUTOLINK_PLACEHOLDER_${placeholderIndex++}__`;
                placeholders.set(placeholder, match);
                return placeholder;
            });
        };

        // Mask code blocks (```...```)
        newContent = mask(newContent, /```[\s\S]*?```/g);
        // Mask inline code (`...`)
        newContent = mask(newContent, /`[^`\n]+`/g);

        // Get existing files in the keywords directory
        const existingFiles = await this.getExistingKeywords();

        // Sort keywords by length (descending) to avoid partial matches interfering
        const sortedKeywords = [...keywords].sort((a, b) => b.length - a.length);

        for (const keyword of sortedKeywords) {
            // Find best match in existing files
            const bestMatch = this.findBestMatch(keyword, existingFiles);

            const linkText = bestMatch ? bestMatch : keyword;
            const linkLabel = bestMatch && bestMatch !== keyword ? `|${keyword}` : '';
            const replacement = `[[${linkText}${linkLabel}]]`;

            // Escape regex special characters in keyword
            const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            // Match keyword that is NOT preceded by [[ or [ and NOT followed by ]] or ]
            const regex = new RegExp(`(?<!\\[\\[|\\|)(?<!\\[)${escapedKeyword}(?!\\]\\])(?!\\])`, 'g');

            const previousContent = newContent;
            newContent = newContent.replace(regex, replacement);

            // Create note if enabled and it's a NEW keyword (no match found)
            // AND if the keyword was actually found and replaced in the text
            if (this.settings.autoCreateNotes && !bestMatch && newContent !== previousContent) {
                await this.createNoteIfNotExists(keyword);
            }
        }

        // Unmask placeholders
        placeholders.forEach((value, key) => {
            newContent = newContent.replace(key, value);
        });

        if (newContent !== content) {
            editor.setValue(newContent);
        }
    }

    async getExistingKeywords(): Promise<string[]> {
        const folderPath = this.settings.keywordsDirectory;
        if (!await this.app.vault.adapter.exists(folderPath)) {
            return [];
        }

        const files = this.app.vault.getFiles();
        return files
            .filter(file => file.path.startsWith(folderPath) && file.extension === 'md')
            .map(file => file.basename);
    }

    findBestMatch(keyword: string, existingKeywords: string[]): string | null {
        let bestMatch = null;
        let minDistance = Infinity;
        const threshold = 0.4; // Allow 40% difference

        for (const existing of existingKeywords) {
            const distance = this.levenshtein(keyword, existing);
            const maxLen = Math.max(keyword.length, existing.length);
            const normalizedDistance = distance / maxLen;

            if (normalizedDistance < threshold && distance < minDistance) {
                minDistance = distance;
                bestMatch = existing;
            }
        }

        return bestMatch;
    }

    levenshtein(a: string, b: string): number {
        const matrix = [];

        for (let i = 0; i <= b.length; i++) {
            matrix[i] = [i];
        }

        for (let j = 0; j <= a.length; j++) {
            matrix[0][j] = j;
        }

        for (let i = 1; i <= b.length; i++) {
            for (let j = 1; j <= a.length; j++) {
                if (b.charAt(i - 1) == a.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
                    );
                }
            }
        }

        return matrix[b.length][a.length];
    }
    async createNoteIfNotExists(keyword: string) {
        const folderPath = this.settings.keywordsDirectory;
        // Sanitize filename: replace / \ : * ? " < > | with -
        const safeFilename = keyword.replace(/[\\/:*?"<>|]/g, '-');
        const fileName = `${safeFilename}.md`;
        const filePath = normalizePath(`${folderPath}/${fileName}`);

        // Check if folder exists, create if not
        if (!await this.app.vault.adapter.exists(folderPath)) {
            await this.app.vault.createFolder(folderPath);
        }

        // Check if file exists
        const file = this.app.vault.getAbstractFileByPath(filePath);
        if (!file) {
            await this.app.vault.create(filePath, `# ${keyword}\n\nAuto-generated by AutoLink.`);
        }
    }
}
