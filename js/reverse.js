/* MathBridge 0.7.2 — HWP equation script to LaTeX */
(function(root){
'use strict';
const greek='alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi rho sigma tau upsilon phi varphi chi psi omega'.split(' ');
const map=Object.fromEntries(greek.map(x=>[x,x]));
for(const x of 'Gamma Delta Theta Lambda Xi Pi Sigma Phi Psi Omega'.split(' ')) map[x.toUpperCase()]=x;
Object.assign(map,Object.fromEntries('sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh log ln exp max min sup inf det dim ker gcd'.split(' ').map(x=>[x,x])),{SUM:'sum',PROD:'prod',INT:'int',DINT:'iint',TINT:'iiint',OINT:'oint',UNION:'cup',INTER:'cap',lim:'lim',Lim:'lim',INF:'infty',rarrow:'to',larrow:'leftarrow',in:'in',IN:'in',notin:'notin',times:'times',div:'div',approx:'approx',equiv:'equiv',propto:'propto', '∂':'partial','∞':'infty','∇':'nabla','·':'cdot','→':'to','←':'leftarrow','↔':'leftrightarrow','⇒':'Rightarrow','⇐':'Leftarrow','⇔':'Leftrightarrow','⊂':'subset','⊃':'supset','⊆':'subseteq','⊇':'supseteq','∅':'emptyset','∀':'forall','∃':'exists','∄':'nexists','∧':'land','∨':'lor','¬':'neg','ℏ':'hbar','ℓ':'ell','∠':'angle','⊥':'perp','∥':'parallel','∴':'therefore','∵':'because','<=':'leq','>=':'geq','!=':'neq','+-':'pm','-+':'mp'});
const omission={CDOTS:'cdots',LDOTS:'ldots',VDOTS:'vdots',DDOTS:'ddots','⋯':'cdots','…':'ldots','⋮':'vdots','⋱':'ddots'};
const deco={HAT:'hat',BAR:'overline',VEC:'vec',DYAD:'overleftrightarrow',TILDE:'tilde',DOT:'dot',DDOT:'ddot',CHECK:'check',ACUTE:'acute',GRAVE:'grave',UNDER:'underline',rm:'mathrm',bold:'boldsymbol',rmbold:'mathbf'};
const env={MATRIX:'matrix',PMATRIX:'pmatrix',BMATRIX:'bmatrix',DMATRIX:'vmatrix',CASES:'cases',PILE:'gathered'};
const delim={'{':'\\{','}':'\\}','‖':'\\|','⟨':'\\langle','⟩':'\\rangle','⌊':'\\lfloor','⌋':'\\rfloor','⌈':'\\lceil','⌉':'\\rceil'};
const cmd=x=>'\\'+x+' ';
const wrap=(e,s)=>'\\begin{'+e+'}'+s+'\\end{'+e+'}';
class Parser{
 constructor(s){this.t=String(s??'').match(/\s+|[A-Za-z]+|\d+|~+|<=|>=|!=|\+-|-\+|[^\s]/gu)||[];this.i=0;this.w=new Set();this.styleDepth=0;}
 peek(){while(/^\s+$/.test(this.t[this.i]||''))this.i++;return this.t[this.i];}
 take(){const x=this.peek();this.i++;return x;}
 arg(){if(this.peek()==='{'){this.take();return this.seq('}');}if(!this.peek())throw Error('수식 인수가 없습니다.');return this.atom();}
 atom(){const x=this.take();if(x===undefined)throw Error('수식 인수가 없습니다.');if(x==='{'){const content=this.seq('}');if(/^\\(?:mathrm|mathbf|boldsymbol)\{/.test(content)&&singleStyle(content))return content;return '{'+content+'}';}if(x==='}'||x==='RIGHT')throw Error('괄호 불일치');if(x==='LEFT'){const l=this.take();const s=this.seq('RIGHT');const r=this.take();if(!r)throw Error('오른쪽 괄호 누락');const matrixEnv=l==='{'&&r==='}'?'Bmatrix':l==='‖'&&r==='‖'?'Vmatrix':null;if(matrixEnv&&s.startsWith('\\begin{matrix}')&&s.endsWith('\\end{matrix}')&&s.indexOf('\\end{matrix}')===s.length-12)return wrap(matrixEnv,s.slice(14,-12));if(l==='('&&r===')'&&s.startsWith('\\begin{gathered}')&&s.endsWith('\\end{gathered}')){const p=s.slice(16,-14).split('\\\\');if(p.length===2)return '\\binom{'+p[0]+'}{'+p[1]+'}';}return '\\left'+(delim[l]||l)+' '+s+'\\right'+(delim[r]||r)+' ';}
 const u=x.toUpperCase();if(u==='DEG'||x==='°')return '^{\\circ}';if(u==='CIRC'||x==='∘')return cmd('circ');if(Object.prototype.hasOwnProperty.call(omission,u))return cmd(omission[u]);if(env[u])return wrap(env[u],this.arg());if(u==='SQRT')return '\\sqrt{'+this.arg()+'}';if(u==='ROOT'){const n=this.arg();if((this.take()||'').toLowerCase()!=='of')throw Error('root의 of 누락');return '\\sqrt['+n+']{'+this.arg()+'}';}if(u==='BINOM')return '\\binom{'+this.arg()+'}{'+this.arg()+'}';
 const d=deco[x]||deco[u];if(d){let a;if(['rm','bold','rmbold'].includes(x)){this.styleDepth++;try{a=this.seq(null,true);}finally{this.styleDepth--;} }else a=this.arg();if(d==='vec'&&a.trim().length>1)return '\\overrightarrow{'+a+'}';return '\\'+d+'{'+a+'}';}
 if('ℝℕℤℚℂ'.includes(x))return '\\mathbb{'+({'ℝ':'R','ℕ':'N','ℤ':'Z','ℚ':'Q','ℂ':'C'}[x])+'}';if(map[x])return cmd(map[x]);if(x[0]==='~')return x.length===4?'\\quad ':x.length===8?'\\qquad ':Array(Math.ceil(x.length/1)).fill('\\,').join('');if(x==='#')return '\\\\';if(x==='&')return '&';if(x==='|')return '|';if(x==='\\'){this.w.add('미지원 역슬래시 명령어');return '\\backslash ';}if(!this.styleDepth&&/^[A-Za-z]{4,}$/.test(x))this.w.add('일반 문자 또는 미지원 명령어 확인: '+x);return x;}
 seq(stop,style=false){let a=[];while(this.peek()!==undefined){const x=this.peek();if(style&&x==='}')break;if(x===stop){this.take();return a.join('');}if(x==='}'||x==='RIGHT')throw Error('괄호 불일치');if(x.toLowerCase()==='over'){this.take();const n=a.length && a[a.length-1].startsWith('{') ? a.pop() : a.splice(0).join('');if(!n)throw Error('분자 누락');const d=this.arg();a.push('\\frac{'+ungroup(n)+'}{'+d+'}');continue;}if(x==='^'||x==='_'){this.take();const arg=this.arg();a.push(x+'{'+(arg==='^{\\circ}'?'\\circ':arg)+'}');continue;}a.push(this.atom());}if(stop)throw Error('닫히지 않은 '+stop);return a.join('');}
}
function singleStyle(s){const start=s.indexOf('{');let depth=0;for(let i=start;i<s.length;i++){if(s[i]==='{'&&s[i-1]!=='\\')depth++;if(s[i]==='}'&&s[i-1]!=='\\'&&--depth===0)return i===s.length-1;}return false;}
function ungroup(s){return s.startsWith('{')&&s.endsWith('}')?s.slice(1,-1):s;}
function convertDetailed(s){const p=new Parser(s);let code=p.seq(); // only top-level row markers require an outer environment
 let depth=0, environments=0, rows=false, cols=false;for(let i=0;i<code.length;i++){if(code.startsWith('\\begin{',i))environments++;if(code.startsWith('\\end{',i))environments--;if(code[i]==='{')depth++;if(code[i]==='}')depth--;if(!depth&&!environments){if(code.startsWith('\\\\',i)){rows=true;i++;}else if(code[i]==='&')cols=true;}}
 if(rows||cols)code=wrap(cols?'aligned':'gathered',code);return {code,warnings:[...p.w]};}
const api={convertDetailed,hwpToLatex:s=>convertDetailed(s).code};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MathBridgeReverse=api;
})(typeof window!=='undefined'?window:globalThis);
