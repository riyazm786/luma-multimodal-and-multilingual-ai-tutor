import React from 'react';
import {createRoot} from 'react-dom/client';
import Player from './components/MicroAnimationPlayer';
let player;
window.stopScenes=()=>{if(player){player.unmount();player=null;window.speechSynthesis?.cancel()}};
window.showScenes=(host,scenes,concept)=>{
 window.stopScenes();
 let root=host.attachShadow({mode:'open'}),css=document.createElement('link'),panel=document.createElement('div');
 css.rel='stylesheet';css.href=new URL('./scene.css',document.baseURI);
 root.append(css,panel);player=createRoot(panel);
 player.render(<Player scenes={scenes} concept={concept}/>);
};
