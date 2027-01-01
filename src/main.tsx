import {StrictMode, Suspense, lazy} from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'
import {App} from './App'
import {methods} from './methods/data'

const method=methods.find(({slug})=>location.pathname.replace(/index\.html$/,'')==='/clock-in/'+slug+'/')
const MethodPage=lazy(()=>import('./methods/MethodPage'))
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {method?<Suspense fallback={null}><MethodPage method={method}/></Suspense>:<App/>}
  </StrictMode>
)
