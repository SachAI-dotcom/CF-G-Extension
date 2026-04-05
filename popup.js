const fields = [];

// ─── Dynamic inputs based on type ──────────────────────
document.getElementById("type").addEventListener("change", () => {
  renderExtraInputs();
});

function renderExtraInputs() {
  const type = document.getElementById("type").value;
  const container = document.getElementById("extraInputs");
  container.innerHTML = "";

  if (type === "num" || type === "pair") {
    container.innerHTML = `
      <input type="number" id="min" placeholder="Min value" />
      <input type="number" id="max" placeholder="Max value" />
    `;
  }

  else if (type === "array") {
    container.innerHTML = `
      <input type="number" id="minLen" placeholder="Min length" />
      <input type="number" id="maxLen" placeholder="Max length" />
      <input type="number" id="minVal" placeholder="Min value" />
      <input type="number" id="maxVal" placeholder="Max value" />
    `;
  }

  else if (type === "string") {
    container.innerHTML = `
      <input type="number" id="minLen" placeholder="Min length" />
      <input type="number" id="maxLen" placeholder="Max length" />
      <select id="charset">
        <option value="lowercase">Lowercase</option>
        <option value="uppercase">Uppercase</option>
        <option value="alphanumeric">Alphanumeric</option>
        <option value="binary">Binary</option>
      </select>
    `;
  }

  else if (type === "matrix") {
    container.innerHTML = `
      <input type="number" id="rows" placeholder="Rows" />
      <input type="number" id="cols" placeholder="Cols" />
      <input type="number" id="minVal" placeholder="Min value" />
      <input type="number" id="maxVal" placeholder="Max value" />
    `;
  }

  else if (type === "graph") {
    container.innerHTML = `
      <input type="number" id="minNodes" placeholder="Min nodes" />
      <input type="number" id="maxNodes" placeholder="Max nodes" />
      <select id="weighted">
        <option value="false">Unweighted</option>
        <option value="true">Weighted</option>
      </select>
      <select id="directed">
        <option value="false">Undirected</option>
        <option value="true">Directed</option>
      </select>
    `;
  }
}

// render on load
renderExtraInputs();

// ─── Get value of an input safely ──────────────────────
function val(id) {
  const el = document.getElementById(id);
  return el ? el.value : null;
}

// ─── Add Field ─────────────────────────────────────────
document.getElementById("addField").addEventListener("click", () => {
  const type = document.getElementById("type").value;

  let field = { type };

  if (type === "num" || type === "pair") {
    field.min = parseInt(val("min"));
    field.max = parseInt(val("max"));
  }
  else if (type === "array") {
    field.minLen = parseInt(val("minLen"));
    field.maxLen = parseInt(val("maxLen"));
    field.minVal = parseInt(val("minVal"));
    field.maxVal = parseInt(val("maxVal"));
  }
  else if (type === "string") {
    field.minLen = parseInt(val("minLen"));
    field.maxLen = parseInt(val("maxLen"));
    field.charset = val("charset");
  }
  else if (type === "matrix") {
    field.rows = parseInt(val("rows"));
    field.cols  = parseInt(val("cols"));
    field.minVal = parseInt(val("minVal"));
    field.maxVal = parseInt(val("maxVal"));
  }
  else if (type === "graph") {
    field.minNodes = parseInt(val("minNodes"));
    field.maxNodes = parseInt(val("maxNodes"));
    field.weighted = val("weighted") === "true";
    field.directed = val("directed") === "true";
  }

  fields.push(field);
  renderFieldsList();
});

// ─── Render visible list ────────────────────────────────
function renderFieldsList() {
  const container = document.getElementById("fieldsList");
  container.innerHTML = "";

  if (fields.length === 0) {
    container.innerHTML = "<p>No fields added yet.</p>";
    return;
  }

  fields.forEach((field, index) => {
    const card = document.createElement("div");
    card.className = "field-card";

    // build summary text
    let summary = `<b>${index + 1}. ${field.type.toUpperCase()}</b> — `;

    if (field.type === "num" || field.type === "pair")
      summary += `Min: ${field.min}, Max: ${field.max}`;
    else if (field.type === "array")
      summary += `Len: ${field.minLen}-${field.maxLen}, Val: ${field.minVal}-${field.maxVal}`;
    else if (field.type === "string")
      summary += `Len: ${field.minLen}-${field.maxLen}, Charset: ${field.charset}`;
    else if (field.type === "matrix")
      summary += `${field.rows}x${field.cols}, Val: ${field.minVal}-${field.maxVal}`;
    else if (field.type === "graph")
      summary += `Nodes: ${field.minNodes}-${field.maxNodes}, ${field.weighted ? "Weighted" : "Unweighted"}`;

    card.innerHTML = `
      <span>${summary}</span>
      <button class="delete-btn" data-index="${index}">✕</button>
    `;

    container.appendChild(card);
  });

  // delete button listener
  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const i = parseInt(e.target.dataset.index);
      fields.splice(i, 1);
      renderFieldsList();
    });
  });
}

// ─── Submit ────────────────────────────────────────────
document.getElementById("submitBtn").addEventListener("click", () => {
  const submissionId = document.getElementById("submissionId").value.trim();

  const data = { submissionId, testcases: fields };

  chrome.storage.local.set({ formData: data }, () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, { type: "FORM_SUBMITTED" });
    });
  });
});
const startBtn = document.getElementById('startBtn');
const sandboxFrame = document.getElementById('sandboxFrame');

startBtn.onclick = async () => {
    // 1. Get the code from your content.js
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    const data = await chrome.tabs.sendMessage(tab.id, { action: "GET_CODES" });

    // 2. Send it to the Sandbox
    sandboxFrame.contentWindow.postMessage({
        action: 'EXECUTE',
        correctCode: data.correctCode,
        wrongCode: data.wrongCode,
        testCaseGen: data.testCaseGen // Your generator logic
    }, '*');
};

// 3. Listen for the result coming BACK from the sandbox
window.addEventListener('message', (event) => {
    if (event.data.result === 'FAIL') {
        document.getElementById('display').innerText = `Found! Input: ${event.data.input}`;
    }
});