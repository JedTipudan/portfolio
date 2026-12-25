import { renderToString } from 'react-dom/server';
import { App } from './App';
export { projects } from './data/projects';
export { profile, socials } from './data/profile';
export { SCRIPT_PATH, VIEWBOX, DOT } from './lib/script';

export const render = (path: string) => renderToString(<App path={path} />);
