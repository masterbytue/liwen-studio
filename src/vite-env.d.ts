/// <reference types="vite/client" />

// The vendored motion engine (src/glin-motion) reads process.env.NODE_ENV; Vite replaces it at build time.
declare const process: { env: { NODE_ENV?: string } }
