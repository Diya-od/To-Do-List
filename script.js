const input = document.getElementById("todo-input");
const btn = document.getElementById("add-btn");
const list = document.getElementById("todo-list");
const sortBtn = document.getElementById("sort-btn");
const clearBtn = document.getElementById("clear-btn");

let memory = JSON.parse(localStorage.getItem("memory")) || {};

// ---- BASE RULE ENGINE ----
function basePredict(text){

text = text.toLowerCase();
let score = 0;

const high = ["exam","deadline","submit","urgent","fees","interview","tomorrow","today"];
const medium = ["study","coding","project","read","practice","meeting","assignment"];
const low = ["movie","game","chill","sleep","instagram"];

high.forEach(w=>{ if(text.includes(w)) score+=3; });
medium.forEach(w=>{ if(text.includes(w)) score+=2; });
low.forEach(w=>{ if(text.includes(w)) score-=2; });

if(score>=4) return "high";
if(score>=2) return "medium";
return "low";
}

// ---- SMART PREDICT ----
function predict(text){

for(let phrase in memory){
if(text.toLowerCase().includes(phrase))
return memory[phrase];
}

return basePredict(text);
}

// ---- CREATE TASK ----
function create(text,priority,done=false){

let li=document.createElement("li");
li.className=priority;
if(done) li.classList.add("done");

li.innerHTML=`
<span>${text}</span>

<div class="actions">

<select class="changer">
<option>high</option>
<option>medium</option>
<option>low</option>
</select>

<button class="edit-btn">Edit</button>
<button class="delete-btn">Delete</button>

</div>
`;

li.querySelector("select").value=priority;

li.querySelector("span").onclick=()=>{
li.classList.toggle("done");
save();
};

list.appendChild(li);
}

// ---- ADD ----
btn.onclick=()=>{

let t=input.value.trim();
if(!t || t.length<3) return alert("Enter valid task");

create(t,predict(t));
input.value="";
save();
};

// ---- CHANGE PRIORITY + LEARN ----
list.onchange=(e)=>{

if(e.target.classList.contains("changer")){

let li=e.target.closest("li");
let newP=e.target.value;

li.className=newP;

let text=li.children[0].innerText.toLowerCase();

memory[text]=newP;

localStorage.setItem("memory",JSON.stringify(memory));

save();
}
};

// ---- DELETE & EDIT ----
list.onclick=(e)=>{

let li=e.target.closest("li");

if(e.target.classList.contains("delete-btn")){
li.remove();
save();
}

if(e.target.classList.contains("edit-btn")){
let newText=prompt("Edit task",li.children[0].innerText);
if(newText){
li.children[0].innerText=newText;
save();
}
}
};

// ---- SORT ----
sortBtn.onclick=()=>{

let items=[...document.querySelectorAll("li")];

const weight={high:3,medium:2,low:1};

items.sort((a,b)=>
weight[b.classList[0]]-weight[a.classList[0]]
);

items.forEach(i=>list.appendChild(i));
};

// ---- CLEAR COMPLETED ----
clearBtn.onclick=()=>{
document.querySelectorAll(".done").forEach(i=>i.remove());
save();
};

// ---- SAVE / LOAD ----
function save(){

let arr=[];

document.querySelectorAll("li").forEach(li=>{

arr.push({
text:li.children[0].innerText,
priority:li.classList[0],
done:li.classList.contains("done")
});

});

localStorage.setItem("tasks",JSON.stringify(arr));
}

function load(){

let d=JSON.parse(localStorage.getItem("tasks"));
if(!d) return;

d.forEach(t=>create(t.text,t.priority,t.done));
}

load();
