const form = document.querySelector("#brief-form");
const textarea = document.querySelector("#idea");
const briefRoot = document.querySelector("#brief");
const button = form.querySelector("button");
const canvas = document.querySelector("#signal-map");
const context = canvas.getContext("2d");

const points = Array.from({ length: 28 }, (_, index) => ({
  x: 60 + ((index * 83) % 430),
  y: 42 + ((index * 47) % 280),
  r: 2 + (index % 4),
  speed: 0.002 + (index % 5) * 0.0007
}));

function drawSignal(time = 0) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#eef2e8";
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let x = 40; x < canvas.width; x += 56) {
    context.strokeStyle = "rgba(21, 32, 29, 0.08)";
    context.beginPath();
    context.moveTo(x, 20);
    context.lineTo(x, canvas.height - 20);
    context.stroke();
  }

  points.forEach((point, index) => {
    const pulse = Math.sin(time * point.speed + index) * 18;
    const x = point.x + pulse;
    const y = point.y + Math.cos(time * point.speed + index) * 14;

    context.strokeStyle = "rgba(18, 82, 93, 0.16)";
    points.slice(index + 1, index + 4).forEach((target) => {
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(target.x, target.y);
      context.stroke();
    });

    context.fillStyle = index % 3 === 0 ? "#bf5b21" : "#12525d";
    context.beginPath();
    context.arc(x, y, point.r, 0, Math.PI * 2);
    context.fill();
  });

  requestAnimationFrame(drawSignal);
}

function card(title, value, wide = false) {
  const element = document.createElement("article");
  element.className = `brief-card${wide ? " wide" : ""}`;
  const heading = document.createElement("h2");
  heading.textContent = title;
  element.append(heading);

  if (Array.isArray(value)) {
    const list = document.createElement("ul");
    value.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      list.append(li);
    });
    element.append(list);
  } else {
    const paragraph = document.createElement("p");
    paragraph.textContent = value;
    element.append(paragraph);
  }

  return element;
}

function renderBrief(brief) {
  briefRoot.replaceChildren(
    card("Name", brief.name),
    card("Tagline", brief.tagline),
    card("Audience", brief.audience),
    card("Problem", brief.problem, true),
    card("Solution", brief.solution),
    card("Features", brief.features),
    card("Launch plan", brief.launch_plan, true),
    card("Risks", brief.risks),
    card("Next actions", brief.next_actions, true)
  );
}

function renderStatus(message) {
  const status = document.createElement("p");
  status.className = "status";
  status.textContent = message;
  briefRoot.replaceChildren(status);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  button.disabled = true;
  renderStatus("Generating launch brief...");

  try {
    const response = await fetch("/api/brief", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ idea: textarea.value })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error ?? "Request failed.");
    }
    renderBrief(payload.brief);
  } catch (error) {
    renderStatus(error.message);
  } finally {
    button.disabled = false;
  }
});

drawSignal();
