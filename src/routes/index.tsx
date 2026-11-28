import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <main className="px-5 py-16">
      <p className="m-0">Site en construction.</p>
    </main>
  )
}
