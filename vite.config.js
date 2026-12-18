import { defineConfig } from 'vite'
import htmlInclude from 'vite-plugin-html-include'
import { getHtmlEntryPoints } from './vite/getHtmlEntryPoints.js'
import viteAutoImportScss from "./vite/viteAutoImportScss";
import iconsGalleryPlugin from "./vite/iconsGalleryPlugin";
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from "@tailwindcss/vite";
import stripDevComments from "./vite/stripDevComments.ts";
import demoPagesPlugin from "./vite/demoPagesPlugin.ts";

export default defineConfig({
    base: './',
    plugins: [
        // Plugin to include HTML files in the build process with slots and variables
        htmlInclude(),
        stripDevComments(),
        // Automatically import all SCSS files from specified directories
        viteAutoImportScss([
            {
                inputDir: 'src/components/**/*.scss',
                outputFile: 'src/styles/components-all.scss'
            },
            {
                inputDir: 'src/animations/{floating,magnetic}/**/*.scss',
                outputFile: 'src/styles/animations-all.scss'
            },
            {
                inputDir: 'src/layout/**/*.scss',
                outputFile: 'src/styles/layout-all.scss'
            }
        ]),
        // Plugin to generate an icons gallery HTML file
        iconsGalleryPlugin({
            dirs: ['src/atoms/icons'],
            output: 'src/atoms/icons/_all.html'
        }),
        tailwindcss(),
        demoPagesPlugin()
    ],
    build: {
        rollupOptions: {
            input: getHtmlEntryPoints()
        }
    },
    resolve: {
        alias: {
            '@comp': fileURLToPath(new URL('./src/components/', import.meta.url)),
            '@components': fileURLToPath(new URL('./src/components/', import.meta.url)),
            '@layout': fileURLToPath(new URL('./src/layout/', import.meta.url)),
            '@icons': fileURLToPath(new URL('./src/atoms/icons/', import.meta.url)),
            '@style': fileURLToPath(new URL('./src/styles/', import.meta.url)),
            '@at': fileURLToPath(new URL('./src/atoms/', import.meta.url)),
            '@mol': fileURLToPath(new URL('./src/molecules/', import.meta.url)),
            '@org': fileURLToPath(new URL('./src/organisms/', import.meta.url)),
            '@anim': fileURLToPath(new URL('./src/animations/', import.meta.url)),
            // ...others alias
        }
    }
})
