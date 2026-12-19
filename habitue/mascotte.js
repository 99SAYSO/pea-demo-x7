/* Mascotte Habitué : le smiley clin d'œil en boule brillante. Il suit la souris, cligne, et fait un clin d'œil quand on le touche. */
(function(){
const MOUTH="M469.0,750.4C406.3,743.6 346.5,712.9 302.6,665.2C270.0,629.7 261.0,607.7 270.9,588.2C277.9,574.4 287.6,568.5 303.5,568.5C319.1,568.5 326.5,572.8 337.2,587.9C381.6,650.6 454.9,681.9 527.2,669.1C588.3,658.3 646.5,613.9 672.8,558.0C675.7,551.7 679.1,544.6 680.2,542.3C693.0,515.0 732.8,514.4 746.7,541.3C758.2,563.5 739.5,609.3 699.9,655.5C641.9,723.3 553.6,759.6 469.0,750.4Z",EYE_L="M350.5,484.2C315.3,473.7 295.5,424.9 307.4,378.5C326.3,305.4 399.7,304.8 417.7,377.6C432.4,437.2 394.5,497.3 350.5,484.2Z",WINK="M571.2,435.9C558.1,429.4 554.0,413.1 562.0,399.4C572.9,380.9 606.6,354.7 634.0,343.6C675.0,326.9 730.1,334.1 758.1,359.8C780.4,380.2 771.5,411.5 743.4,411.5C735.5,411.5 735.2,411.4 721.9,404.7C683.6,385.4 645.1,391.9 609.1,423.9C592.7,438.4 582.7,441.6 571.2,435.9Z";
window.HBmascotte=function(el,opt){
  opt=opt||{};
  el.classList.add("masc");
  el.innerHTML=`<div class="masc-body"><span class="masc-hl"></span><svg class="masc-face" viewBox="60 57 879 879"><path class="m" d="${MOUTH}"/><path class="el" d="${EYE_L}"/><path class="er" d="${WINK}"/></svg></div><span class="masc-sh"></span>`;
  const face=el.querySelector(".masc-face"),body=el.querySelector(".masc-body"),eye=el.querySelector(".el");
  let tx=0,ty=0,cx=0,cy=0,raf;
  const look=(x,y)=>{const r=el.getBoundingClientRect();const dx=(x-(r.left+r.width/2))/innerWidth,dy=(y-(r.top+r.height/2))/innerHeight;tx=Math.max(-1,Math.min(1,dx*2.2));ty=Math.max(-1,Math.min(1,dy*2.2));};
  addEventListener("pointermove",e=>look(e.clientX,e.clientY),{passive:true});
  const loop=()=>{cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;const s=el.offsetWidth/100;
    face.style.transform=`translate(${cx*9}%,${cy*8}%) scale(${1-Math.abs(cx)*.06},${1-Math.abs(cy)*.06})`;
    body.style.setProperty("--hx",(35-cx*8)+"%");body.style.setProperty("--hy",(28-cy*8)+"%");
    raf=requestAnimationFrame(loop);};loop();
  if(!opt.still){let t=0;setInterval(()=>{if(Math.random()<.5)return;eye.classList.add("blink");setTimeout(()=>eye.classList.remove("blink"),160);},2200);
    let a=0;setInterval(()=>{a++;if(a%3===0&&!el.matches(":hover"))el.querySelector(".er").classList.add("wiggle"),setTimeout(()=>el.querySelector(".er").classList.remove("wiggle"),700);},2600);}
  el.addEventListener("pointerdown",()=>{el.classList.remove("boing");void el.offsetWidth;el.classList.add("boing");eye.classList.add("blink");setTimeout(()=>eye.classList.remove("blink"),260);if(opt.onTap)opt.onTap();});
  el.wink=()=>{const r=el.querySelector(".er");r.classList.remove("wiggle");void r.offsetWidth;r.classList.add("wiggle");el.classList.remove("boing");void el.offsetWidth;el.classList.add("boing");setTimeout(()=>r.classList.remove("wiggle"),700);};
  el.gold=()=>{el.classList.add("gold");clearTimeout(el._g);el._g=setTimeout(()=>el.classList.remove("gold"),4200);};
  return el;
};
})();
