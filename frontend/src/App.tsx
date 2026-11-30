// HTML y vista raíz: conecta la aplicación con el enrutador principal.
import { RouterProvider } from 'react-router-dom'
import { router } from './app/router.tsx'
import './styles/legacy.css'

function App() {
  return <RouterProvider router={router} />
}

export default App
