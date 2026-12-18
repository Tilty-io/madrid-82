import { existsSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import type { Plugin } from 'vite'

const demoDirectoryName = 'demos'
const demoPagePattern = /^demo-.+\.html$/
const demoOutputPattern = /^demos\/demo-[^/]+\.html$/
const demoHostPattern = /(?:^|\/)demos\/demo-[^/]+\.html$/

/**
 * Exposes flat demo pages at root-level URLs in development and promotes the
 * corresponding HTML assets to the root of the build output.
 */
export default function demoPagesPlugin(): Plugin {
    let rootDirectory = process.cwd()

    return {
        name: 'starter-zero-demo-pages',
        enforce: 'post',

        config() {
            return {
                experimental: {
                    renderBuiltUrl(filename, { hostId, hostType }) {
                        const normalizedHostId = hostId.replaceAll('\\', '/')

                        if (hostType === 'html' && demoHostPattern.test(normalizedHostId)) {
                            return `./${filename}`
                        }
                    }
                }
            }
        },

        configResolved(config) {
            rootDirectory = config.root
        },

        configureServer(server) {
            server.middlewares.use((request, response, next) => {
                if (!request.url) {
                    next()
                    return
                }

                const requestUrl = new URL(request.url, 'http://localhost')

                if (requestUrl.pathname === `/${demoDirectoryName}` || requestUrl.pathname.startsWith(`/${demoDirectoryName}/`)) {
                    response.statusCode = 404
                    response.end('Not Found')
                    return
                }

                const pageName = requestUrl.pathname.slice(1)

                if (!demoPagePattern.test(pageName) || pageName.includes('/')) {
                    next()
                    return
                }

                const sourceFile = resolve(rootDirectory, demoDirectoryName, pageName)

                if (!existsSync(sourceFile)) {
                    response.statusCode = 404
                    response.end('Not Found')
                    return
                }

                request.url = `/${demoDirectoryName}/${pageName}${requestUrl.search}`
                next()
            })
        },

        generateBundle: {
            order: 'post',
            handler(_options, bundle) {
                for (const [fileName, output] of Object.entries(bundle)) {
                    if (output.type !== 'asset' || !demoOutputPattern.test(fileName)) {
                        continue
                    }

                    const promotedFileName = basename(fileName)

                    if (bundle[promotedFileName]) {
                        this.error(
                            `[starter-zero:demos] Impossible de publier "${fileName}" : ` +
                            `"${promotedFileName}" existe déjà à la racine du build.`
                        )
                    }

                    delete bundle[fileName]
                    output.fileName = promotedFileName
                    bundle[promotedFileName] = output
                }
            }
        }
    }
}
