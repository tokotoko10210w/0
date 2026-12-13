// ქართული Wordle — მარტივი, სტატიკური ვერსია GitHub Pages-ისთვის.
const WORDS = [
  "სახლი","სკოლა","წიგნი","ბურთი","წყალი","მთები","წვიმა","თოვლი","სუფრა",
  "ძაღლი","სარკე","ვაშლი","ატამი","თვალი","თევზი","ბებია","ბაბუა","თაფლი",
  "თეთრი","ლურჯი","სუფთა","მაღლა","ახლოს","დილით","ციდან","ტყავი","კაკაო",
  "სიტყვა","მზიანი","ტყეში","ტბაზე","სწორი","ცხენი","კუთხე","ბილიკ"
].filter(w => [...w].length === 5);

const ALPHABET = ["ქწერტყუიოპ","ასდფგჰჯკლ","ზხცვბნმ"];
const EXTRA = ["შ","ჩ"];
const board = document.getElementById("board");
const keyboard = document.getElementById("keyboard");
const message = document.getElementById("message");
const rows = [];
let answer = "", current = "", turn = 0, finished = false;
let keyStates = {};

function chooseWord() {
  // ყოველდღიური სიტყვა: თარიღიდან გამომდინარე, ყველას ერთნაირი სიტყვა შეხვდება.
  const day = Math.floor(Date.now() / 86400000);
  return WORDS[((day % WORDS.length) + WORDS.length) % WORDS.length];
}
function buildBoard() {
  board.innerHTML = ""; rows.length = 0;
  for (let r=0;r<6;r++) {
    const row=document.createElement("div"); row.className="board-row";
    const tiles=[];
    for(let c=0;c<5;c++){ const tile=document.createElement("div"); tile.className="tile"; row.append(tile); tiles.push(tile); }
    board.append(row); rows.push(tiles);
  }
}
function buildKeyboard() {
  keyboard.innerHTML="";
  const layouts=[...ALPHABET, ["შ","ჩ","⌫","შეყვანა"]];
  layouts.forEach((letters,ri)=>{
    const row=document.createElement("div"); row.className="key-row";
    letters.split ? [...letters] : letters;
    const chars=Array.isArray(letters)?letters:[...letters];
    chars.forEach(ch=>{
      const btn=document.createElement("button"); btn.className="key";
      if(ch==="⌫"||ch==="შეყვანა") btn.classList.add("wide");
      btn.textContent=ch; btn.dataset.letter=ch;
      btn.addEventListener("click",()=>press(ch)); row.append(btn);
    });
    keyboard.append(row);
  });
}
function renderCurrent() {
  rows[turn].forEach((tile,i)=>{ tile.textContent=[...current][i]||""; tile.classList.toggle("filled",!![...current][i]); });
}
function press(ch) {
  if(finished) return;
  if(ch==="⌫"||ch==="Backspace"){ current=[...current].slice(0,-1).join(""); renderCurrent(); return; }
  if(ch==="შეყვანა"||ch==="Enter"){ submitGuess(); return; }
  if([...ch].length===1 && current.length<5){ current+=ch; renderCurrent(); }
}
function submitGuess() {
  if([...current].length!==5){ say("სიტყვა უნდა შეიცავდეს 5 ასოს."); return; }
  const guess=[...current], target=[...answer], result=Array(5).fill("gray");
  // ჯერ ზუსტად დამთხვევები, შემდეგ დარჩენილი ასოების დამთხვევა.
  for(let i=0;i<5;i++) if(guess[i]===target[i]){ result[i]="green"; target[i]=null; }
  for(let i=0;i<5;i++) if(result[i]!=="green"){ const j=target.indexOf(guess[i]); if(j!==-1){ result[i]="yellow"; target[j]=null; } }
  rows[turn].forEach((tile,i)=>{ tile.classList.add("reveal",result[i]); tile.textContent=guess[i]; });
  guess.forEach((letter,i)=>{
    const old=keyStates[letter], next=result[i];
    if(old!=="green" && !(old==="yellow"&&next==="gray")) keyStates[letter]=next;
  });
  updateKeyboard();
  if(current===answer){ finished=true; say("გილოცავ! სიტყვა გამოიცანი 🎉"); }
  else if(turn===5){ finished=true; say("ცდები დასრულდა. სიტყვა იყო: "+answer); }
  else { turn++; current=""; say(""); }
}
function updateKeyboard(){
  document.querySelectorAll(".key").forEach(k=>{
    const state=keyStates[k.dataset.letter]; if(state) k.classList.add(state);
  });
}
function say(text){ message.textContent=text; }
function reset(){ answer=chooseWord(); current=""; turn=0; finished=false; keyStates={}; say(""); buildBoard(); buildKeyboard(); }
document.addEventListener("keydown",e=>{
  if(e.key==="Enter") press("Enter");
  else if(e.key==="Backspace") press("Backspace");
  else if(e.key.length===1 && /[ა-ჰ]/u.test(e.key)) press(e.key);
});
document.getElementById("newBtn").addEventListener("click",reset);
document.getElementById("helpBtn").addEventListener("click",()=>document.getElementById("helpDialog").showModal());
document.getElementById("closeHelp").addEventListener("click",()=>document.getElementById("helpDialog").close());
reset();
