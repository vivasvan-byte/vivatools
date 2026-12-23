import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import App from './App';
import {readPreference} from './locale';
import './style.css';
import './v2.css';
// Apply saved appearance before interactive elements mount, avoiding a light-to-dark flash.
document.documentElement.dataset.theme=readPreference('viva-theme',matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
createRoot(document.getElementById('root')!).render(<BrowserRouter><App/></BrowserRouter>);
