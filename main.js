import {str} from 'lif-kernel/util.js';

function run_html_text(html){
  document.open();
  document.write(html);
  document.close();
}

// Shows an inscription by its type: html as the page itself, an image as
// an image, anything else as its text.
async function run(url){
  let res = await fetch(url);
  if (res.status!=200){
    document.body.textContent = 'inscription not found';
    return;
  }
  let type = res.headers.get('content-type')||'';
  if (type.startsWith('image/')){
    let img = document.body.appendChild(document.createElement('img'));
    img.style = 'height: 100vh; max-width: 100%; object-fit: contain; '
      +'image-rendering: pixelated';
    img.src = url;
    return;
  }
  let text = await res.text();
  if (type.startsWith('text/html'))
    return run_html_text(text);
  document.body.appendChild(document.createElement('pre')).textContent = text;
}

async function start(){
  let p = location.pathname;
  let id;
  let v;
  if (v=str.starts(p, '/preview/'))
    id = v.rest;
  else if (v=str.starts(p, '/content/'))
    id = v.rest;
  else if (v=p.match(/^\/[0-9a-f]{64}i\d+$/))
    id = p.slice(1);
  // no inscription in the URL: the search page
  if (!id)
    return await import('./search.jsx');
  await run('/content/'+id);
}

start();
