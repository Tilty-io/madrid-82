import { existsSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const demoDirectoryName = 'demos'
const demoPagePattern = /^demo-.+\.html$/

/**
 * Returns the flat demo pages accepted as Vite entries and reports every
 * unexpected item found in the dedicated source directory.
 */
function getDemoEntryPoints(rootDir: string): Record<string, string> {
    const directory = resolve(rootDir, demoDirectoryName)
    const entries: Record<string, string> = {}

    if (!existsSync(directory)) {
        return entries
    }

    for (const item of readdirSync(directory, { withFileTypes: true })) {
        if (!item.isFile() || !demoPagePattern.test(item.name)) {
            console.warn(
                `[starter-zero:demos] Élément ignoré : "${demoDirectoryName}/${item.name}". ` +
                `Seuls les fichiers "demo-*.html" placés directement dans "${demoDirectoryName}/" sont pris en charge.`
            )
            continue
        }

        const name = item.name.replace(/\.html$/, '')
        entries[name] = resolve(directory, item.name)
    }

    return entries
}

/**
 * Scans root HTML pages and valid demo pages.
 * Returns a record usable by rollupOptions.input.
 */
export function getHtmlEntryPoints(rootDir: string = process.cwd()): Record<string, string> {
    const files = readdirSync(resolve(rootDir), { withFileTypes: true })
    const entries: Record<string, string> = {}

    for (const file of files) {
        if (file.isFile() && file.name.endsWith('.html')) {
            const name = file.name.replace(/\.html$/, '')
            entries[name] = resolve(rootDir, file.name)
        }
    }

    for (const [name, filePath] of Object.entries(getDemoEntryPoints(rootDir))) {
        if (entries[name]) {
            throw new Error(
                `[starter-zero:demos] Conflit de page : "${name}.html" existe à la racine et dans "${demoDirectoryName}/".`
            )
        }

        entries[name] = filePath
    }

    return entries
}
