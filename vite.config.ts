import { defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import pages from './scripts/clock-in-pages.json' with { type: 'json' }

const methods = pages.map(page => ({ ...page, path: `/clock-in/${page.slug}/` }))

function methodHtml(html: string, page: typeof methods[number]) {
  const url = 'https://doorman.johncrm.com' + page.path
  const title = page.title + ' · Doorman'
  return html
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
    .replace(/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${url}"`)
    .replace(/<meta property="og:url" content="[^"]*"/, `<meta property="og:url" content="${url}"`)
    .replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${title}"`)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g, `$1${page.description}"`)
    .replace(/<noscript>[\s\S]*?<\/noscript>/,
      `<noscript><main><h1>${page.title}</h1><p>${page.description}</p></main></noscript>`)
}

// Mirror the directory redirects on GitHub Pages so relative URLs resolve correctly.
function directoryRedirects({ middlewares }: { middlewares: Connect.Server }) {
  middlewares.use((req, res, next) => {
    const url = req.originalUrl ?? ''
    const path = url.split('?')[0]
    const page = methods.find(page => page.path === path + '/')
    if (!page) return next()
    res.writeHead(308, { Location: page.path + url.slice(path.length) })
    res.end()
  })
}

const clockInPages: Plugin = {
  name: 'doorman-clock-in-pages',
  configureServer: directoryRedirects,
  configurePreviewServer: directoryRedirects,
  transformIndexHtml(html, { server, originalUrl }) {
    if (!server) return
    // In development Vite serves the homepage template for nested routes.
    const path = originalUrl?.split('?')[0].replace(/index\.html$/, '')
    const page = methods.find(page => page.path === path)
    if (page) return methodHtml(html, page)
  },
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      // Reuse the final HTML so the app, hashed assets and chat embed stay in sync.
      const home = bundle['index.html']
      if (home?.type !== 'asset') this.error('Missing homepage template.')
      const html = home.source.toString().replace(/(src|href)="\.\//g, '$1="../../')
      for (const page of methods) {
        this.emitFile({
          type: 'asset',
          fileName: page.path.slice(1) + 'index.html',
          source: methodHtml(html, page),
        })
      }
    },
  },
}

export default defineConfig({
  // Resolve assets from the document on the custom domain and on Pages previews.
  base: './',
  plugins: [react(), clockInPages],
  build: { target: 'es2022', sourcemap: false },
})
