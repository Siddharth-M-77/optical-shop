import Image from 'next/image';
import glasses from '@images/glasses-3d.webp';
import { siteConfig } from '@/lib/site-config';
import { namePaths, nameViewBox } from './name-paths';

/**
 * Runs before the first paint. The intro plays once per browser tab session, on the first page opened.
 * A tap, scroll or key press skips it. Visitors who prefer reduced motion, or have no JavaScript, never see it.
 */
const script = `(function(){try{
if(sessionStorage.getItem('intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
sessionStorage.setItem('intro','1');
var h=document.documentElement,ev=['pointerdown','wheel','touchmove','keydown'];
function skip(){if(h.dataset.intro==='play')h.dataset.intro='skip'}
function done(e){if(e&&e.animationName.indexOf('intro-open'))return;delete h.dataset.intro;clearTimeout(t);removeEventListener('animationend',done);ev.forEach(function(n){removeEventListener(n,skip)})}
h.dataset.intro='play';
var t=setTimeout(done,7000);
addEventListener('animationend',done);
ev.forEach(function(n){addEventListener(n,skip,{passive:true})});
}catch(e){}})()`;

/** Opening animation: the shop name is written, 3D glasses fly in, then the screen opens. Styles are in globals.css. */
export default function Intro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <div className="intro" aria-hidden="true">
        <div className="intro-door" />
        <div className="intro-door" />
        <div className="intro-stage text-paper">
          <Image src={glasses} alt="" sizes="(min-width: 820px) 436px, 54vw" className="intro-glasses" />
          <svg viewBox={nameViewBox} className="intro-name">
            <path d={namePaths[0]} pathLength={1} className="text-neon-yellow" />
            <path d={namePaths[1]} pathLength={1} className="text-neon-pink" />
          </svg>
          <p className="intro-latin">{siteConfig.name}</p>
        </div>
      </div>
    </>
  );
}
