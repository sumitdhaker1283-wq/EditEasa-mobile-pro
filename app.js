
const uploadBtn = document.getElementById('uploadBtn');
const thumbBtn = document.getElementById('thumbBtn');
const fileInput = document.getElementById('fileInput');
const thumbCount = document.getElementById('thumbCount');
const video = document.getElementById('video');
const thumbs = document.getElementById('thumbs');
const segmentsList = document.getElementById('segmentsList');
const splitList = document.getElementById('splitList');
const srvStatus = document.getElementById('srvStatus');
const addSplitBtn = document.getElementById('addSplitBtn');
const splitTime = document.getElementById('splitTime');

let uploadedFilename = null;
let splitTimes = [];

// check health
fetch(BASE_URL + '/health').then(r=>r.json()).then(j=> {
  srvStatus.textContent = 'Server: Online';
}).catch(e=>{
  srvStatus.textContent = 'Server: Offline';
});

// upload action
uploadBtn.addEventListener('click', async ()=>{
  const f = fileInput.files[0];
  if(!f) return alert('Choose a video first');
  uploadBtn.textContent = 'Uploading...';
  const fd = new FormData(); fd.append('file', f);
  try{
    const res = await fetch(BASE_URL + '/upload', { method:'POST', body: fd });
    const j = await res.json();
    if(j.error) throw new Error(j.error);
    uploadedFilename = j.filename;
    video.src = BASE_URL + j.url;
    video.load();
    alert('Uploaded: ' + uploadedFilename);
  }catch(e){
    alert('Upload failed: ' + e.message);
  }finally{ uploadBtn.textContent = 'Upload'; }
});

// generate thumbnails
thumbBtn.addEventListener('click', async ()=>{
  if(!uploadedFilename) return alert('Upload first');
  thumbs.innerHTML = 'Generating...';
  try{
    const res = await fetch(BASE_URL + '/thumbnails', { method:'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ filename: uploadedFilename, count: parseInt(thumbCount.value||12) }) });
    const j = await res.json();
    if(j.error) throw new Error(j.error);
    thumbs.innerHTML = '';
    (j.thumbs || []).forEach(t=>{
      const img = document.createElement('img'); img.src = BASE_URL + t; img.className = 'thumb';
      thumbs.appendChild(img);
    });
  }catch(e){
    thumbs.innerHTML = '';
    alert('Thumbs failed: ' + e.message);
  }
});

// add split time manually
addSplitBtn.addEventListener('click', ()=>{
  const v = parseFloat(splitTime.value);
  if(isNaN(v)) return alert('Enter seconds (e.g. 12.5)');
  splitTimes.push(v);
  splitTimes.sort((a,b)=>a-b);
  renderSplitList();
});

// helper to render splits
function renderSplitList(){
  splitList.innerHTML = '';
  splitTimes.forEach(t=>{
    const li = document.createElement('li'); li.textContent = t.toFixed(2) + 's';
    splitList.appendChild(li);
  });
}

// example: split via API
async function splitOnServer(){
  if(!uploadedFilename) return alert('Upload first');
  const res = await fetch(BASE_URL + '/split', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ filename: uploadedFilename, times: splitTimes }) });
  const j = await res.json();
  if(j.error) return alert('Split failed: '+j.error);
  segmentsList.innerHTML = '';
  (j.segments || []).forEach(s=>{
    const li = document.createElement('li');
    const a = document.createElement('a'); a.href = BASE_URL + s; a.textContent = s.split('/').pop(); a.target='_blank';
    li.appendChild(a);
    segmentsList.appendChild(li);
  });
}

// keyboard space to play/pause
window.addEventListener('keydown',(e)=>{ if(e.code==='Space'){ if(video.paused) video.play(); else video.pause(); e.preventDefault(); }});
