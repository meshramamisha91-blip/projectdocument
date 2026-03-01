const API_URL="https://script.google.com/macros/s/AKfycby6ZcIkglx240-Pd-lkWoSbk-ghyhvt6tTxcYiHKHLbHNz-0x3z68pmEFG4oGqwhLIe/exec"; // Replace with your Apps Script web app URL

// --- Admin Login ---
document.getElementById("login-btn").addEventListener("click",()=>{
  const email=document.getElementById("admin-email").value;
  const pass=document.getElementById("admin-pass").value;
  fetch(API_URL,{
    method:"POST",
    body:JSON.stringify({action:"adminLogin",email:email,password:pass})
  })
  .then(res=>res.text())
  .then(data=>{
    if(data==="success"){
      document.getElementById("login-section").style.display="none";
      document.getElementById("dashboard-section").style.display="block";
      document.getElementById("candidate-section").style.display="block";
      loadCandidates();
    }else alert("Invalid Login");
  });
});

// --- Candidate Apply ---
document.getElementById("apply-btn").addEventListener("click",()=>{
  const file=document.getElementById("cresume").files[0];
  const reader=new FileReader();
  reader.onload=function(){
    const base64=reader.result.split(",")[1];
    fetch(API_URL,{
      method:"POST",
      body:JSON.stringify({
        action:"registerCandidate",
        name:document.getElementById("cname").value,
        email:document.getElementById("cemail").value,
        phone:document.getElementById("cphone").value,
        skills:document.getElementById("cskills").value,
        experience:document.getElementById("cexp").value,
        requiredSkills:document.getElementById("crequired").value,
        fileName:file.name,
        fileData:base64
      })
    })
    .then(res=>res.text())
    .then(()=>{alert("Applied Successfully"); loadCandidates();});
  };
  reader.readAsDataURL(file);
});

// --- Load Candidates ---
function loadCandidates(){
  fetch(API_URL,{method:"POST",body:JSON.stringify({action:"getCandidates"})})
  .then(res=>res.json())
  .then(data=>{
    const tbody=document.querySelector("#candidate-table tbody");
    tbody.innerHTML="";
    let total=0,shortlisted=0,rejected=0;

    data.forEach((row,index)=>{
      if(index===0) return;
      total++;
      if(row[8]==="Shortlisted") shortlisted++;
      if(row[8]==="Rejected") rejected++;

      const badgeClass=row[8].toLowerCase();
      tbody.innerHTML+=`
      <tr>
      <td>${row[0]}</td>
      <td>${row[1]}</td>
      <td>${row[7]}%</td>
      <td><span class="status-badge ${badgeClass}">${row[8]}</span></td>
      <td>
        <button onclick="updateStatus('${row[0]}','Shortlisted')">Shortlist</button>
        <button onclick="updateStatus('${row[0]}','Rejected')">Reject</button>
      </td>
      </tr>`;
    });

    document.getElementById("total").innerText=total;
    document.getElementById("shortlisted").innerText=shortlisted;
    document.getElementById("rejected").innerText=rejected;
  });
}

// --- Update Status ---
function updateStatus(id,status){
  fetch(API_URL,{
    method:"POST",
    body:JSON.stringify({action:"updateStatus",candidateId:id,status:status})
  }).then(()=>loadCandidates());
}

// --- Track Status ---
function checkStatus(){
  const cid=document.getElementById("track-id").value;
  fetch(API_URL,{method:"POST",body:JSON.stringify({action:"getCandidates"})})
  .then(res=>res.json())
  .then(data=>{
    let result="Not Found";
    data.forEach(row=>{if(row[0]===cid) result=`Status: ${row[8]} | Score: ${row[7]}%`;});
    document.getElementById("track-result").innerText=result;
  });
}