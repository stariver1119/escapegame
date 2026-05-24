const state = {
  inventory: [],
  clues: [],
  selectedItem: null,
  foundRugKey: false,
  paintingMoved: false,
  drawerOpen: false,
  safeOpen: false,
  doorUnlocked: false,
  startedAt: Date.now(),
  ended: false,
};

const items = {
  brassKey: { name: "황동 열쇠", icon: "⚿" },
  uvLens: { name: "푸른 렌즈", icon: "◉" },
  exitCard: { name: "출입 카드", icon: "▣" },
};

const els = {
  inventory: document.querySelector("#inventory"),
  clues: document.querySelector("#clues"),
  log: document.querySelector("#log"),
  modal: document.querySelector("#modal"),
  modalBody: document.querySelector("#modalBody"),
  timer: document.querySelector("#timer"),
  resetBtn: document.querySelector("#resetBtn"),
  endingTemplate: document.querySelector("#endingTemplate"),
};

const initialLogs = [
  "낯선 전시실에 갇혔다. 문에는 카드 리더와 낡은 열쇠 구멍이 함께 있다.",
  "물건을 클릭해 조사하고, 인벤토리 아이템을 선택한 뒤 필요한 곳에 사용해 보자.",
];

function save() {
  localStorage.setItem("escape-room-state", JSON.stringify(state));
}

function load() {
  const raw = localStorage.getItem("escape-room-state");
  if (!raw) return;

  try {
    Object.assign(state, JSON.parse(raw));
  } catch {
    localStorage.removeItem("escape-room-state");
  }
}

function reset() {
  localStorage.removeItem("escape-room-state");
  window.location.reload();
}

function log(message) {
  const p = document.createElement("p");
  p.textContent = message;
  els.log.prepend(p);
}

function addClue(clue) {
  if (state.clues.includes(clue)) return;
  state.clues.push(clue);
  render();
  save();
}

function addItem(id) {
  if (state.inventory.includes(id)) return;
  state.inventory.push(id);
  state.selectedItem = id;
  log(`${items[id].name}을(를) 얻었다.`);
  render();
  save();
}

function hasItem(id) {
  return state.inventory.includes(id);
}

function removeItem(id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

function render() {
  els.inventory.innerHTML = "";
  state.inventory.forEach((id) => {
    const button = document.createElement("button");
    button.className = `item${state.selectedItem === id ? " selected" : ""}`;
    button.type = "button";
    button.innerHTML = `<span>${items[id].icon}</span><span>${items[id].name}</span>`;
    button.addEventListener("click", () => {
      state.selectedItem = state.selectedItem === id ? null : id;
      render();
      save();
    });
    els.inventory.append(button);
  });

  if (state.inventory.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "아직 가진 물건이 없다.";
    els.inventory.append(empty);
  }

  els.clues.innerHTML = "";
  state.clues.forEach((clue) => {
    const li = document.createElement("li");
    li.textContent = clue;
    els.clues.append(li);
  });

  if (state.clues.length === 0) {
    const li = document.createElement("li");
    li.textContent = "전시실을 조사해 단서를 모으자.";
    els.clues.append(li);
  }
}

function openModal(html, afterOpen) {
  els.modalBody.innerHTML = html;
  els.modal.showModal();
  afterOpen?.();
}

function inspectPainting() {
  if (!state.paintingMoved) {
    state.paintingMoved = true;
    addClue("그림 뒤 벽에 붉은 글씨로 7이 적혀 있다.");
    log("그림이 살짝 움직이며 뒤쪽의 숫자 7이 드러났다.");
  }

  if (state.selectedItem === "uvLens") {
    addClue("푸른 렌즈로 보니 그림 아래에 '시계는 첫 번째 숫자'라고 보인다.");
    log("렌즈를 대자 숨은 잉크가 나타났다.");
    openModal(`
      <h2>그림</h2>
      <p>푸른 렌즈 너머로 작은 문장이 떠오른다.</p>
      <p><strong>시계는 첫 번째 숫자.</strong></p>
    `);
    return;
  }

  openModal(`
    <h2>그림</h2>
    <p>추상화의 색이 묘하게 겹쳐 있다. 뒤쪽 벽에는 숫자 <strong>7</strong>이 보인다.</p>
    <p>표면에는 일반 조명으로는 읽기 어려운 흔적도 남아 있다.</p>
  `);
}

function inspectClock() {
  addClue("시계 바늘은 2시 20분을 가리킨다.");
  openModal(`
    <h2>멈춘 시계</h2>
    <p>시침은 2에, 분침은 4에 멈춰 있다.</p>
    <p>전시실의 다른 단서와 연결되는 숫자처럼 보인다.</p>
  `);
}

function inspectShelf() {
  addClue("책등 색 순서는 빨강, 파랑, 금색, 초록, 흰색이다.");
  openModal(`
    <h2>책장</h2>
    <p>책등 안쪽에 작은 표가 있다.</p>
    <p><strong>빨강 7 · 파랑 2 · 금색 4 · 초록 9 · 흰색 1</strong></p>
    <p>색의 순서를 그대로 읽으면 72491이다. 네 자리 장치에는 일부만 필요할 것 같다.</p>
  `);
}

function inspectDesk() {
  if (!state.drawerOpen && state.selectedItem === "brassKey") {
    state.drawerOpen = true;
    removeItem("brassKey");
    addItem("uvLens");
    log("황동 열쇠로 책상 서랍을 열었다.");
    save();
    openModal(`
      <h2>책상 서랍</h2>
      <p>서랍 안에서 푸른 렌즈를 찾았다. 특정 잉크를 드러내는 도구 같다.</p>
    `);
    return;
  }

  if (!state.drawerOpen) {
    openModal(`
      <h2>책상</h2>
      <p>서랍은 잠겨 있다. 작은 황동 열쇠가 맞을 듯하다.</p>
    `);
    return;
  }

  openModal(`
    <h2>책상</h2>
    <p>열린 서랍에는 더 이상 쓸 만한 물건이 없다.</p>
  `);
}

function inspectRug() {
  if (!state.foundRugKey) {
    state.foundRugKey = true;
    addItem("brassKey");
    log("러그 아래에서 차가운 금속이 손에 걸렸다.");
    save();
    return;
  }

  openModal(`
    <h2>러그</h2>
    <p>이미 뒤집어 보았다. 바닥에는 옅은 먼지 자국만 남아 있다.</p>
  `);
}

function inspectSafe() {
  if (state.safeOpen) {
    openModal(`
      <h2>열린 금고</h2>
      <p>금고 안은 비어 있다. 출입 카드는 이미 챙겼다.</p>
    `);
    return;
  }

  openModal(`
    <div class="puzzle">
      <h2>금고</h2>
      <p>네 자리 숫자 잠금 장치다. 단서의 순서를 맞춰 입력해야 한다.</p>
      <div class="code-row" aria-label="금고 비밀번호">
        <input maxlength="1" inputmode="numeric" aria-label="첫 번째 숫자" />
        <input maxlength="1" inputmode="numeric" aria-label="두 번째 숫자" />
        <input maxlength="1" inputmode="numeric" aria-label="세 번째 숫자" />
        <input maxlength="1" inputmode="numeric" aria-label="네 번째 숫자" />
      </div>
      <button id="safeSubmit" class="primary" type="button">열기</button>
    </div>
  `, () => {
    const inputs = [...els.modalBody.querySelectorAll("input")];
    inputs[0].focus();
    inputs.forEach((input, index) => {
      input.addEventListener("input", () => {
        input.value = input.value.replace(/\D/g, "").slice(0, 1);
        if (input.value && inputs[index + 1]) inputs[index + 1].focus();
      });
    });

    els.modalBody.querySelector("#safeSubmit").addEventListener("click", () => {
      const code = inputs.map((input) => input.value).join("");
      if (code === "2479") {
        state.safeOpen = true;
        addItem("exitCard");
        log("금고가 열렸다. 안쪽 카드에 출입 권한 표시가 켜져 있다.");
        els.modal.close();
        save();
      } else {
        log("금고는 움직이지 않았다. 숫자 순서가 다른 것 같다.");
      }
    });
  });
}

function inspectDoor() {
  if (state.ended) return;

  if (state.selectedItem === "exitCard" && !state.doorUnlocked) {
    state.doorUnlocked = true;
    removeItem("exitCard");
    state.ended = true;
    save();
    showEnding();
    return;
  }

  const message = hasItem("exitCard")
    ? "카드 리더가 깜빡인다. 인벤토리에서 출입 카드를 선택해 사용하면 될 것 같다."
    : "문은 굳게 잠겨 있다. 카드 리더에는 '전시 종료 코드 승인 필요'라고 표시된다.";

  openModal(`
    <h2>잠긴 문</h2>
    <p>${message}</p>
  `);
}

function showEnding() {
  els.modalBody.innerHTML = "";
  els.modalBody.append(els.endingTemplate.content.cloneNode(true));
  els.modal.showModal();
  document.querySelector("#playAgain").addEventListener("click", reset);
  log("문이 열렸다. 탈출 성공!");
}

function handleHotspot(target) {
  const handlers = {
    painting: inspectPainting,
    clock: inspectClock,
    shelf: inspectShelf,
    safe: inspectSafe,
    desk: inspectDesk,
    rug: inspectRug,
    door: inspectDoor,
  };
  handlers[target]?.();
  save();
}

function updateTimer() {
  if (state.ended) return;
  const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
  const minutes = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const seconds = String(elapsed % 60).padStart(2, "0");
  els.timer.textContent = `${minutes}:${seconds}`;
}

load();
render();
initialLogs.reverse().forEach(log);
document.querySelectorAll(".hotspot").forEach((button) => {
  button.addEventListener("click", () => handleHotspot(button.dataset.target));
});
els.resetBtn.addEventListener("click", reset);
setInterval(updateTimer, 1000);
updateTimer();

if (state.ended) showEnding();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // Offline support is a bonus on unsupported local previews.
    });
  });
}
