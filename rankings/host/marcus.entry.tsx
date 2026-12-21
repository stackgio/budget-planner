import React from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {Marcus} from '../../video/src/story/components/Marcus';
let root: any;
(window as any).drawMarcus = (el: HTMLElement, props: any) => {
	root ??= createRoot(el);
	flushSync(() => root.render(<Marcus {...props} />));
};
