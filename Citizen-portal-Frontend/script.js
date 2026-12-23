/* PAGE NAVIGATION */

function showPage(page){

let sections = document.querySelectorAll("section");

sections.forEach(function(sec){
sec.classList.remove("active");
});

document.getElementById(page).classList.add("active");

if(page==="dashboard") loadStats();

}


/* RURAL / URBAN CATEGORY SYSTEM */

function loadAreaCategories(){

let area = document.getElementById("areaType").value;

let category = document.getElementById("category");

category.innerHTML="";

let options=[];

if(area==="Rural"){

options=[
"Water Supply",
"Village Road",
"Agriculture",
"Health Center",
"Food Distribution",
"Electricity",
"Sanitation"
];

}

else if(area==="Urban"){

options=[
"Traffic",
"Garbage Management",
"Public Transport",
"Hospital",
"Food Safety",
"Electricity",
"Building Infrastructure"
];

}

options.forEach(function(opt){

let option=document.createElement("option");

option.text=opt;

category.add(option);

});

}


/* VOICE ASSISTANT */

function startVoice(){

const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();

recognition.lang="en-IN";

recognition.onresult=function(event){

document.getElementById("complaintText").value =
event.results[0][0].transcript;

};

recognition.start();

}


/* AI COMPLAINT GENERATOR */

function generateAIComplaint(){

let category=document.getElementById("category").value;

let area=document.getElementById("areaType").value;

let text="I would like to report an issue regarding "+category+
" in my "+area+
" area. This problem is affecting residents and needs urgent attention from the concerned authorities. Kindly take necessary action to resolve this issue.";

document.getElementById("complaintText").value=text;

}


/* LOCATION DETECTION */

function getLocation(){

navigator.geolocation.getCurrentPosition(function(position){

document.getElementById("location").value =
position.coords.latitude + "," + position.coords.longitude;

});

}


/* BACKEND CALLS */

const $ = id => document.getElementById(id);

async function api(path, options){
  const res = await fetch(API_URL + path, options);
  const data = await res.json();
  if(!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

$("complaintForm").addEventListener("submit", async function(e){
  e.preventDefault();
  try{
    const data = await api("/api/complaints", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        name: $("name").value,
        anonymous: $("anonymous").checked,
        areaType: $("areaType").value,
        category: $("category").value,
        level: $("department").value,
        description: $("complaintText").value,
        location: $("location").value
      })
    });
    $("submitMessage").textContent = "Submitted. Your complaint ID: " + data.id;
    this.reset();
  }catch(err){
    $("submitMessage").textContent = "Could not submit: " + err.message;
  }
});

async function trackComplaint(){
  const steps = document.querySelectorAll(".step");
  steps.forEach(s => s.classList.remove("activeStep"));
  try{
    const data = await api("/api/complaints/" + encodeURIComponent($("trackId").value.trim()));
    steps.forEach(s => s.classList.toggle("activeStep", s.textContent.trim() === data.status));
    $("trackMessage").textContent = "Status: " + data.status;
  }catch(err){
    $("trackMessage").textContent = err.message;
  }
}

async function loadStats(){
  try{
    const data = await api("/api/stats");
    ["total","resolved","pending","common"].forEach(k => $(k).textContent = data[k]);
  }catch(err){ console.error(err); }
}

function showVotes(data){ $("voteCount").textContent = "Votes: " + data.votes; }

async function vote(){
  try{ showVotes(await api("/api/votes", {method: "POST"})); }
  catch(err){ console.error(err); }
}

api("/api/votes").then(showVotes).catch(console.error);
