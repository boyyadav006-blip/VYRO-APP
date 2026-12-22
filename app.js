const samplePosts=[
{id:1,user:"Riya Sharma",handle:"riya.creates",initial:"R",tone:"pink",time:"12 min ago",text:"Little moments, big memories. ✨ What made you smile today?",likes:24,liked:false,art:"GOOD VIBES"},
{id:2,user:"Aman Verma",handle:"aman.v",initial:"A",tone:"orange",time:"1 hour ago",text:"Starting something new today. Excited to share the journey with everyone here! 🚀",likes:18,liked:false,art:"CREATE MORE"},
{id:3,user:"Neha Singh",handle:"neha.s",initial:"N",tone:"purple",time:"3 hours ago",text:"A reminder to take a breath, slow down and enjoy the little things. 💙",likes:42,liked:false,art:"STAY YOU"}
];
localStorage.removeItem("vyro_posts");
let posts=JSON.parse(localStorage.getItem("vyro_posts")||"[]");
let following=JSON.parse(localStorage.getItem("vyro_following")||"[]");
let chats={};
async function loadPostsFromFirebase() {
  try {
    const snapshot = await window.vyroGetDocs(
      window.vyroCollection(window.vyroDB, "posts")
    );

    posts = snapshot.docs.map(doc => {
      const data = doc.data();

      return {
        ...data,
        id: doc.id,
        time: "Recently"
      };
    });

    renderPosts();

  } catch (error) {
    console.error("Post loading error:", error);
  }
}
const people=[{name:"Riya Sharma",handle:"riya.creates",initial:"R",tone:"pink"},{name:"Aman Verma",handle:"aman.v",initial:"A",tone:"orange"},{name:"Neha Singh",handle:"neha.s",initial:"N",tone:"purple"},{name:"Kabir Khan",handle:"kabir.k",initial:"K",tone:"teal"}];
const $=s=>document.querySelector(s);
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2100)}
function save(){localStorage.setItem("vyro_posts",JSON.stringify(posts));localStorage.setItem("vyro_following",JSON.stringify(following))}
function avatar(initial,tone){return `<div class="avatar ${tone}">${initial}</div>`}

function formatUploadTime(createdAt) {
  if (!createdAt) return "समय उपलब्ध नहीं";

  let date;

  if (createdAt.toDate) {
    date = createdAt.toDate();
  } else if (createdAt.seconds) {
    date = new Date(createdAt.seconds * 1000);
  } else {
    date = new Date(createdAt);
  }

  if (isNaN(date.getTime())) return "समय उपलब्ध नहीं";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata"
  });
}

function renderPostMedia(mediaItems) {
  if (!Array.isArray(mediaItems)) return "";

  return mediaItems.map(media => {
    const url = escapeHtml(media.url || "");

    if (!url) return "";

    if (media.type === "video") {
      return `<video src="${url}" controls playsinline
        style="width:100%;border-radius:12px;margin-top:10px;"></video>`;
    }

    return `<img src="${url}" alt="Post photo" loading="lazy"
      style="width:100%;border-radius:12px;margin-top:10px;">`;
  }).join("");
}

function renderPosts() {
  const currentUid = window.vyroAuth?.currentUser?.uid;

  const myPosts = posts.filter(p =>
    currentUid ? p.userId === currentUid :
    p.handle === "your_vyro_id"
  );

  const makePost = p => `
    <article class="post">

      <div class="post-head">
        ${avatar(p.initial, p.tone)}
        <div class="meta">
          <b>${escapeHtml(p.user || "")}</b>
          <small>@${escapeHtml(p.handle || "")}</small>
          <small>अपलोड समय: ${formatUploadTime(p.createdAt)}</small>
        </div>
        <button class="text-btn">•••</button>
      </div>

      ${p.text ? `<p class="post-copy">${escapeHtml(p.text)}</p>` : ""}

      ${renderPostMedia(p.mediaItems)}

      ${p.art ? `<div class="post-art">${escapeHtml(p.art)}</div>` : ""}

      ${p.caption ? `<p class="post-copy">${escapeHtml(p.caption)}</p>` : ""}

      ${p.hashtags ? `<p class="post-copy" style="color:#1769f5">
        ${escapeHtml(p.hashtags)}
      </p>` : ""}

      <div class="post-actions">
        <button class="${p.liked ? "liked" : ""}" data-like="${p.id}">
          ${p.liked ? "♥" : "♡"} ${p.likes || 0} Likes
        </button>
        <button data-comment="${p.id}">▢ Comment</button>
        <button data-share="${p.id}">↗ Share</button>
      </div>

    </article>
  `;

  $("#posts").innerHTML = posts.map(makePost).join("");

  $("#myPosts").innerHTML =
    myPosts.map(makePost).join("") ||
    '<p class="hint">आपकी पोस्ट यहाँ दिखाई देंगी।</p>';

  $("#myPostCount").textContent = myPosts.length;
}


    
async function renderPeople(filter = "") {
  const list = $("#peopleList");

  list.innerHTML = '<p class="hint">Loading users...</p>';

  try {
    const db = window.vyroDB;
    const getDocs = window.vyroGetDocs;
    const collection = window.vyroCollection;

    if (!db || !getDocs || !collection) {
      list.innerHTML = '<p class="hint">Firebase is loading. Try again.</p>';
      return;
    }

    const snapshot = await getDocs(
      collection(db, "publicProfiles")
    );

    const users = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    const currentUser = window.vyroAuth?.currentUser;

    const filtered = users.filter(user => {
      if (currentUser && user.id === currentUser.uid) return false;

      const searchText =
        (user.name || "") + " " + (user.username || "");

      return searchText.toLowerCase().includes(filter.toLowerCase());
    });

    list.innerHTML = filtered.map(user => {
      const name = user.name || "VYRO User";
      const handle = user.username || "vyro_user";
      const initial = name.charAt(0).toUpperCase();
      const isFollowing = following.includes(user.id);

      return `
        <div class="person">
          ${user.photoURL
            ? `<img class="avatar" src="${escapeHtml(user.photoURL)}" alt="">`
            : avatar(initial, "purple")}
          <div class="person-info">
            <b>${escapeHtml(name)}</b>
            <small>@${escapeHtml(handle)}</small>
          </div>
          <button
            class="${isFollowing ? "following-btn" : "follow-btn"}"
            data-follow="${user.id}">
            ${isFollowing ? "Following" : "Follow"}
          </button>
        </div>
      `;
    }).join("") || '<p class="hint">No other users found.</p>';

  } catch (error) {
    list.innerHTML = '<p class="hint">Could not load users.</p>';
    console.error(error);
  }
}

function showPage(id){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("selected",n.dataset.page===id));if(id==="discoverPage") renderPeople($("#peopleSearch").value);
if(id==="profilePage") {
  document.getElementById("profilePage").style.opacity = "1";
}
}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
$("#discoverBtn").onclick=()=>showPage("discoverPage");
$("#postText").addEventListener("input",e=>$("#charCount").textContent=e.target.value.length+"/280");


const postPhotoInput = $("#postPhoto");
const postVideoInput = $("#postVideo");
const mediaPreview = $("#mediaPreview");

if (postPhotoInput && postVideoInput && mediaPreview) {

  postPhotoInput.addEventListener("change", () => {
    mediaPreview.innerHTML = "";

    Array.from(postPhotoInput.files).forEach(file => {
      const img = document.createElement("img");

      img.src = URL.createObjectURL(file);
      img.style.width = "120px";
      img.style.height = "120px";
      img.style.objectFit = "cover";
      img.style.borderRadius = "12px";
      img.style.margin = "5px";

      mediaPreview.appendChild(img);
    });

    postVideoInput.value = "";
  });

  postVideoInput.addEventListener("change", () => {
    mediaPreview.innerHTML = "";

    const file = postVideoInput.files[0];

    if (file) {
      postPhotoInput.value = "";

      const video = document.createElement("video");
      video.src = URL.createObjectURL(file);
      video.controls = true;
      video.playsInline = true;
      video.style.width = "100%";
      video.style.maxHeight = "350px";
      video.style.borderRadius = "12px";

      mediaPreview.appendChild(video);
    }
  });
}


postVideoInput.addEventListener("change", () => {
  mediaPreview.innerHTML = "";

  const file = postVideoInput.files[0];

  if (file) {
    postPhotoInput.value = "";

    const video = document.createElement("video");
    video.src = URL.createObjectURL(file);
    video.controls = true;
    video.playsInline = true;
    video.style.width = "100%";
    video.style.borderRadius = "12px";

    mediaPreview.appendChild(video);
  }
});


$("#publishBtn").onclick = async () => {
  alert("Publish button clicked!");
  const text = $("#postText").value.trim();
  const caption = $("#postCaption").value.trim();
  const hashtags = $("#postHashtags").value.trim();

  const photoFiles = Array.from($("#postPhoto").files || []);
  const videoFile = $("#postVideo").files?.[0];

  if (!text && !caption && !photoFiles.length && !videoFile) {
    return toast("Please add text or media.");
  }

  const user = window.vyroAuth?.currentUser;
  const profile = window.vyroCurrentProfile;
  const supabase = window.vyroSupabase;

  if (!user || !profile) return toast("Please login first.");
  if (!supabase) return toast("Supabase not connected.");

  try {
    const mediaItems = [];
    const files = videoFile ? [videoFile] : photoFiles;

    for (const file of files) {
      const filePath = user.uid + "/" + Date.now() + "_" +
        file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

      const { error } = await supabase.storage
        .from("vyro-media")
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false
        });

      if (error) throw error;

      const { data } = supabase.storage
        .from("vyro-media")
        .getPublicUrl(filePath);

      mediaItems.push({
        url: data.publicUrl,
        type: file.type.startsWith("video/") ? "video" : "image"
      });
    }

    await window.vyroAddDoc(
      window.vyroCollection(window.vyroDB, "posts"),
      {
        userId: user.uid,
        user: profile.name,
        handle: profile.username,
        photoURL: profile.photoURL || "",
        initial: profile.name.charAt(0).toUpperCase(),
        tone: "purple",
        time: "Just now",
        text,
        caption,
        hashtags,
        mediaItems,
        likes: 0,
        liked: false,
        art: "",
        createdAt: window.vyroServerTimestamp()
      }
    );

    $("#postText").value = "";
    $("#postCaption").value = "";
    $("#postHashtags").value = "";
    $("#postPhoto").value = "";
    $("#postVideo").value = "";
    $("#mediaPreview").innerHTML = "";
    $("#charCount").textContent = "0/280";

    await loadPostsFromFirebase();
    showPage("feedPage");
    toast("Post published successfully!");

  } catch (error) {
    console.error("Publish error:", error);
    toast("Post failed: " + error.message);
  }
};

document.addEventListener("click",e=>{const like=e.target.closest("[data-like]");if(like){const p=posts.find(x=>x.id==like.dataset.like);p.liked=!p.liked;p.likes+=p.liked?1:-1;save();renderPosts()}const follow=e.target.closest("[data-follow]");if(follow){const h=follow.dataset.follow;following=following.includes(h)?following.filter(x=>x!==h):[...following,h];save();renderPeople($("#peopleSearch").value);toast(following.includes(h)?"You are now following this creator.":"You unfollowed this creator.")}const comment=e.target.closest("[data-comment]");if(comment)toast("Comments are coming in the next build.");const share=e.target.closest("[data-share]");if(share)toast("Sharing will be added in the next build.")});
$("#peopleSearch").addEventListener("input",e=>renderPeople(e.target.value));
document.querySelectorAll(".chat-row").forEach(row=>row.onclick=()=>{const name=row.dataset.chat;$("#chatTitle").textContent=name;$("#chatRoom").classList.remove("hidden");$("#chatList").classList.add("hidden");renderChat(name)});
function renderChat(name){const list=chats[name]||[{text:"Welcome to VYRO!",sent:false}];$("#messages").innerHTML=list.map(m=>`<div class="bubble ${m.sent?"sent":"received"}">${escapeHtml(m.text)}</div>`).join("")}
$("#backChats").onclick=()=>{$("#chatRoom").classList.add("hidden");$("#chatList").classList.remove("hidden")};
$("#messageForm").onsubmit=e=>{e.preventDefault();const input=$("#messageInput"),text=input.value.trim(),name=$("#chatTitle").textContent;if(!text)return;(chats[name] ||= []).push({text,sent:true});input.value="";renderChat(name);toast("Demo message saved on this device.")};
$("#searchBtn").onclick=()=>showPage("discoverPage");
$("#activityBtn").onclick=()=>toast("You're all caught up!");
$("#editProfile").onclick=()=>{
  showPage("profilePage");
  document.getElementById("editProfileForm").style.display="block";
};
$("#stories").addEventListener("click",()=>toast("Stories creation is coming in the next build."));
loadPostsFromFirebase();
renderPeople();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
