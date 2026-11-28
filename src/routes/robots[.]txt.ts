import { createFileRoute } from '@tanstack/react-router'

// Served by the Node server; also the target of the Docker healthcheck (infra/).
// No sitemap line yet: the site has no domain.
const body = 'User-agent: *\nAllow: /\n'

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () => new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }),
    },
  },
})
