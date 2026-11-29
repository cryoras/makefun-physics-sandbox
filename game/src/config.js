export const FIELD={width:1280,height:800,ground:664,left:254,right:1260};
export const STEP=1000/60;
export const MAX_PARTS=150;
export const MODES={free:{name:'Free build',title:'Your next good idea starts here.',hint:'Place clever parts, then see what gravity teaches you.'},tower:{name:'Tower challenge',title:'Reach for the 8 m line.',hint:'Build tall. Stay upright for 12 seconds. No anchors, just balance.'},bridge:{name:'Bridge challenge',title:'Mind the gap. Carry the load.',hint:'Steel ends within 16 px auto-bolt. Anchor on ledges. Test weight drops at 3 s.'},wreck:{name:'Wreck challenge',title:'Three balls. One beautiful mess.',hint:'Click in the arena to launch. Knock the tower below the dotted line.'}};
export function randomSeed(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
