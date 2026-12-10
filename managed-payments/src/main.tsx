import ReactDOM from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { ConvexReactClient } from 'convex/react'
import { ConvexAuthProvider } from '@convex-dev/auth/react'
import { getRouter } from './router'

const router = getRouter()
const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string)

const rootElement = document.getElementById('app')!

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <ConvexAuthProvider client={convex}>
      <RouterProvider router={router} />
    </ConvexAuthProvider>,
  )
}
