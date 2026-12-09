const {useState,useEffect,useMemo,useRef}=React;const h=React.createElement;

/* ---------- Data structure: nodes ---------- */
let nid=1;const N=(v,l=null,r=null)=>({id:'n'+(nid++),val:v,l,r});
const clone=t=>t?JSON.parse(JSON.stringify(t)):null;
const find=(t,id)=>!t?null:t.id===id?t:find(t.l,id)||find(t.r,id);
const size=t=>t?1+size(t.l)+size(t.r):0;
const preVals=t=>t?[t.val,...preVals(t.l),...preVals(t.r)]:[];

/* ---------- General binary tree logic ---------- */
function completeTree(a){const ns=a.map(v=>N(v));ns.forEach((n,i)=>{n.l=ns[2*i+1]||null;n.r=ns[2*i+2]||null});return ns[0]||null}
function delId(t,id){if(!t)return t;if(t.l&&t.l.id===id)t.l=null;else if(t.r&&t.r.id===id)t.r=null;else{delId(t.l,id);delId(t.r,id)}return t}

/* ---------- BST logic ---------- */
const bstFind=(t,v)=>{while(t){if(v===t.val)return true;t=v<t.val?t.l:t.r}return false};
function bstIns(t,v){if(!t)return N(v);if(v<t.val)t.l=bstIns(t.l,v);else t.r=bstIns(t.r,v);return t}
function bstDel(t,v){if(!t)return null;
 if(v<t.val){t.l=bstDel(t.l,v);return t}if(v>t.val){t.r=bstDel(t.r,v);return t}
 if(!t.l)return t.r;if(!t.r)return t.l;           // 0 or 1 child
 let s=t.r;while(s.l)s=s.l;t.val=s.val;t.r=bstDel(t.r,s.val);return t} // 2 children: inorder successor
function bstPath(t,v){const p=[];while(t){p.push(t.id);if(v===t.val)return{p,f:true};t=v<t.val?t.l:t.r}return{p,f:false}}
const isBST=(t,lo=-Infinity,hi=Infinity)=>!t||(t.val>lo&&t.val<hi&&isBST(t.l,lo,t.val)&&isBST(t.r,t.val,hi));

/* ---------- Traversals (produce real step lists) ---------- */
const NAMES={pre:'Preorder',in:'Inorder',post:'Postorder',lvl:'Level Order'};
function steps(t,type){const out=[],seen=[];if(!t)return out;
 const v=(n,text)=>{seen.push(n.val);out.push({id:n.id,seen:[...seen],text})};
 const no=(c)=>c?'':' (none)';
 const pre=n=>{if(!n)return;v(n,`Visit ${n.val} first (Root), then go left${no(n.l)}, then right${no(n.r)}.`);pre(n.l);pre(n.r)};
 const ino=n=>{if(!n)return;ino(n.l);v(n,`${n.l?'The left subtree is finished':'There is no left child'}, so visit ${n.val} (Root) now. Then go right${no(n.r)}.`);ino(n.r)};
 const post=n=>{if(!n)return;post(n.l);post(n.r);v(n,`Left${no(n.l)} and right${no(n.r)} subtrees are finished, so visit ${n.val} last.`)};
 if(type==='pre')pre(t);else if(type==='in')ino(t);else if(type==='post')post(t);
 else{const q=[[t,0]];while(q.length){const[n,d]=q.shift();const k=[n.l&&'left',n.r&&'right'].filter(Boolean).join(' and ');
  v(n,`Level ${d}: take ${n.val} from the queue and visit it${k?`, then add its ${k} child to the queue`:' (leaf, nothing to add)'}.`);
  if(n.l)q.push([n.l,d+1]);if(n.r)q.push([n.r,d+1])}}
 return out}

/* ---------- Layout: x = inorder index, y = depth (never overlaps) ---------- */
function layout(t){const pos={};let i=0,md=0;const go=(n,d)=>{if(!n)return;go(n.l,d+1);pos[n.id]={x:i++,y:d,n};md=Math.max(md,d);go(n.r,d+1)};go(t,0);return{pos,cols:i,rows:md+1}}

/* ---------- Input parsing ---------- */
function parse(s){const t=s.trim();if(!t)return{err:'Please enter at least one number.'};
 const ps=t.split(/[,\s]+/).filter(Boolean);
 for(const p of ps)if(!/^[-+]?\d+(\.\d+)?$/.test(p))return{err:`“${p}” is not a valid number. Use numbers separated by commas or spaces.`};
 if(ps.length>63)return{err:'Please enter at most 63 values.'};return{v:ps.map(Number)}}
function one(s){const p=parse(s);if(p.err)return p;if(p.v.length!==1)return{err:'Enter exactly one number here.'};return{v:p.v[0]}}

/* ---------- Components ---------- */
function TreeSvg({root,extra,onSel,mini,pathSet,zoom=1,sel}){
 const L=useMemo(()=>layout(root),[root]);
 if(!root)return h('div',{className:'empty'},'The tree is empty. Generate a tree or insert a value to begin.');
 const sx=mini?24:56,sy=mini?30:76,r=mini?9:22,pad=mini?14:44;
 const W=(L.cols-1)*sx+2*pad,H=(L.rows-1)*sy+2*pad;
 const P=id=>({x:pad+L.pos[id].x*sx,y:pad+L.pos[id].y*sy});
 const items=Object.values(L.pos),edges=[];
 items.forEach(({n})=>[n.l,n.r].forEach(c=>{if(c){const a=P(n.id),b=P(c.id);
  edges.push(h('line',{key:n.id+c.id,className:'ed'+(pathSet&&pathSet.has(n.id)&&pathSet.has(c.id)?' path':''),x1:a.x,y1:a.y,x2:b.x,y2:b.y}))}}));
 const nodes=items.map(({n,x})=>{const p=P(n.id);
  const c=['nd',n.id===root.id&&'root',!n.l&&!n.r&&'leaf',extra&&extra(n),sel===n.id&&'sel'].filter(Boolean).join(' ');
  return h('g',{key:n.id,className:c,style:{transform:`translate(${p.x}px,${p.y}px)`},onClick:onSel?()=>onSel(n.id):undefined},
   h('g',{className:'pop',style:{animationDelay:(mini?0:x*0.05)+'s'}},h('title',null,'id '+n.id),h('circle',{r}),h('text',null,String(n.val))))});
 const z=mini?1:zoom;
 return h('svg',{className:mini?'mini':'big',viewBox:`0 0 ${W} ${H}`,width:W*z,height:H*z,role:'img','aria-label':'Binary tree diagram'},edges,nodes)}

const M=(v,l,r)=>N(v,l,r);
const EXAMPLES=[
 ['Full binary tree',M(1,M(2,M(4),M(5)),M(3)),'Every node has 0 or 2 children.'],
 ['Complete binary tree',M(1,M(2,M(4),M(5)),M(3,M(6),null)),'All levels full except the last, which fills from the left.'],
 ['Perfect binary tree',M(1,M(2,M(4),M(5)),M(3,M(6),M(7))),'All internal nodes have 2 children and all leaves share one depth.'],
 ['Skewed binary tree',M(1,null,M(2,null,M(3,null,M(4)))),'Every node has one child, so it behaves like a linked list.'],
 ['Binary search tree',M(8,M(3,M(1),M(6)),M(10,null,M(14))),'Left subtree values are smaller, right subtree values are larger.']];

function App(){
 const [mode,setMode]=useState('bst'),[root,setRoot]=useState(null),[hist,setHist]=useState([]),[sel,setSel]=useState(null);
 const [inp,setInp]=useState('50, 30, 70, 20, 40, 60, 80'),[val,setVal]=useState(''),[side,setSide]=useState('l'),[rep,setRep]=useState(false);
 const [msg,setMsg]=useState({t:'Enter values and click Generate Tree.',k:'info'});
 const [trav,setTrav]=useState(null),[tt,setTt]=useState('pre'),[play,setPlay]=useState(false),[speed,setSpeed]=useState(4);
 const [path,setPath]=useState([]),[found,setFound]=useState(null),[zoom,setZoom]=useState(1),[cd,setCd]=useState(null);
 const timers=useRef([]);
 const say=(t,k='ok')=>setMsg({t,k});
 const clearViz=()=>{timers.current.forEach(clearTimeout);timers.current=[];setTrav(null);setPlay(false);setPath([]);setFound(null);setCd(null)};
 const commit=(nr,t,k='ok')=>{setHist(x=>[...x,JSON.stringify(root)]);setRoot(nr);clearViz();if(sel&&!find(nr,sel))setSel(null);say(t,k)};

 const generate=(src=inp,m=mode)=>{const p=parse(src);if(p.err)return say(p.err,'err');
  let t=null;const skip=[];
  if(m==='bst'){for(const v of p.v){if(bstFind(t,v))skip.push(v);else t=bstIns(t,v)}}else t=completeTree(p.v);
  commit(t,`Generated a ${m==='bst'?'binary search tree':'general binary tree (filled level by level)'} with ${size(t)} nodes.`+(skip.length?` Skipped duplicates: ${skip.join(', ')}.`:''));
  setZoom(1);setSel(null)};
 const example=s=>{setInp(s);generate(s)};
 const random=()=>{const n=7+Math.floor(Math.random()*5),set=new Set();while(set.size<n)set.add(Math.floor(Math.random()*130)-30);const s=[...set].join(', ');setInp(s);generate(s)};
 const resetAll=()=>{clearViz();setRoot(null);setHist([]);setSel(null);setInp('50, 30, 70, 20, 40, 60, 80');setVal('');setZoom(1);say('Visualization reset.','info')};
 const undo=()=>{if(!hist.length)return say('Nothing to undo.','err');const last=hist[hist.length-1];setHist(hist.slice(0,-1));setRoot(JSON.parse(last));clearViz();setSel(null);say('Undid the last operation.','info')};
 const switchMode=m=>{if(m===mode)return;setMode(m);clearViz();
  if(m==='bst'&&root&&!isBST(root)){let t=null;preVals(root).forEach(v=>{if(!bstFind(t,v))t=bstIns(t,v)});
   setHist(x=>[...x,JSON.stringify(root)]);setRoot(t);setSel(null);say('Switched to BST. The old tree broke BST ordering, so its values were re-inserted as a BST (duplicates dropped).','info')}
  else say(m==='bst'?'Switched to Binary Search Tree mode.':'Switched to General Binary Tree mode.','info')};

 const insert=()=>{const p=one(val);if(p.err)return say(p.err,'err');const v=p.v;
  if(mode==='bst'){if(bstFind(root,v))return say(`Duplicate: ${v} already exists. This BST rejects duplicate values.`,'err');
   const t=bstIns(clone(root),v);commit(t,`Node ${v} inserted successfully.`);const r=bstPath(t,v);
   r.p.forEach((id,i)=>timers.current.push(setTimeout(()=>setPath(r.p.slice(0,i+1)),i*350)));
   timers.current.push(setTimeout(()=>setPath([]),r.p.length*350+900));setVal('');return}
  if(!root){commit(N(v),`Root node ${v} created.`);setVal('');return}
  if(!sel)return say('Select a parent node first by clicking it in the tree.','err');
  const t=clone(root),par=find(t,sel),k=side;
  if(par[k]&&!rep)return say(`The ${k==='l'?'left':'right'} child of ${par.val} is already occupied. Tick “Replace” to overwrite it and its subtree.`,'err');
  par[k]=N(v);commit(t,`Node ${v} inserted as the ${k==='l'?'left':'right'} child of ${par.val}.`);setVal('')};

 const search=()=>{const p=one(val);if(p.err)return say(p.err,'err');if(!root)return say('The tree is empty.','err');const v=p.v;clearViz();
  let ids=[],f=null;
  if(mode==='bst'){const r=bstPath(root,v);ids=r.p;f=r.f?ids[ids.length-1]:null}
  else{const dfs=n=>{if(!n)return false;ids.push(n.id);if(n.val===v){f=n.id;return true}return dfs(n.l)||dfs(n.r)};dfs(root)}
  say(`Searching for ${v}…`,'info');
  ids.forEach((id,i)=>timers.current.push(setTimeout(()=>setPath(ids.slice(0,i+1)),i*500)));
  timers.current.push(setTimeout(()=>{setFound(f||'miss');say(f?`Value ${v} found after visiting ${ids.length} node${ids.length>1?'s':''}.`:`Value ${v} not found.`,f?'ok':'err')},ids.length*500))};

 const del=()=>{
  if(mode==='bst'){let v;if(val.trim()){const p=one(val);if(p.err)return say(p.err,'err');v=p.v}else if(sel&&find(root,sel))v=find(root,sel).val;else return say('Enter a value or select a node to delete.','err');
   if(!bstFind(root,v))return say(`Value ${v} not found.`,'err');
   commit(bstDel(clone(root),v),`Node ${v} deleted successfully.`);setVal('')}
  else{if(!sel||!find(root,sel))return say('Select a node to delete.','err');setCd(sel)}};
 const confirmDel=()=>{const t=clone(root),n=find(t,cd),c=size(n);const nr=t.id===cd?null:delId(t,cd);commit(nr,`Deleted node ${n.val} and its subtree (${c} node${c>1?'s':''}).`)};

 /* traversal controls */
 const begin=type=>{if(!root){say('The tree is empty. There is nothing to traverse.','err');return null}setPath([]);setFound(null);const t={type,steps:steps(root,type),idx:0};setTrav(t);say(`${NAMES[type]} traversal started.`,'info');return t};
 const next=()=>{if(!trav)return begin(tt);setTrav(t=>t.idx<t.steps.length-1?{...t,idx:t.idx+1}:t)};
 const prev=()=>setTrav(t=>t&&t.idx>0?{...t,idx:t.idx-1}:t);
 const playT=()=>{if(!root)return say('The tree is empty. There is nothing to traverse.','err');
  if(!trav||trav.idx>=trav.steps.length-1)begin(tt);setPlay(true)};
 const resetT=()=>{setTrav(null);setPlay(false);say('Traversal reset.','info')};
 useEffect(()=>{if(!play)return;const id=setInterval(()=>setTrav(t=>t&&t.idx<t.steps.length-1?{...t,idx:t.idx+1}:t),2000/speed);return()=>clearInterval(id)},[play,speed]);
 useEffect(()=>{if(trav&&trav.idx>=trav.steps.length-1)setPlay(false)},[trav]);
 useEffect(()=>()=>timers.current.forEach(clearTimeout),[]);

 const cur=trav&&trav.steps[trav.idx];
 const seen=useMemo(()=>trav?new Set(trav.steps.slice(0,trav.idx).map(s=>s.id)):null,[trav]);
 const pathSet=useMemo(()=>new Set(path),[path]);
 const extra=n=>[seen&&seen.has(n.id)&&'vis',cur&&cur.id===n.id&&'cur',pathSet.has(n.id)&&'path',found===n.id&&'found'].filter(Boolean).join(' ');
 const sn=sel&&find(root,sel);
 const done=trav&&trav.idx>=trav.steps.length-1;
 const B=(label,onClick,c='',dis)=>h('button',{className:'btn '+c,onClick,disabled:dis},label);

 return h('div',{className:'app'},
  h('header',null,h('div',null,h('h1',null,'Binary Tree Visualizer'),h('div',{className:'sub'},'Build a tree from your own numbers and watch every operation step by step.')),
   h('span',{className:'badge'},'Active mode: '+(mode==='bst'?'Binary Search Tree':'General Binary Tree'))),
  h('div',{className:'grid'},
   h('aside',null,
    h('div',{className:'card'},h('h2',null,'Tree mode'),
     h('div',{className:'seg'},B('General Binary Tree',()=>switchMode('gen'),mode==='gen'?'on':''),B('Binary Search Tree',()=>switchMode('bst'),mode==='bst'?'on':'')),
     h('div',{className:'sub',style:{marginTop:8}},mode==='bst'?'Values go left if smaller and right if larger. Duplicates are rejected.':'No ordering rules. You choose the parent and side for each new node.')),
    h('div',{className:'card'},h('h2',null,'Build a tree'),
     h('label',{htmlFor:'vals'},'Numbers separated by commas or spaces'),
     h('input',{id:'vals',type:'text',value:inp,onChange:e=>setInp(e.target.value),onKeyDown:e=>e.key==='Enter'&&generate()}),
     h('div',{className:'row'},B('Generate Tree',()=>generate(),'pri'),B('Random',random),B('Reset',resetAll,'dng')),
     h('div',{className:'row'},h('span',{className:'sub'},'Examples:'),B('Balanced',()=>example('50, 30, 70, 20, 40, 60, 80')),B('Skewed',()=>example('10, 20, 30, 40, 50')),B('Negatives',()=>example('0, -5, 5, -10, -2, 3, 8')))),
    h('div',{className:'card'},h('h2',null,'Operations'),
     h('label',{htmlFor:'v'},'Value'),
     h('input',{id:'v',type:'text',value:val,placeholder:'e.g. 40',onChange:e=>setVal(e.target.value)}),
     mode==='gen'&&h('div',null,
      h('label',{htmlFor:'s'},'Insert as child of the selected node'),
      h('select',{id:'s',value:side,onChange:e=>setSide(e.target.value)},h('option',{value:'l'},'Left child'),h('option',{value:'r'},'Right child')),
      h('label',null,h('input',{type:'checkbox',checked:rep,onChange:e=>setRep(e.target.checked)}),' Replace the child if its position is occupied')),
     h('div',{className:'row'},B('Insert',insert,'pri'),B('Search',search),B('Delete',del,'dng')),
     h('div',{className:'row'},B('Undo',undo,'',!hist.length),B('Clear tree',()=>root?commit(null,'Tree cleared.'):say('The tree is already empty.','err'))),
     cd&&h('div',{className:'step',style:{marginTop:12,borderColor:'#f87171'}},`Delete node ${find(root,cd)?.val} and its whole subtree (${size(find(root,cd))} node${size(find(root,cd))>1?'s':''})?`,
      h('div',{className:'row'},B('Confirm delete',confirmDel,'dng'),B('Cancel',()=>setCd(null)))),
     h('div',{className:'sub',style:{marginTop:12}},sn?`Selected: id ${sn.id}, value ${sn.val}. Left: ${sn.l?sn.l.val:'none'}. Right: ${sn.r?sn.r.val:'none'}.`:'Click a node to select it.'))),
   h('main',null,
    h('div',{className:'msg '+msg.k,role:'status'},msg.t),
    h('div',{className:'card'},
     h('div',{style:{display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:8,alignItems:'center'}},h('h2',{style:{margin:0}},`Tree (${size(root)} node${size(root)===1?'':'s'}${root?', height '+(layout(root).rows-1):''})`),
      h('div',{className:'row',style:{margin:0}},B('−',()=>setZoom(z=>Math.max(.4,+(z-.15).toFixed(2)))),B('Zoom '+Math.round(zoom*100)+'%',()=>setZoom(1)),B('+',()=>setZoom(z=>Math.min(2.5,+(z+.15).toFixed(2)))))),
     h('div',{className:'stage'},h(TreeSvg,{root,extra,onSel:setSel,pathSet,zoom,sel})),
     h('div',{className:'legend'},
      [['Root','#8b5cf6'],['Leaf','#22c55e'],['Internal','#3b82f6'],['Selected','#fff'],['Current step','#8b5cf6'],['Visited','#1d4ed8'],['Search path','#f59e0b'],['Found','#15803d']].map(([n,c])=>h('span',{key:n},h('i',{className:'dot',style:{borderColor:c}}),n)))),
    h('div',{className:'card'},h('h2',null,'Traversal animation'),
     h('div',{className:'seg'},Object.keys(NAMES).map(k=>B(NAMES[k],()=>{setTt(k);setTrav(null);setPlay(false)},tt===k?'on':''))),
     h('div',{className:'sub',style:{margin:'8px 0'}},{pre:'Root → Left → Right',in:'Left → Root → Right',post:'Left → Right → Root',lvl:'Level by level, left to right'}[tt]),
     h('div',{className:'row'},B('Start',()=>begin(tt),'pri'),B('Previous',prev,'',!trav||trav.idx===0),B('Next step',next,'',trav&&done),
      play?B('Pause',()=>setPlay(false)):B('Play',playT),B('Reset',resetT),
      h('label',{style:{margin:0},htmlFor:'sp'},'Speed '),h('input',{id:'sp',type:'range',min:1,max:10,value:speed,onChange:e=>setSpeed(+e.target.value)})),
     h('div',{className:'chips','aria-live':'polite'},cur?cur.seen.map((x,i)=>h('span',{key:i,className:'chip'},x)):h('span',{className:'sub'},'Visited values will appear here.')),
     cur&&h('div',{className:'step'},`Step ${trav.idx+1} of ${trav.steps.length}: ${cur.text}`),
     done&&h('div',{className:'result'},h('b',null,NAMES[trav.type]+': '),cur.seen.join(', ')))),
  ),
  h('div',{className:'card'},h('h2',null,'Learn the basics'),
   h('div',{className:'two',style:{marginBottom:14}},
    h('div',null,h('p',{style:{margin:0}},'A binary tree is a hierarchy where each node has at most two children, called left and right. The topmost node is the root. A node directly above another is its parent, the nodes below are its children, and a node with no children is a leaf. A subtree is any node together with all its descendants.')),
    h('div',null,h('pre',null,'struct node {\n    int data;\n    struct node *left;\n    struct node *right;\n};'),h('div',{className:'sub'},'Each node stores its data plus two pointers, one to the left child and one to the right child. A missing child is NULL.'))),
   h('div',{className:'types'},EXAMPLES.map(([t,tree,d])=>h('div',{key:t,className:'ex'},h('h3',null,t),h(TreeSvg,{root:tree,mini:true}),h('p',null,d))))),
  h('div',{className:'card'},h('h2',null,'Complexity analysis'),
   h('div',{style:{overflowX:'auto'}},h('table',null,h('thead',null,h('tr',null,h('th',null,'Operation'),h('th',null,'Time'))),
    h('tbody',null,[['Traversal (any binary tree)','O(n)'],['Search in a general binary tree','O(n)'],['Search in a balanced BST','O(log n)'],['Search in a skewed BST','O(n)'],['Insert / delete in a balanced BST','O(log n)'],['Insert / delete in a skewed BST','O(n)']].map(([a,b])=>h('tr',{key:a},h('td',null,a),h('td',null,h('code',null,b))))))),
   h('p',{className:'sub'},'n is the number of nodes. BST operations follow one root-to-leaf path, so their cost depends on the tree height: about log n when balanced and n when skewed.')),
  h('div',{className:'card'},h('h2',null,'Run it locally'),
   h('p',{style:{margin:'0 0 8px'}},'This app is one HTML file using React with plain JavaScript and CSS. There is no backend and no build step.'),
   h('pre',null,'# 1. Save this page as index.html (browser: Save page as)\n# 2. Open it directly, or serve the folder:\nnpx serve .\n# then visit the address it prints, e.g. http://localhost:3000')));
}
ReactDOM.createRoot(document.getElementById('root')).render(h(App));