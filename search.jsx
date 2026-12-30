// LICENSE_CODE JPL inscription search: find an inscription and show it
import React, {useState, useEffect} from 'react';
import ReactDOM from 'react-dom/client';
import {html_elm_frag_append} from 'lif-kernel/util';
import style from './style.css' with {type: 'css'};

// Inscription
const ordinals = 'https://ordinals.com';
// an inscription id: the transaction id, 'i', and the index in it
const id_valid = id=>/^[0-9a-f]{64}i\d+$/.test(id);
// the typed text as an id. Of a pasted link, the part after its last '/'
const id_parse = text=>text.trim().toLowerCase().replace(/^.*\//, '');

// inscriptions to try
const examples = [
  {name: 'Lj65 game',
    id: 'c6040c06144c8c95276e34b889cd28cc916425525ec7711a969f17f2c8ef9bd9i0'},
  {name: 'Skull image',
    id: '6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799i0'},
  {name: 'Monkey',
    id: 'fb162a46943e5d7d31d72ee2c8c850e66c1ca5d0d453068aa63883528285ed21i0'},
  {name: 'Generative art',
    id: 'b2de70a5658d3659b74a9a349e02ed9396318eab844073b6f35e726dea9e103ei0'},
  {name: 'Script',
    id: '547a6709441bc5c9d206150ce5fb7605c28a90c46bd6e4330c4420cb41477aeai0'},
  {name: 'Text',
    id: '99dfe03e22d556dc6e12209403936f840ff0eb542d075cfb0efa7f794192862bi0'},
];

// ?q= of the page
function url_q_get(){
  return new URLSearchParams(location.search).get('q')||'';
}
// changes ?q= without loading the page
function url_q_set(q){
  let u = new URL(location.href);
  if (q)
    u.searchParams.set('q', q);
  else
    u.searchParams.delete('q');
  if (u.href!=location.href)
    history.replaceState(null, '', u);
}

// {invalid: true}, {found: true}, {not_found: true} or {error}
async function inscription_lookup(id){
  if (!id_valid(id))
    return {invalid: true};
  let res;
  try {
    res = await fetch('/content/'+id);
  } catch(e){
    return {error: e.message};
  }
  if (res.ok)
    return {found: true};
  if (res.status==404)
    return {not_found: true};
  return {error: 'HTTP '+res.status};
}

// Components
const github_icon = '/.lif/git/github.com/primer/octicons/icons'
  +'/mark-github-24.svg';

const Ext = ({href, children})=>
  <a href={href} target="_blank" rel="noopener">{children}</a>;

function Result({id, res}){
  if (res.invalid){
    return (
      <div className="result">
        <h2 className="error">Not a valid inscription id</h2>
        <p>An inscription id is 64 hex characters, the letter i and a
          number.</p>
      </div>
    );
  }
  if (res.loading){
    return (
      <div className="result">
        <h2 className="dim">Looking up...</h2>
      </div>
    );
  }
  if (res.error){
    return (
      <div className="result">
        <h2>Could not look up the inscription</h2>
        <p className="error">{res.error}</p>
      </div>
    );
  }
  if (res.not_found){
    return (
      <div className="result">
        <h2>Inscription not found</h2>
      </div>
    );
  }
  return (
    <div className="result">
      <p>
        <a className="btn" href={'/'+id}>Open inscription</a>{' '}
        <Ext href={ordinals+'/inscription/'+id}>View on ordinals.com</Ext>
      </p>
      <iframe className="view" src={'/content/'+id} />
    </div>
  );
}

const App = ()=>{
  // input: what is typed. id: the id that is looked up
  const [input, setInput] = useState(url_q_get);
  const [id, setId] = useState(()=>id_parse(input));
  const [res, setRes] = useState(null);
  // takes the typed text: the id, and ?q= without loading the page
  function commit(){
    let v = id_parse(input);
    setId(v);
    url_q_set(v);
  }
  function on_submit(e){
    e.preventDefault();
    commit();
  }
  // while typing: look up shortly after the last key
  useEffect(()=>{
    let timer = setTimeout(commit, 400);
    return ()=>clearTimeout(timer);
  }, [input]);
  useEffect(()=>{
    let cancelled = false;
    (async()=>{
      setRes(id ? {loading: true} : null);
      if (!id)
        return;
      let r = await inscription_lookup(id);
      if (!cancelled)
        setRes(r);
    })();
    return ()=>{ cancelled = true; };
  }, [id]);
  return (
    <div className="container">
      <a className="lif-logo" href="https://github.com/lif-zone/lif-coin">
        <img src="/.lif/npm/lif-kernel/lif.svg" />
      </a>
      <a className="github-link"
        href="https://github.com/lif-zone/lif-inscription">
        <img src={github_icon} />
      </a>
      <h1>Inscription</h1>
      <p className="lead">Find a Bitcoin <Ext href={ordinals}>ordinals</Ext>
        {' '}inscription and view it.</p>
      <form className="search" onSubmit={on_submit}>
        <input className="search-name" value={input} autoFocus
          placeholder="inscription id" spellCheck="false"
          autoCapitalize="none" autoComplete="off"
          onChange={e=>setInput(e.target.value)} />
        <button className="search-btn" type="submit">Search</button>
      </form>
      <p className="examples">
        Examples:{' '}
        {examples.map((x, i)=>(
          <span key={x.id}>
            {i>0 && ' | '}
            <a href="#" onClick={e=>{
              e.preventDefault();
              setInput(x.id);
            }}>{x.name}</a>
          </span>
        ))}
      </p>
      {res && <Result key={id} id={id} res={res} />}
    </div>
  );
};

function main(){
  document.adoptedStyleSheets.push(style);
  html_elm_frag_append(document.head, `
    <meta name=viewport content='width=device-width, initial-scale=1' />
  `);
  document.title = 'Inscription - Bitcoin ordinals';
  let _root = document.body.appendChild(document.createElement('div'));
  let root = ReactDOM.createRoot(_root);
  root.render(<App />);
}

main();
