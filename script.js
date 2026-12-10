
/* ==========================================
   CYBERSHIELD - NETWORK ACTIVITY SIMULATOR
   All generated network data is fictional.
========================================== */

(() => {
  const $net = selector => document.querySelector(selector);

  const canvas = $net("#networkTrafficCanvas");
  const ctx = canvas.getContext("2d");

  const inboundEl = $net("#inboundValue");
  const outboundEl = $net("#outboundValue");
  const connectionsEl = $net("#connectionsValue");
  const suspiciousEl = $net("#suspiciousValue");
  const protocolList = $net("#protocolList");
  const connectionBody = $net("#connectionTableBody");
  const pauseButton = $net("#networkPauseBtn");
  const trafficView = $net("#trafficView");

  let paused = false;
  let suspiciousCount = 0;
  let connections = 24;

  const inbound = Array.from(
    { length: 30 },
    () => 15 + Math.random() * 55
  );

  const outbound = Array.from(
    { length: 30 },
    () => 10 + Math.random() * 35
  );

  const protocols = [
    { name: "TCP", key: "tcp", share: 46 },
    { name: "HTTPS", key: "https", share: 32 },
    { name: "DNS", key: "dns", share: 14 },
    { name: "UDP", key: "udp", share: 8 }
  ];

  const sampleConnections = [];

  const sourceAddresses = [
    "192.0.2.14",
    "192.0.2.27",
    "198.51.100.8",
    "198.51.100.34",
    "203.0.113.19",
    "203.0.113.46"
  ];

  // These addresses belong to documentation-only ranges.
  const destinationAddresses = [
    "192.0.2.100",
    "198.51.100.100",
    "203.0.113.100"
  ];

  function randomItem(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  function randomTraffic() {
    return (5 + Math.random() * 80).toFixed(2);
  }

  function renderProtocols() {
    protocolList.innerHTML = protocols.map(protocol => `
      <div class="protocol-item">
        <div class="protocol-top">
          <strong>${protocol.name}</strong>
          <span>${protocol.share}%</span>
        </div>
        <div class="protocol-track">
          <div
            class="protocol-fill ${protocol.key}"
            style="width:${protocol.share}%"
          ></div>
        </div>
      </div>
    `).join("");
  }

  function renderConnections() {
    connectionBody.innerHTML = sampleConnections.map(connection => `
      <tr>
        <td>${connection.source}</td>
        <td>${connection.destination}</td>
        <td>${connection.protocol}</td>
        <td>${connection.traffic} Mbps</td>
        <td>
          <span class="connection-state ${connection.review ? "review" : ""}">
            ${connection.review ? "Review" : "Normal"}
          </span>
        </td>
      </tr>
    `).join("");
  }

  function generateConnection() {
    const review = Math.random() < 0.25;

    sampleConnections.unshift({
      source: randomItem(sourceAddresses),
      destination: randomItem(destinationAddresses),
      protocol: randomItem(protocols).name,
      traffic: randomTraffic(),
      review
    });

    if (sampleConnections.length > 12) {
      sampleConnections.pop();
    }

    if (review) suspiciousCount++;

    renderConnections();
    updateMetrics();
  }

  function updateMetrics() {
    inboundEl.innerHTML =
      `${inbound[inbound.length - 1].toFixed(2)} <small>Mbps</small>`;

    outboundEl.innerHTML =
      `${outbound[outbound.length - 1].toFixed(2)} <small>Mbps</small>`;

    connectionsEl.textContent = connections;
    suspiciousEl.textContent = suspiciousCount;
  }

  function drawChart() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const width = rect.width;
    const height = rect.height;

    ctx.clearRect(0, 0, width, height);

    const pad = { top: 12, right: 10, bottom: 25, left: 34 };
    const chartWidth = width - pad.left - pad.right;
    const chartHeight = height - pad.top - pad.bottom;
    const maxValue = 100;

    // Horizontal grid lines and scale.
    ctx.font = "10px Segoe UI, Arial";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (let value = 0; value <= maxValue; value += 25) {
      const y = pad.top + chartHeight * (1 - value / maxValue);

      ctx.strokeStyle = "#253148";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();

      ctx.fillStyle = "#8593aa";
      ctx.fillText(String(value), pad.left - 8, y);
    }

    function drawLine(data, color, enabled) {
      if (!enabled) return;

      ctx.beginPath();

      data.forEach((value, index) => {
        const x = pad.left +
          (index / (data.length - 1)) * chartWidth;

        const y = pad.top +
          chartHeight * (1 - value / maxValue);

        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });

      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();
    }

    const view = trafficView.value;

    drawLine(inbound, "#52a8ff", view !== "outbound");
    drawLine(outbound, "#35e0a1", view !== "inbound");

    ctx.fillStyle = "#8593aa";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    [0, 5, 11, 17, 23, 29].forEach(index => {
      const x = pad.left + (index / 29) * chartWidth;
      ctx.fillText(`T-${29 - index}`, x, height - 17);
    });
  }

  function tick() {
    if (paused) return;

    inbound.push(Math.max(5, Math.min(100,
      inbound[inbound.length - 1] + (Math.random() - 0.45) * 20
    )));

    outbound.push(Math.max(5, Math.min(100,
      outbound[outbound.length - 1] + (Math.random() - 0.5) * 14
    )));

    inbound.shift();
    outbound.shift();

    connections = Math.max(5, Math.min(150,
      connections + Math.round((Math.random() - 0.5) * 8)
    ));

    // Demo-only protocol mix, not packet inspection.
    protocols.forEach(protocol => {
      protocol.share = Math.max(4,
        protocol.share + Math.round((Math.random() - 0.5) * 4)
      );
    });

    const shareTotal = protocols.reduce(
      (sum, protocol) => sum + protocol.share, 0
    );

    protocols.forEach(protocol => {
      protocol.share = Math.round(
        protocol.share / shareTotal * 100
      );
    });

    // Adjust rounding so the total is exactly 100.
    protocols[0].share += 100 - protocols.reduce(
      (sum, protocol) => sum + protocol.share, 0
    );

    renderProtocols();
    updateMetrics();
    drawChart();
  }

  pauseButton.addEventListener("click", () => {
    paused = !paused;
    pauseButton.textContent = paused ? "▶ Resume" : "Ⅱ Pause";

    if (!paused) tick();
  });

  trafficView.addEventListener("change", drawChart);

  $net("#addConnectionBtn").addEventListener(
    "click", generateConnection
  );

  window.addEventListener("resize", drawChart);

  // Initial demo data.
  for (let i = 0; i < 7; i++) {
    generateConnection();
  }

  renderProtocols();
  updateMetrics();
  drawChart();

  // Periodic simulation updates.
  window.setInterval(tick, 1800);
})();
