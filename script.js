const exprEl = document.getElementById('expr');
const resultEl = document.getElementById('result');
const keys = document.querySelectorAll('button.key');

let expression = '';
let lastResult = null; // only set after pressing equals

function safeEval(input){
  if(!/^[0-9+\-*/().%\s]+$/.test(input)) throw "Invalid";
  const transformed = input.replace(/(\d+(?:\.\d+)?)%/g, function(m, p){ return '(' + p + '/100)'; });
  return Function('return ' + transformed)();
}

function updateScreen(){
  exprEl.textContent = expression || '0';
  // show result only after equals was pressed
  resultEl.textContent = (lastResult === null) ? '' : String(lastResult);
}

function appendValue(v){
  const lastNumber = expression.match(/(\d+\.?\d*)$/);
  if(v === '.' && lastNumber && lastNumber[0].includes('.')) return;
  expression += v;
  updateScreen();
}

function doAllClear(){ expression=''; lastResult = null; updateScreen(); }
function doClearLast(){ // new: remove last character
  if(!expression) return;
  expression = expression.slice(0, -1);
  updateScreen();
}
function doPercent(){ if(expression && !/[+\-*/]$/.test(expression)){ expression += '%'; updateScreen(); }}
function doEquals(){
  try{
    const val = safeEval(expression || '0');
    lastResult = Number.isFinite(val) ? val : String(val);
    expression = String(lastResult);
    updateScreen();
  }catch{
    lastResult = 'Error';
    updateScreen();
  }
}

keys.forEach(k=>{
  k.addEventListener('click', ()=>{
    const v = k.dataset.value;
    const action = k.dataset.action;

    if(action === 'all-clear') doAllClear();
    else if(action === 'clear') doClearLast();            // handle C (clear last char)
    else if(action === 'percent') doPercent();
    else if(action === 'equals') doEquals();
    else if(action === 'plus-minus'){
      try{
        const cur = expression ? safeEval(expression) : 0;
        lastResult = -cur;
        expression = String(lastResult);
        updateScreen();
      }catch{}
    }
    else if(v){
      // typing should clear lastResult so result hides until next =
      if(lastResult !== null){ lastResult = null; }
      if(/[+\-*/]$/.test(expression) && /[+\-*/]/.test(v)){
        expression = expression.slice(0,-1) + v;
      }else appendValue(v);
    }
  })
});

// keyboard support
window.addEventListener('keydown', (e)=>{
  const key = e.key;
  if(/[0-9\.]/.test(key)) { if(lastResult !== null) lastResult = null; appendValue(key); }
  else if(key === 'Enter'){ e.preventDefault(); doEquals(); }
  else if(key === 'Backspace'){ doClearLast(); }
  else if(key === 'Escape') doAllClear();
  else if(key === '%') doPercent();
  else if(['+','-','*','/','(',')'].includes(key)) { if(lastResult !== null) lastResult = null; appendValue(key); }
});

updateScreen();
