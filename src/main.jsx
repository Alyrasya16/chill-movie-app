import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { Provider } from 'react-redux'
import { router } from "./router/index"
import { store } from "./store/redux/store"
import AppInitializer from "./components/AppInitializer"
import './index.css'

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <AppInitializer>
      <RouterProvider router={router}/>
    </AppInitializer>
  </Provider>
)