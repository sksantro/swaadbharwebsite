/* Steam rising off a hot dish: a small WebGL noise shader on a transparent canvas.
   Without WebGL the canvas simply stays empty. */
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision mediump float;varying vec2 v;uniform float t;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec2 u=v;float y=u.y;
 u.x+=(fb(vec2(u.y*2.2-t*.35,t*.12))-.5)*.55*y;
 float w=fb(vec2(u.x*5.5,u.y*2.6-t*.55)+fb(vec2(u.x*3.,u.y*2.-t*.3))*1.6);
 float s=smoothstep(.4,.8,w);
 float m=exp(-pow((u.x-.5)/(.13+y*.13),2.))*smoothstep(0.,.16,y)*smoothstep(1.,.35,y);
 float a=s*m*.85;gl_FragColor=vec4(vec3(1.,.96,.9)*a,a);}`;

export function createSteam(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return { run() {} };
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return { run() {} };
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  const time = gl.getUniformLocation(prog, 't');
  let raf = 0, last = 0;
  const frame = now => {
    raf = requestAnimationFrame(frame);
    if (now - last < 32) return; // 30 frames a second is plenty for steam
    last = now;
    gl.uniform1f(time, (now / 1000) % 600); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { run(on) { if (on && !raf) raf = requestAnimationFrame(frame); if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } } };
}
