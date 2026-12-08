/* =========================================================
   The Table — presence + chat study room
   Uses Firebase Realtime Database so friends can join by URL
   and see who's here + chat, live.
   ========================================================= */

(() => {
  "use strict";

  /* =========================================================
     Firebase Realtime Database Config
     Configured via window.__FIREBASE_CONFIG__ or fallback.
     Ensure database.rules.json rules are deployed to Firebase Console
     under Realtime Database -> Rules.
     ========================================================= */
  const FIREBASE_CONFIG = window.__FIREBASE_CONFIG__ || {
    apiKey: "AIzaSyCad4_DJlVPT3SCwGy9i5Y27i6Iex6ZlBY",
    authDomain: "study-timer-46f22.firebaseapp.com",
    databaseURL: "https://study-timer-46f22-default-rtdb.firebaseio.com",
    projectId: "study-timer-46f22",
    storageBucket: "study-timer-46f22.firebasestorage.app",
    messagingSenderId: "893629431894",
    appId: "1:893629431894:web:8422580cece4e022507bf7",
  };
  /* ========================================================= */

  const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous 0/O/1/I
  const USER_ID_KEY = "studyTimer.userId";
  const NAME_KEY = "studyTimer.userName";
  const MAX_MESSAGES = 100;

  let db = null;
  let roomCode = null;
  let userId = null;
  let userName = null;
  let presenceRef = null;
  let messagesRef = null;

  /* ---------- DOM refs ---------- */

  const configWarning = document.getElementById("configWarning");
  const joinScreen = document.getElementById("joinScreen");
  const roomScreen = document.getElementById("roomScreen");

  const nameInput = document.getElementById("nameInput");
  const codeInput = document.getElementById("codeInput");
  const createBtn = document.getElementById("createBtn");
  const joinBtn = document.getElementById("joinBtn");

  const roomCodeLabel = document.getElementById("roomCodeLabel");
  const copyLinkBtn = document.getElementById("copyLinkBtn");
  const leaveBtn = document.getElementById("leaveBtn");
  const memberList = document.getElementById("memberList");
  const chatLog = document.getElementById("chatLog");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");

  /* ---------- Init ---------- */

  function init() {
    userId = localStorage.getItem(USER_ID_KEY) || generateId();
    localStorage.setItem(USER_ID_KEY, userId);
    nameInput.value = localStorage.getItem(NAME_KEY) || "";

    const configured = Boolean(FIREBASE_CONFIG.databaseURL && FIREBASE_CONFIG.apiKey);
    if (configWarning) configWarning.hidden = configured;
    if (createBtn) createBtn.disabled = !configured;
    if (joinBtn) joinBtn.disabled = !configured;

    if (configured && typeof firebase !== "undefined") {
      try {
        if (!firebase.apps.length) {
          firebase.initializeApp(FIREBASE_CONFIG);
        }
        db = firebase.database();
      } catch (err) {
        console.warn("Firebase init error:", err);
      }
    }

    const params = new URLSearchParams(window.location.search);
    const codeFromUrl = (params.get("room") || "").toUpperCase();
    if (codeFromUrl && codeInput) codeInput.value = codeFromUrl;

    bindEvents();

    // If we arrived with a room code and already have a saved name,
    // jump straight into the room instead of making them re-type it.
    if (configured && codeFromUrl && nameInput.value.trim()) {
      joinRoom(codeFromUrl);
    }
  }

  function bindEvents() {
    if (createBtn) {
      createBtn.addEventListener("click", () => {
        if (!requireName()) return;
        const code = generateRoomCode();
        joinRoom(code);
      });
    }

    if (joinBtn) {
      joinBtn.addEventListener("click", () => {
        if (!requireName()) return;
        const code = codeInput.value.trim().toUpperCase();
        if (!code) {
          codeInput.focus();
          return;
        }
        joinRoom(code);
      });
    }

    if (copyLinkBtn) {
      copyLinkBtn.addEventListener("click", () => {
        const url = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
        navigator.clipboard
          .writeText(url)
          .then(() => {
            const original = copyLinkBtn.textContent;
            copyLinkBtn.textContent = "Copied!";
            setTimeout(() => (copyLinkBtn.textContent = original), 1500);
          })
          .catch(() => {
            window.prompt("Copy this link:", url);
          });
      });
    }

    if (leaveBtn) {
      leaveBtn.addEventListener("click", leaveRoom);
    }

    if (chatForm) {
      chatForm.addEventListener("submit", (e) => {
        e.preventDefault();
        sendMessage();
      });
    }

    window.addEventListener("beforeunload", () => {
      if (presenceRef) presenceRef.remove();
    });
  }

  function requireName() {
    const name = nameInput.value.trim();
    if (!name) {
      nameInput.focus();
      return false;
    }
    localStorage.setItem(NAME_KEY, name);
    userName = name;
    return true;
  }

  /* ---------- Room lifecycle ---------- */

  function generateId() {
    return Array.from({ length: 12 }, () => Math.floor(Math.random() * 36).toString(36)).join("");
  }

  function generateRoomCode() {
    return Array.from({ length: 6 }, () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]).join("");
  }

  function joinRoom(code) {
    if (!db) return;
    roomCode = code;
    userName = nameInput.value.trim();

    // Reflect the code in the URL so the page is shareable/bookmarkable.
    const url = new URL(window.location.href);
    url.searchParams.set("room", roomCode);
    window.history.replaceState({}, "", url);

    presenceRef = db.ref(`rooms/${roomCode}/presence/${userId}`);
    messagesRef = db.ref(`rooms/${roomCode}/messages`);

    presenceRef.set({ name: userName, joinedAt: firebase.database.ServerValue.TIMESTAMP });
    presenceRef.onDisconnect().remove();

    db.ref(`rooms/${roomCode}/presence`).on("value", renderMembers);
    messagesRef.limitToLast(MAX_MESSAGES).on("child_added", (snap) => appendMessage(snap.val()));

    if (joinScreen) joinScreen.hidden = true;
    if (roomScreen) roomScreen.hidden = false;
    if (roomCodeLabel) roomCodeLabel.textContent = roomCode;
    if (chatInput) chatInput.focus();
  }

  function leaveRoom() {
    if (presenceRef) presenceRef.remove();
    if (db && roomCode) db.ref(`rooms/${roomCode}/presence`).off();
    if (messagesRef) messagesRef.off();

    presenceRef = null;
    messagesRef = null;
    roomCode = null;

    const url = new URL(window.location.href);
    url.searchParams.delete("room");
    window.history.replaceState({}, "", url);

    if (chatLog) chatLog.innerHTML = "";
    if (memberList) memberList.innerHTML = "";
    if (roomScreen) roomScreen.hidden = true;
    if (joinScreen) joinScreen.hidden = false;
  }

  /* ---------- Rendering ---------- */

  function renderMembers(snapshot) {
    if (!memberList) return;
    const members = snapshot.val() || {};
    memberList.innerHTML = "";
    Object.entries(members)
      .sort((a, b) => (a[1].joinedAt || 0) - (b[1].joinedAt || 0))
      .forEach(([uid, member]) => {
        const li = document.createElement("li");
        li.className = "member-item" + (uid === userId ? " is-you" : "");
        li.innerHTML = `<span class="member-dot"></span><span>${escapeHtml(member.name || "Someone")}</span>${
          uid === userId ? '<span class="member-you-tag">you</span>' : ""
        }`;
        memberList.appendChild(li);
      });

    if (Object.keys(members).length === 0) {
      memberList.innerHTML = '<li class="member-empty">Nobody here yet — share the invite link.</li>';
    }
  }

  function appendMessage(msg) {
    if (!msg || !chatLog) return;
    const div = document.createElement("div");
    const isMine = msg.userId === userId;
    div.className = "chat-message" + (isMine ? " is-mine" : "");

    const time = msg.ts ? new Date(msg.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

    div.innerHTML = `
      <span class="chat-message-meta">${escapeHtml(msg.name || "Someone")}${time ? " · " + time : ""}</span>
      <span class="chat-message-text">${escapeHtml(msg.text || "")}</span>
    `;
    chatLog.appendChild(div);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function sendMessage() {
    if (!chatInput) return;
    const text = chatInput.value.trim();
    if (!text || !messagesRef) return;
    messagesRef.push({
      userId,
      name: userName,
      text,
      ts: firebase.database.ServerValue.TIMESTAMP,
    });
    chatInput.value = "";
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  /* ---------- Go ---------- */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
