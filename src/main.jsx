import Reports from "./components/Reports";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

import Stories from "./components/Stories";
const params = new URLSearchParams(location.search);
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {params.has("reports") ? <Reports /> : params.has("stories") || params.has("story") ? <Stories slug={params.get("story")} /> : <App />}
  </StrictMode>,
)
