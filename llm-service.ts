import { exec } from 'child_process';
import { AutoLinkSettings } from './settings';

export class LLMService {
    settings: AutoLinkSettings;

    constructor(settings: AutoLinkSettings) {
        this.settings = settings;
    }

    async extractKeywords(content: string): Promise<string[]> {
        const prompt = `
${this.settings.additionalPrompt}

Text to analyze:
${content}

Return ONLY a valid JSON array of strings.
IMPORTANT: The returned keywords must be EXACT substrings from the text. Do not modify capitalization, punctuation, or spelling.
Example: ["keyword1", "keyword2"]
`;

        return new Promise((resolve, reject) => {
            const command = this.settings.cliCommand;

            // Basic security check: ensure command is not empty
            if (!command.trim()) {
                reject(new Error('CLI Command is not configured.'));
                return;
            }

            const child = exec(command, (error, stdout, stderr) => {
                if (error) {
                    console.error(`exec error: ${error}`);
                    reject(error);
                    return;
                }
                if (stderr) {
                    console.warn(`stderr: ${stderr}`);
                }

                try {
                    // Attempt to find JSON in the output (in case there's extra text)
                    const jsonMatch = stdout.match(/\[.*\]/s);
                    if (jsonMatch) {
                        const keywords = JSON.parse(jsonMatch[0]);
                        if (Array.isArray(keywords)) {
                            resolve(keywords);
                        } else {
                            reject(new Error('LLM output is not an array.'));
                        }
                    } else {
                        reject(new Error('No JSON array found in LLM output.'));
                    }
                } catch (e) {
                    console.error('Failed to parse LLM output:', stdout);
                    reject(new Error('Failed to parse LLM output as JSON.'));
                }
            });

            if (child.stdin) {
                child.stdin.write(prompt);
                child.stdin.end();
            } else {
                reject(new Error('Could not write to CLI stdin.'));
            }
        });
    }
}
