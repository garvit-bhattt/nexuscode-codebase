'use strict'
require('./check-versions')()

const fs = require('fs')
const _originalReadFileSync = fs.readFileSync
const _fileCache = {}
fs.readFileSync = function (...args) {
  const filePath = args[0]
  if (typeof filePath === 'string' && (filePath.endsWith('.babelrc') || filePath.endsWith('package.json'))) {
    if (_fileCache[filePath]) return _fileCache[filePath]
  }

  let retries = 20
  while (retries > 0) {
    try {
      const result = _originalReadFileSync.apply(this, args)
      if (typeof filePath === 'string' && (filePath.endsWith('.babelrc') || filePath.endsWith('package.json'))) {
        _fileCache[filePath] = result
      }
      return result
    } catch (e) {
      if ((e.message && e.message.includes('UNKNOWN')) || e.code === 'UNKNOWN') {
        retries--
        if (retries === 0) throw e
        const start = Date.now()
        while (Date.now() - start < 100) {}
      } else {
        throw e
      }
    }
  }
}

const config = require('../config')
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = JSON.parse(config.dev.env.NODE_ENV)
}

const opn = require('opn')
const path = require('path')
const express = require('express')
const webpack = require('webpack')
const proxyMiddleware = require('http-proxy-middleware')
const webpackConfig = require('./webpack.dev.conf')

const port = process.env.PORT || config.dev.port
const autoOpenBrowser = !!config.dev.autoOpenBrowser
const proxyTable = config.dev.proxyTable

const app = express()

// MANDATORY SECURITY HEADERS (MUST BE FIRST)
// Enforced for StackBlitz WebContainer compatibility
app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless')
  next()
})

const compiler = webpack(webpackConfig)

const devMiddleware = require('webpack-dev-middleware')(compiler, {
  publicPath: webpackConfig.output.publicPath,
  quiet: false
})

const hotMiddleware = require('webpack-hot-middleware')(compiler, {
  log: false,
  heartbeat: 2000
})

// 1. Static Assets (Serve physical files from /static)
app.use('/static', express.static('./static'))

// 2. Proxy (Must be early to catch API/Account requests before fallback)
Object.keys(proxyTable).forEach(function (context) {
  let options = proxyTable[context]
  if (typeof options === 'string') {
    options = { target: options }
  }
  app.use(proxyMiddleware(options.filter || context, options))
})

// 3. History API Fallback (Rewrite non-asset URLs for SPA routing)
app.use(require('connect-history-api-fallback')({
  verbose: true,
  htmlAcceptHeaders: ['text/html', 'application/xhtml+xml'],
  rewrites: [
    {
      from: /^\/admin(\/.*)?$/,
      to: '/admin/index.html'
    },
    {
      // Match anything EXCEPT admin, static, and common file/API prefixes
      from: /^\/(?!admin|static|api|accounts|public|ws|.*\.js$|.*\.css$|.*\.json$|.*\.map$|.*\.css$|.*\.png$|.*\.jpg$|.*\.gif$|.*\.svg$|.*\.ico$).*$/,
      to: '/index.html'
    }
  ]
}))

// 4. Dev & Hot Middleware (Serve memory-hosted assets)
app.use(devMiddleware)
app.use(hotMiddleware)

const uri = 'http://localhost:' + port

let _resolve
const readyPromise = new Promise(resolve => {
  _resolve = resolve
})

console.log('> Starting dev server...')
devMiddleware.waitUntilValid(() => {
  console.log('> Listening at ' + uri + '\n')
  if (autoOpenBrowser && process.env.NODE_ENV !== 'testing') {
    opn(uri)
  }
  _resolve()
})

const server = app.listen(port)

module.exports = {
  ready: readyPromise,
  close: () => {
    server.close()
  }
}
