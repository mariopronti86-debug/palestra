import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { createBrowserRouter, RouterProvider } from 'react-router'
import HomePage from './pages/HomePage'
import NewExercisePage from './pages/NewExercisePage'
import ExercisePage from './pages/ExercisePage'
import NotFoundPage from './pages/NotFoundPage'
import MainLayout from './layouts/MainLayout'
import WorkoutProvider from './context/WorkoutContext'

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <HomePage />
      },

      {
        path: '/exercise/new',
        element: <NewExercisePage />
      },

      {
        path: '/exercise/:id',
        element: <ExercisePage />
      },

      {
        path: '*',
        element: <NotFoundPage />
      },
    ]
  }
]);

// il Provider sta fuori dal router: l'allenamento resta quando cambio pagina
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WorkoutProvider>
      <RouterProvider router={router} />
    </WorkoutProvider>
  </StrictMode>,
)
