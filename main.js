/* ==========================================================================
   ANUSHKA GUPTA - DATA ENGINEERING PORTFOLIO SCRIPTS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Initialize Modules
  initBackgroundCanvas();
  initScrollEffects();
  initPipelineSimulator();
  initTerminalForm();
});

/* ==========================================================================
   1. Interactive Node-Network Background Canvas
   ========================================================================== */
function initBackgroundCanvas() {
  const canvas = document.getElementById('pipeline-bg');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationFrameId;

  // Particle Settings
  let particles = [];
  const maxParticles = 60;
  const connectionDistance = 120;
  const mouseConnectionDistance = 180;
  
  // Mouse position tracker
  const mouse = {
    x: null,
    y: null,
    radius: 150
  };

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Resize canvas
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    setupParticles();
  }

  // Particle Class
  class Particle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      // Drifts slowly
      this.vx = (Math.random() - 0.5) * 0.35;
      this.vy = (Math.random() - 0.5) * 0.35;
      this.size = Math.random() * 2 + 1;
      // Give them colors from the gradient
      this.color = Math.random() > 0.5 ? 'rgba(129, 140, 248, 0.4)' : 'rgba(45, 212, 191, 0.4)';
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }

    update() {
      // Rebound off edges
      if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
      if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

      // Mouse attraction/gravity
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < mouse.radius) {
          // Subtle pull force
          const force = (mouse.radius - dist) / mouse.radius;
          this.x += (dx / dist) * force * 0.4;
          this.y += (dy / dist) * force * 0.4;
        }
      }

      this.x += this.vx;
      this.y += this.vy;
    }
  }

  function setupParticles() {
    particles = [];
    const density = Math.floor((canvas.width * canvas.height) / 25000);
    const count = Math.min(density, maxParticles);
    
    for (let i = 0; i < count; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      particles.push(new Particle(x, y));
    }
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      const p1 = particles[i];
      
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < connectionDistance) {
          // Connect dots with line
          const opacity = (1 - dist / connectionDistance) * 0.08;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(129, 140, 248, ${opacity})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      // Draw cursor connections
      if (mouse.x !== null && mouse.y !== null) {
        const dx = p1.x - mouse.x;
        const dy = p1.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouseConnectionDistance) {
          const opacity = (1 - dist / mouseConnectionDistance) * 0.15;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(45, 212, 191, ${opacity})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    drawConnections();
    animationFrameId = requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  animate();
}

/* ==========================================================================
   2. Scroll Animations & Scroll Spy
   ========================================================================== */
function initScrollEffects() {
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');
  const fadeElements = document.querySelectorAll('.fade-in-element');

  // Fade-in Intersection Observer
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Unobserve once animation triggers
        fadeObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  fadeElements.forEach(element => {
    fadeObserver.observe(element);
  });

  // Nav Scroll Spy Observer
  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, {
    threshold: 0.4,
    rootMargin: '-20% 0px -40% 0px'
  });

  sections.forEach(section => {
    spyObserver.observe(section);
  });

  // Smooth Scrolling fallback / offset correction (due to floating header)
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          const headerHeight = 100; // nav height + top margin
          const offsetTop = target.offsetTop - headerHeight;
          window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
          });
        }
      }
    });
  });
}

/* ==========================================================================
   3. Interactive ETL Pipeline Simulator
   ========================================================================== */
function initPipelineSimulator() {
  const runBtn = document.getElementById('btn-run-pipeline');
  if (!runBtn) return;

  const logsContainer = document.getElementById('pipeline-logs');
  const statusBadge = document.getElementById('pipeline-status-badge');
  
  // Elements to light up
  const nodeExtract = document.getElementById('node-extract');
  const nodeValidate = document.getElementById('node-validate');
  const nodeTransform = document.getElementById('node-transform');
  const nodeLoad = document.getElementById('node-load');
  const link1 = document.getElementById('link-1');
  const link2 = document.getElementById('link-2');
  const link3 = document.getElementById('link-3');

  // Metrics
  const metricRows = document.getElementById('metric-rows');
  const metricErrors = document.getElementById('metric-errors');
  const metricSpeed = document.getElementById('metric-speed');

  let isRunning = false;

  const pipelineLogs = [
    { text: '[INFO] Initializing ETL Pipeline Stream Job...', delay: 0 },
    { text: '[EXTRACT] Connecting to s3://raw-application-logs/2026/06/...', delay: 400, node: nodeExtract },
    { text: '[EXTRACT] Ingesting raw JSON batch payloads (1,500,000 logs found)...', delay: 800 },
    { text: '[VALIDATE] Initiating data structure schema validation...', delay: 1300, link: link1, node: nodeValidate },
    { text: '[VALIDATE] Checking schemas, formats, non-null constraints...', delay: 1700 },
    { text: '[VALIDATE] Found 42 corrupted formats. Filtering out records...', delay: 2000, errorCount: 42 },
    { text: '[TRANSFORM] Initializing Apache Spark stage session...', delay: 2500, link: link2, node: nodeTransform },
    { text: '[TRANSFORM] Mapping logs: calculating operational KPIs & aggregates...', delay: 3000 },
    { text: '[TRANSFORM] Structuring dimensions and fact models (Star Schema)...', delay: 3500 },
    { text: '[LOAD] Streaming aggregated payloads to target Lakehouse (PostgreSQL)...', delay: 4000, link: link3, node: nodeLoad },
    { text: '[LOAD] Writing data frames, building indices, refreshing MV...', delay: 4500 },
    { text: '[SUCCESS] ETL transaction commit completed. 1,499,958 rows updated.', delay: 5000 }
  ];

  runBtn.addEventListener('click', () => {
    if (isRunning) return;
    
    isRunning = true;
    runBtn.disabled = true;
    runBtn.innerHTML = '<i data-lucide="loader" class="btn-icon animate-spin"></i> Executing Pipeline...';
    if (window.lucide) window.lucide.createIcons();

    // Reset visual nodes
    [nodeExtract, nodeValidate, nodeTransform, nodeLoad].forEach(n => {
      n.classList.remove('active', 'completed');
    });
    [link1, link2, link3].forEach(l => {
      l.classList.remove('active', 'completed');
    });

    // Reset Metrics
    metricRows.textContent = '0';
    metricErrors.textContent = '0';
    metricSpeed.textContent = '0 ms';
    logsContainer.innerHTML = '';
    
    // Set Status
    statusBadge.innerHTML = '<span class="status-indicator running"></span> Running';

    let rowCount = 0;
    let errorCount = 0;
    const totalRows = 1499958;
    const finalErrors = 42;

    // Fast counters for rows
    const rowCounterInterval = setInterval(() => {
      if (rowCount < totalRows) {
        rowCount += Math.floor(Math.random() * 50000) + 15000;
        if (rowCount > totalRows) rowCount = totalRows;
        metricRows.textContent = rowCount.toLocaleString();
      }
    }, 100);

    // Run stage logs
    pipelineLogs.forEach((log) => {
      setTimeout(() => {
        // Create log line
        const line = document.createElement('div');
        line.className = 'console-line';
        
        if (log.text.includes('[SUCCESS]')) {
          line.className += ' term-green';
          // Complete animation sequence
          clearInterval(rowCounterInterval);
          metricRows.textContent = totalRows.toLocaleString();
          metricErrors.textContent = finalErrors.toString();
          metricSpeed.textContent = '2,410 ms';
          
          statusBadge.innerHTML = '<span class="status-indicator success"></span> Success';
          runBtn.disabled = false;
          runBtn.innerHTML = '<i data-lucide="refresh-cw" class="btn-icon"></i> Run ETL Pipeline';
          if (window.lucide) window.lucide.createIcons();
          
          [nodeExtract, nodeValidate, nodeTransform, nodeLoad].forEach(n => {
            n.classList.remove('active');
            n.classList.add('completed');
          });
          [link1, link2, link3].forEach(l => {
            l.classList.remove('active');
            l.classList.add('completed');
          });
          
          isRunning = false;
        } else if (log.text.includes('[EXTRACT]')) {
          line.className += ' text-primary';
        } else if (log.text.includes('[VALIDATE]')) {
          line.className += ' text-secondary';
        } else if (log.text.includes('[TRANSFORM]')) {
          line.className += ' text-secondary';
        } else if (log.text.includes('[LOAD]')) {
          line.className += ' text-primary';
        }

        line.textContent = log.text;
        logsContainer.appendChild(line);
        logsContainer.scrollTop = logsContainer.scrollHeight;

        // Visual triggers
        if (log.node) {
          // Complete previous node
          if (log.node === nodeValidate) {
            nodeExtract.classList.remove('active');
            nodeExtract.classList.add('completed');
          } else if (log.node === nodeTransform) {
            nodeValidate.classList.remove('active');
            nodeValidate.classList.add('completed');
          } else if (log.node === nodeLoad) {
            nodeTransform.classList.remove('active');
            nodeTransform.classList.add('completed');
          }
          log.node.classList.add('active');
        }
        
        if (log.link) {
          log.link.classList.add('active');
        }

        if (log.errorCount) {
          errorCount = log.errorCount;
          metricErrors.textContent = errorCount.toString();
        }

      }, log.delay);
    });
  });
}

/* ==========================================================================
   4. Terminal Contact Form Simulation
   ========================================================================== */
function initTerminalForm() {
  const form = document.getElementById('terminal-form');
  if (!form) return;

  const terminalOut = document.getElementById('terminal-out');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const messageInput = document.getElementById('contact-message');
  const submitBtn = document.getElementById('btn-stream-data');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = nameInput.value;
    const email = emailInput.value;
    const message = messageInput.value;

    // Disable inputs
    nameInput.disabled = true;
    emailInput.disabled = true;
    messageInput.disabled = true;
    submitBtn.disabled = true;

    // Visual loading
    submitBtn.innerHTML = '<i data-lucide="loader" class="btn-icon animate-spin"></i> Streaming Packet...';
    if (window.lucide) window.lucide.createIcons();

    // Clear previous commands, show output
    terminalOut.innerHTML = `
      <span class="term-green">[SYS]</span> Preparing data payload transmission packet...<br>
      <span class="term-green">[SYS]</span> Establishing secure TLS connection to mail server...<br>
    `;

    const terminalLogs = [
      { text: `visitor_name:~$ ${name} [OK]`, delay: 500, type: 'info' },
      { text: `visitor_email:~$ ${email} [OK]`, delay: 1000, type: 'info' },
      { text: `visitor_payload:~$ Packet size: ${message.length} bytes. Parsing... [OK]`, delay: 1500, type: 'info' },
      { text: `[ROUTE] Pushing payload stream to contact_inbox_queue...`, delay: 2000, type: 'warn' },
      { text: `[AUTH] Security token checked. Packet checksum verified.`, delay: 2500, type: 'warn' },
      { text: `[STREAM] Sending packet data packets over port 5432...`, delay: 3000, type: 'info' },
      { text: `[SUCCESS] Payload delivered. Server response code: 202 ACCEPTED.`, delay: 3500, type: 'success' },
      { text: `[SUCCESS] Thank you! Anushka has received your transmission packet.`, delay: 4000, type: 'success' }
    ];

    terminalLogs.forEach(log => {
      setTimeout(() => {
        let prefix = '';
        if (log.type === 'success') {
          prefix = '<span class="term-green">[SUCCESS]</span> ';
        } else if (log.type === 'warn') {
          prefix = '<span class="term-yellow">[ROUTING]</span> ';
        } else if (log.type === 'info') {
          prefix = '<span class="term-green">[STREAM]</span> ';
        }

        const logLine = document.createElement('div');
        logLine.innerHTML = `${prefix}${log.text}`;
        terminalOut.appendChild(logLine);

        // Reset form inputs once done
        if (log.text.includes('transmission packet.')) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<i data-lucide="send" class="btn-icon"></i> Stream Message Packet';
          if (window.lucide) window.lucide.createIcons();
          
          nameInput.disabled = false;
          emailInput.disabled = false;
          messageInput.disabled = false;
          form.reset();
        }
      }, log.delay);
    });
  });
}
