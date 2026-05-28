/* ==========================================================================
   Romantic Glowing Flower Garden - Script Logic
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements
    const welcomeOverlay = document.getElementById("welcome-overlay");
    const enterBtn = document.getElementById("enter-btn");
    const gardenContainer = document.getElementById("garden-container");
    const skyCanvas = document.getElementById("sky-canvas");
    const flowersWrapper = document.getElementById("flowers-wrapper");
    const notesContainer = document.getElementById("notes-container");
    const audioToggle = document.getElementById("audio-toggle");
    const letterModal = document.getElementById("letter-modal");
    const typewriterText = document.getElementById("typewriter-text");
    const closeModalBtn = document.getElementById("close-modal-btn");

    let canvasWidth = window.innerWidth;
    let canvasHeight = window.innerHeight;
    const ctx = skyCanvas.getContext("2d");

    // Interactive States
    let isGardenActive = false;
    let stars = [];
    let particles = [];
    const maxParticles = 120;
    let mouse = { x: -1000, y: -1000, active: false };

    // Floating Note Badges Physical Entities
    let floatingPills = [];
    let allPlantedFlowers = [];

    // Web Audio Synthesizer State
    let audioCtx = null;
    let synthesizerInterval = null;
    let isMuted = false;

    // Pentatonic scale frequencies for harmonious soundscapes (C Major Pentatonic: C4 - G5)
    const romanticScale = [
        261.63, // C4
        293.66, // D4
        329.63, // E4
        392.00, // G4
        440.00, // A4
        523.25, // C5
        587.33, // D5
        659.25, // E5
        783.99, // G5
        880.00  // A5
    ];

    // Romantic Letters & Messages database
    const romanticLetters = {
        "papalicious": `Sweet Papalicious... 🌸\n\nYou are the most special person. Seeing your smile and knowing you are in my life makes my world blossom like a thousand glowing neon flowers. \n\nThis magical garden grows infinitely, just like my admiration for you! You make the dark sky bright. Never forget how cherished and precious you are. ✨`,
        
        "voice": `Sweet Papalicious...\n\nI just have to tell you this: when you start talking, it is absolutely amazing to hear the type of skill you have in your voice. 🎙️✨\n\nYour way of speaking is like pure jaduu (magic)... 🪄 It wraps around the spirit, fills the room, and leaves me completely enchanted. It's a gorgeous, rare talent. I could listen to you talk forever.`,
        
        "grow-wishes": `Hey Papalicious...\n\nI want to write this wish with absolute certainty: you will definitely grow in your life! 🌱✨\n\nNo matter what path you take, you have this beautiful strength, grace, and intelligence that will guide you. You are destined to climb higher, reach further, and shine brighter. Just watch yourself bloom!`,
        
        "grow-more": `To my sweet Papalicious...\n\nGrow more and more in every way possible! 🚀💖\n\nKeep pushing boundaries, keep learning, and let that magical energy of yours touch the world. The universe has wonderful things planned for you, and I will be here cheering you on as you conquer your dreams!`,
        
        "love-always": `Sweet Papalicious...\n\nThis garden was crafted with pure, unadulterated magic, pixel by pixel, wave by wave. ✨\n\nJust like these neon stems sway gently in the breeze, my spirit sways in rhythm with you. Thank you for being the magic in my ordinary world.`,

        "rose-poetry": `My Precious Rose... 🌹\n\nThe world is filled with ordinary minds:\nSome are too serious, locked in their mature ways,\nWhile others are wild, crazy, and completely untamed.\n\nBut you... you are a beautiful, rare paradox.\nYou possess the deep, quiet wisdom of maturity,\nYet you hold the wild, joyous madness of a free spirit.\n\nYou are both, perfectly entwined.\nAnd that, sweet friend, is why you are so incredibly rare.\nJust like a magical crimson rose blooming in the night sky. ❤️`,

        "sunflower-poetry": `My Radiant Sunflower... 🌻\n\nThey say people are either mature or crazy,\nGrave and serious, or wild and chaotic.\nBut you defy every rule this world has ever made.\n\nYou carry the graceful elegance of maturity,\nAnd the vibrant, crazy spark of pure magic.\nYou are both, shining brighter than the stars.\n\nThat is why you are so rare, so precious.\nA gorgeous sunflower that dances in the starlight,\nRefusing to be anything but your own magnificent self. ✨`
    };

    /* ==========================================================================
       Canvas Starry Atmosphere & Pollen Particle System
       ========================================================================== */

    function initCanvas() {
        skyCanvas.width = canvasWidth;
        skyCanvas.height = canvasHeight;
        
        // Populate Stars
        stars = [];
        const starCount = Math.floor((canvasWidth * canvasHeight) / 8000);
        for (let i = 0; i < starCount; i++) {
            stars.push({
                x: Math.random() * canvasWidth,
                y: Math.random() * (canvasHeight * 0.75), // Mostly in upper sky
                size: Math.random() * 1.5 + 0.5,
                alpha: Math.random(),
                targetAlpha: Math.random() * 0.8 + 0.2,
                speed: Math.random() * 0.02 + 0.005
            });
        }
    }

    // Spawn floating fireflies/pollen
    function spawnParticle(x, y, color = null, sizeMultiplier = 1) {
        if (particles.length >= maxParticles) {
            particles.shift(); // Keep count stable
        }
        
        const colors = [
            'rgba(255, 105, 180, ', // pink
            'rgba(255, 165, 0, ',   // orange
            'rgba(0, 255, 255, ',   // cyan
            'rgba(255, 223, 0, ',   // gold
            'rgba(255, 255, 255, '  // white
        ];
        
        const chosenColor = color || colors[Math.floor(Math.random() * colors.length)];
        
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 1.2,
            vy: (Math.random() - 0.5) * 1.2 - 0.3, // Slow drift upwards
            size: (Math.random() * 3 + 1) * sizeMultiplier,
            color: chosenColor,
            alpha: Math.random() * 0.5 + 0.5,
            decay: Math.random() * 0.006 + 0.002
        });
    }

    // Sparkle burst effect (blossoms & planting)
    function spawnSparkleBurst(x, y, color, count = 25) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1;
            
            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 0.4,
                size: Math.random() * 4 + 1.5,
                color: color,
                alpha: 1,
                decay: Math.random() * 0.015 + 0.008
            });
        }
    }

    function animateSky() {
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        // Draw Twinkling Stars
        stars.forEach(star => {
            // Smoothly twinkle
            star.alpha += (star.targetAlpha - star.alpha) * star.speed;
            if (Math.abs(star.alpha - star.targetAlpha) < 0.05) {
                star.targetAlpha = Math.random() * 0.8 + 0.2;
            }
            
            ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw Drifting/Interactive Particles
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            
            // Mouse Interaction: slight attraction
            if (mouse.active) {
                const dx = mouse.x - p.x;
                const dy = mouse.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    const force = (150 - dist) / 1500;
                    p.vx += dx * force * 0.05;
                    p.vy += dy * force * 0.05;
                }
            }

            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;

            if (p.alpha <= 0 || p.x < 0 || p.x > canvasWidth || p.y < 0 || p.y > canvasHeight) {
                particles.splice(i, 1);
                continue;
            }

            // Glowing circle
            ctx.shadowBlur = p.size * 2;
            ctx.shadowColor = p.color.replace(', ', ', 1)');
            ctx.fillStyle = p.color.includes('rgba') ? p.color + p.alpha + ')' : p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0; // Reset shadow
        }

        // Generate slow background drift pollen
        if (isGardenActive && Math.random() < 0.08) {
            spawnParticle(Math.random() * canvasWidth, canvasHeight - 20);
        }

        requestAnimationFrame(animateSky);
    }

    /* ==========================================================================
       Glassmorphic Notes Physical Drifting Physics
       ========================================================================== */

    // Interactive Space Theme variables
    let nebulaColorIndex = 0;
    const nebulaThemes = [
        { purple: "rgba(90, 20, 160, 0.18)", pink: "rgba(190, 25, 100, 0.15)" },      // Default (Purple/Pink)
        { purple: "rgba(0, 130, 255, 0.24)", pink: "rgba(180, 0, 255, 0.20)" },     // Cyan/Violet
        { purple: "rgba(255, 25, 80, 0.22)", pink: "rgba(255, 140, 0, 0.18)" },     // Red/Orange
        { purple: "rgba(255, 215, 0, 0.20)", pink: "rgba(255, 20, 147, 0.20)" },    // Gold/Magenta
        { purple: "rgba(0, 255, 150, 0.22)", pink: "rgba(0, 100, 255, 0.20)" }      // Emerald/Sapphire
    ];

    function shiftSpaceNebulae() {
        nebulaColorIndex = (nebulaColorIndex + 1) % nebulaThemes.length;
        const theme = nebulaThemes[nebulaColorIndex];
        
        const purpleNebula = document.querySelector(".nebula-purple");
        const pinkNebula = document.querySelector(".nebula-pink");
        
        if (purpleNebula && pinkNebula) {
            purpleNebula.style.background = `radial-gradient(circle, ${theme.purple} 0%, rgba(0,0,0,0) 70%)`;
            pinkNebula.style.background = `radial-gradient(circle, ${theme.pink} 0%, rgba(0,0,0,0) 70%)`;
        }
    }

    // Spawns 20 floating, scaling hearts on blossom clicks
    function spawnRisingHearts(startX, startY) {
        const heartCount = 20;
        for (let i = 0; i < heartCount; i++) {
            const heart = document.createElement("div");
            heart.className = "rising-heart";
            heart.innerText = Math.random() > 0.4 ? "❤️" : "💖";
            
            // Random physics boundaries mapped to CSS Variables
            const targetX = (Math.random() - 0.5) * 300;
            const targetY = -(Math.random() * 350 + 200);
            const rot = (Math.random() - 0.5) * 120;
            const scale = Math.random() * 0.8 + 0.6;
            
            heart.style.setProperty("--tx", `${targetX}px`);
            heart.style.setProperty("--ty", `${targetY}px`);
            heart.style.setProperty("--rot", `${rot}deg`);
            heart.style.setProperty("--scale", scale);
            
            heart.style.left = `${startX}px`;
            heart.style.top = `${startY}px`;
            
            document.body.appendChild(heart);
            
            // Auto clean node after rise animation
            setTimeout(() => {
                heart.remove();
            }, 3000);
        }
    }

    function initFloatingPills() {
        const pillElements = document.querySelectorAll(".floating-pill");
        floatingPills = [];

        pillElements.forEach((el, index) => {
            // Retrieve style values or compute random coordinates
            const rect = el.getBoundingClientRect();
            const w = rect.width || 190;
            const h = rect.height || 50;

            // Generate nice random float positioning distributed cleanly across the screen
            const leftPct = 10 + (index * (80 / (pillElements.length - 1 || 1))); 
            const topPct = 12 + Math.random() * 38; // Distribute across upper half

            const posX = (leftPct / 100) * canvasWidth;
            const posY = (topPct / 100) * canvasHeight;

            el.style.left = `${posX}px`;
            el.style.top = `${posY}px`;

            floatingPills.push({
                element: el,
                x: posX,
                y: posY,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                width: w,
                height: h,
                id: el.getAttribute("data-note-id")
            });
        });
    }

    function updateFloatingPillsPhysics() {
        if (!isGardenActive) return;

        const padding = 40;
        
        floatingPills.forEach(pill => {
            // Apply slight random forces to simulate wind sway
            pill.vx += (Math.random() - 0.5) * 0.02;
            pill.vy += (Math.random() - 0.5) * 0.02;

            // Mouse Repulsion: badges float away gently when mouse gets close
            if (mouse.active) {
                const dx = pill.x - mouse.x;
                const dy = pill.y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 180) {
                    const force = (180 - dist) / 180;
                    pill.vx += (dx / dist) * force * 0.28;
                    pill.vy += (dy / dist) * force * 0.28;
                    
                    // Spawn soft trail particle near the pill
                    if (Math.random() < 0.25) {
                        spawnParticle(pill.x + (Math.random() - 0.5) * 50, pill.y + (Math.random() - 0.5) * 20);
                    }
                }
            }

            // Speed limiters (friction & cap)
            pill.vx *= 0.98;
            pill.vy *= 0.98;
            
            const speed = Math.sqrt(pill.vx * pill.vx + pill.vy * pill.vy);
            if (speed > 1.0) {
                pill.vx = (pill.vx / speed) * 1.0;
                pill.vy = (pill.vy / speed) * 1.0;
            }

            // Apply displacement
            pill.x += pill.vx;
            pill.y += pill.vy;
        });

        // Anti-Collision Physics Check: ensure pills bounce off each other and never overlap!
        for (let i = 0; i < floatingPills.length; i++) {
            for (let j = i + 1; j < floatingPills.length; j++) {
                const p1 = floatingPills[i];
                const p2 = floatingPills[j];
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                // Radius approximation: using (width + height) / 4 + safety spacing
                const r1 = (p1.width + p1.height) / 4;
                const r2 = (p2.width + p2.height) / 4;
                const minDist = r1 + r2 + 25; // 25px safety margin
                
                if (dist < minDist && dist > 0) {
                    const overlap = minDist - dist;
                    // Push vector along collision normal
                    const forceX = (dx / dist) * overlap * 0.5;
                    const forceY = (dy / dist) * overlap * 0.5;
                    
                    p1.x -= forceX;
                    p1.y -= forceY;
                    p2.x += forceX;
                    p2.y += forceY;
                    
                    // Transfer momentum slightly to animate bounce
                    p1.vx -= forceX * 0.05;
                    p1.vy -= forceY * 0.05;
                    p2.vx += forceX * 0.05;
                    p2.vy += forceY * 0.05;
                }
            }
        }

        // Clamp to screen borders and update DOM
        floatingPills.forEach(pill => {
            // Bounding box bounce soft limits
            if (pill.x < padding + pill.width / 2) {
                pill.x = padding + pill.width / 2;
                pill.vx *= -0.7;
            }
            if (pill.x > canvasWidth - padding - pill.width / 2) {
                pill.x = canvasWidth - padding - pill.width / 2;
                pill.vx *= -0.7;
            }
            if (pill.y < padding + pill.height / 2) {
                pill.y = padding + pill.height / 2;
                pill.vy *= -0.7;
            }
            if (pill.y > canvasHeight * 0.65 - pill.height / 2) { // Stay in top 65% of screen
                pill.y = canvasHeight * 0.65 - pill.height / 2;
                pill.vy *= -0.7;
            }

            // Update DOM element positions
            pill.element.style.left = `${pill.x}px`;
            pill.element.style.top = `${pill.y}px`;
        });

        setTimeout(updateFloatingPillsPhysics, 1000 / 60); // Clean 60fps update loop
    }

    /* ==========================================================================
       SVG Flower Factory System
       ========================================================================== */

    // Theme definition for flowers
    const flowerThemes = [
        {
            petal: "hsl(330, 95%, 65%)",    // Neon Pink
            center: "hsl(45, 95%, 60%)",    // Neon Gold
            stem: "hsl(175, 80%, 50%)",     // Neon Teal/Mint
            leaf: "hsl(165, 80%, 40%)"
        },
        {
            petal: "hsl(15, 95%, 65%)",     // Neon Orange
            center: "hsl(330, 95%, 65%)",   // Pink center
            stem: "hsl(175, 80%, 50%)",
            leaf: "hsl(165, 80%, 40%)"
        },
        {
            petal: "hsl(45, 95%, 60%)",     // Golden Yellow
            center: "hsl(15, 95%, 65%)",    // Orange center
            stem: "hsl(165, 85%, 45%)",
            leaf: "hsl(155, 80%, 35%)"
        },
        {
            petal: "hsl(300, 90%, 65%)",    // Orchid Purple
            center: "hsl(190, 95%, 60%)",   // Cyan center
            stem: "hsl(175, 80%, 50%)",
            leaf: "hsl(165, 80%, 40%)"
        }
    ];

    function createFlowerSVG(x, targetHeight, themeId = 0, initialDelay = 0) {
        // Even themeId (0, 2, 4...) is a glowing crimson Rose 🌹
        // Odd themeId (1, 3, 5...) is a radiant golden Sunflower 🌻
        const isRose = themeId % 2 === 0;

        const theme = isRose ? {
            petal: "hsl(345, 95%, 55%)",
            center: "hsl(340, 95%, 60%)",
            stem: "url(#rose-stem-grad)",
            leaf: "hsl(145, 70%, 25%)"
        } : {
            petal: "url(#sunflower-petal-grad)",
            center: "url(#sunflower-center-grad)",
            stem: "url(#sunflower-stem-grad)",
            leaf: "hsl(110, 65%, 35%)"
        };
        
        // Random sway category
        const swayId = Math.floor(Math.random() * 3) + 1; // Class: flower-sway-1, 2, 3
        
        // Random structural parameters for curves
        const stemWidth = isRose ? 3 : 3.8; // Rose stem is slender, Sunflower is strong
        const stemLength = targetHeight;
        
        // Center control points for bezier s-curve (less wild, more elegant)
        const baseWidth = 300;
        const c1x = baseWidth / 2 + (Math.random() - 0.5) * 60;
        const c1y = stemLength * 0.65;
        const c2x = baseWidth / 2 + (Math.random() - 0.5) * 60;
        const c2y = stemLength * 0.35;
        
        const endX = baseWidth / 2 + (Math.random() - 0.5) * 30;
        const endY = stemLength * 0.16; // Blossom coordinates relative to canvas

        // Setup SVG Container
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", `flower-svg flower-sway-${swayId}`);
        svg.setAttribute("viewBox", `0 0 ${baseWidth} ${stemLength}`);
        
        // Liquid responsive flower widths centered perfectly
        const cssWidth = canvasWidth < 768 ? 160 : 280;
        svg.style.width = `${cssWidth}px`;
        svg.style.left = `${x - cssWidth / 2}px`;
        svg.style.height = `${stemLength}px`;
        
        // ID tag for targeting
        const flowerId = `flower-${Date.now()}-${Math.floor(Math.random() * 100)}`;
        svg.setAttribute("id", flowerId);

        // SVG Stem path definition (M base Q c1 T end)
        const stemPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        stemPath.setAttribute("class", "flower-stem");
        const pathData = `M ${baseWidth / 2} ${stemLength} Q ${c1x} ${c1y} ${c2x} ${c2y} T ${endX} ${endY}`;
        stemPath.setAttribute("d", pathData);
        stemPath.setAttribute("stroke", theme.stem);
        stemPath.setAttribute("stroke-width", stemWidth);
        stemPath.setAttribute("fill", "none");
        stemPath.setAttribute("filter", "url(#soft-glow)");
        svg.appendChild(stemPath);

        // If it's a Rose, plant small glowing thorns along the stem path!
        if (isRose) {
            const thornCoordinates = [0.25, 0.55, 0.78]; // Percent along stem
            thornCoordinates.forEach((pct, idx) => {
                // Approximate coordinate along curve
                const tx = baseWidth / 2 + (endX - baseWidth / 2) * pct + (Math.sin(pct * Math.PI) * (c1x - baseWidth/2) * 0.5);
                const ty = stemLength - (stemLength - endY) * pct;
                
                const isLeft = idx % 2 === 0;
                const scale = 0.6 + Math.random() * 0.2;
                const rotation = isLeft ? -35 : 145;

                const thorn = document.createElementNS("http://www.w3.org/2000/svg", "path");
                thorn.setAttribute("class", "rose-thorn");
                // Thorn triangle shape pointing out
                thorn.setAttribute("d", "M 0 0 Q -4 -6, -11 -3 Q -5 2, 0 0");
                thorn.setAttribute("transform", `translate(${tx}, ${ty}) rotate(${rotation}) scale(${scale})`);
                svg.appendChild(thorn);
            });
        }

        // Add leaves along the stem path
        const leavesCount = isRose ? 3 : 2; // Sunflower has fewer but larger leaves
        for (let i = 1; i <= leavesCount; i++) {
            const pct = (i / (leavesCount + 1)) * 0.7 + 0.15; // Height percentage
            
            const lx = baseWidth / 2 + (endX - baseWidth / 2) * pct + (Math.sin(pct * Math.PI) * (c1x - baseWidth/2) * 0.6);
            const ly = stemLength - (stemLength - endY) * pct;
            
            const isLeft = i % 2 === 0;
            const rotation = isLeft ? -45 + (Math.random() * 10) : 45 - (Math.random() * 10);
            const leafScale = isRose ? (0.6 + (Math.random() * 0.15)) : (0.95 + (Math.random() * 0.2)); // Sunflowers have huge broad leaves

            const leafPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
            leafPath.setAttribute("class", "flower-leaf");
            
            if (isRose) {
                // Slender rose leaf shape
                leafPath.setAttribute("d", "M 0 0 C 15 -10, 28 -5, 38 12 C 22 25, 8 18, 0 0");
            } else {
                // Wide heart-shaped sunflower leaf
                leafPath.setAttribute("d", "M 0 0 C 25 -25, 50 -15, 60 15 C 35 40, 10 30, 0 0");
            }
            
            leafPath.setAttribute("fill", theme.leaf);
            leafPath.setAttribute("filter", "url(#soft-glow)");
            
            const leafDelay = initialDelay + (pct * 1.5);
            leafPath.style.animationDelay = `${leafDelay}s`;
            leafPath.style.transform = `translate(${lx}px, ${ly}px) rotate(${rotation}deg) scale(${isLeft ? -leafScale : leafScale}, ${leafScale})`;
            
            svg.appendChild(leafPath);
        }

        // Outer blossom positioning container (fixes translate clash with CSS bloom scale!)
        const blossomContainer = document.createElementNS("http://www.w3.org/2000/svg", "g");
        blossomContainer.setAttribute("transform", `translate(${endX}, ${endY})`);

        // Inner blossom bloom animation group
        const blossomGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
        blossomGroup.setAttribute("class", "flower-blossom");
        blossomGroup.style.transform = "scale(0)";
        
        const bloomDelay = initialDelay + 1.6;
        blossomGroup.style.animationDelay = `${bloomDelay}s`;

        // Draw flower blossom based on type
        if (isRose) {
            // Glowing crimson Rose 🌹 - Overlapping concentric spiral petals
            // Outer layer (6 petals, scaled larger)
            for (let p = 0; p < 6; p++) {
                const angle = (p * 360) / 6;
                const petal = document.createElementNS("http://www.w3.org/2000/svg", "path");
                petal.setAttribute("class", "flower-petal");
                petal.setAttribute("d", "M 0 0 C -24 -46, 24 -46, 0 0");
                petal.setAttribute("fill", "url(#rose-petal-grad)");
                petal.setAttribute("filter", "url(#magical-glow)");
                petal.style.transform = `rotate(${angle}deg) scale(1.3)`;
                blossomGroup.appendChild(petal);
            }
            // Middle layer (6 petals, rotated by 30deg to overlap gap)
            for (let p = 0; p < 6; p++) {
                const angle = (p * 360) / 6 + 30;
                const petal = document.createElementNS("http://www.w3.org/2000/svg", "path");
                petal.setAttribute("class", "flower-petal");
                petal.setAttribute("d", "M 0 0 C -20 -38, 20 -38, 0 0");
                petal.setAttribute("fill", "url(#rose-petal-grad)");
                petal.setAttribute("filter", "url(#soft-glow)");
                petal.style.transform = `rotate(${angle}deg) scale(1.0)`;
                blossomGroup.appendChild(petal);
            }
            // Inner layer (5 petals, rotated by 15deg, scaled smaller)
            for (let p = 0; p < 5; p++) {
                const angle = (p * 360) / 5 + 15;
                const petal = document.createElementNS("http://www.w3.org/2000/svg", "path");
                petal.setAttribute("class", "flower-petal");
                petal.setAttribute("d", "M 0 0 C -14 -28, 14 -28, 0 0");
                petal.setAttribute("fill", "url(#rose-petal-grad)");
                petal.style.transform = `rotate(${angle}deg) scale(0.7)`;
                blossomGroup.appendChild(petal);
            }
            // Velvet center rose bud
            const roseCenter = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            roseCenter.setAttribute("cx", "0");
            roseCenter.setAttribute("cy", "0");
            roseCenter.setAttribute("r", "8");
            roseCenter.setAttribute("fill", "#FF1E56");
            roseCenter.style.color = "#FF1E56";
            blossomGroup.appendChild(roseCenter);
        } else {
            // Glowing golden Sunflower 🌻 - Radiant double row pointed petals
            // Outer petal row (22 petals, scaled larger)
            const petalCount = 22;
            for (let p = 0; p < petalCount; p++) {
                const angle = (p * 360) / petalCount;
                const petal = document.createElementNS("http://www.w3.org/2000/svg", "path");
                petal.setAttribute("class", "flower-petal");
                petal.setAttribute("d", "M 0 0 Q -8 -28, 0 -52 Q 8 -28, 0 0");
                petal.setAttribute("fill", "url(#sunflower-petal-grad)");
                petal.setAttribute("filter", "url(#magical-glow)");
                petal.style.transform = `rotate(${angle}deg) scale(1.2)`;
                blossomGroup.appendChild(petal);
            }
            // Inner petal row (18 petals, offset by 10deg, scaled smaller)
            const innerCount = 18;
            for (let p = 0; p < innerCount; p++) {
                const angle = (p * 360) / innerCount + 10;
                const petal = document.createElementNS("http://www.w3.org/2000/svg", "path");
                petal.setAttribute("class", "flower-petal");
                petal.setAttribute("d", "M 0 0 Q -6 -22, 0 -42 Q 6 -22, 0 0");
                petal.setAttribute("fill", "url(#sunflower-petal-grad)");
                petal.style.transform = `rotate(${angle}deg) scale(0.9)`;
                blossomGroup.appendChild(petal);
            }
            // Seed center disc (large textured brown disc)
            const sunCenter = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            sunCenter.setAttribute("cx", "0");
            sunCenter.setAttribute("cy", "0");
            sunCenter.setAttribute("r", "20");
            sunCenter.setAttribute("fill", "url(#sunflower-center-grad)");
            sunCenter.setAttribute("stroke", "#FFA800");
            sunCenter.setAttribute("stroke-width", "1.5");
            blossomGroup.appendChild(sunCenter);

            // Ring textures
            const ring1 = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            ring1.setAttribute("cx", "0");
            ring1.setAttribute("cy", "0");
            ring1.setAttribute("r", "14");
            ring1.setAttribute("fill", "none");
            ring1.setAttribute("stroke", "#FFF244");
            ring1.setAttribute("stroke-width", "0.8");
            ring1.setAttribute("stroke-dasharray", "2 3");
            ring1.setAttribute("opacity", "0.7");
            blossomGroup.appendChild(ring1);

            const ring2 = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            ring2.setAttribute("cx", "0");
            ring2.setAttribute("cy", "0");
            ring2.setAttribute("r", "8");
            ring2.setAttribute("fill", "none");
            ring2.setAttribute("stroke", "#FFA800");
            ring2.setAttribute("stroke-width", "0.8");
            ring2.setAttribute("stroke-dasharray", "2 2");
            ring2.setAttribute("opacity", "0.6");
            blossomGroup.appendChild(ring2);
        }

        blossomContainer.appendChild(blossomGroup);
        svg.appendChild(blossomContainer);

        // Click interaction on rose or sunflower blossoms
        blossomGroup.addEventListener("click", (e) => {
            e.stopPropagation(); // Avoid triggering plant click
            
            // Sparkle bloom explosion!
            const rect = svg.getBoundingClientRect();
            const screenX = rect.left + (endX / baseWidth) * rect.width;
            const screenY = rect.top + (endY / stemLength) * rect.height;
            
            const burstColor = isRose ? "rgba(255, 30, 86, " : "rgba(255, 168, 0, ";
            spawnSparkleBurst(screenX, screenY, burstColor, 35);
            
            // Neon Heart Burst Spell! (Fills screen with 20 rising hearts)
            spawnRisingHearts(screenX, screenY);

            // Shift Space colors in sync!
            shiftSpaceNebulae();

            // Visual bounce scale feedback
            blossomGroup.style.transition = "transform 0.1s ease-out";
            blossomGroup.style.transform = "scale(1.35)";
            
            // Play magical chime spell chords (Jaduu spell!)
            playChimeSpell();

            setTimeout(() => {
                blossomGroup.style.transition = "transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
                blossomGroup.style.transform = "scale(1)";
            }, 150);

            // Open the custom mature/crazy/rare poetry modal after the animation!
            setTimeout(() => {
                openNoteLetter(isRose ? "rose-poetry" : "sunflower-poetry");
            }, 300);
        });

        flowersWrapper.appendChild(svg);

        // Trigger dynamic growing transition of stem
        setTimeout(() => {
            const pathElement = svg.querySelector(".flower-stem");
            if (pathElement) {
                const totalLength = pathElement.getTotalLength();
                pathElement.style.strokeDasharray = totalLength;
                pathElement.style.strokeDashoffset = totalLength;
                
                pathElement.getBoundingClientRect(); // Reflow
                
                pathElement.style.transition = `stroke-dashoffset ${2 + (targetHeight / 300)}s cubic-bezier(0.4, 0, 0.2, 1)`;
                pathElement.style.transitionDelay = `${initialDelay}s`;
                pathElement.style.strokeDashoffset = "0";
            }
        }, 50);

        return { id: flowerId, endX: endX, endY: endY, height: stemLength };
    }

    // High-level flower plant wrapper that stores percentage coordinates
    function plantFlower(xPercent, hPercent, themeId, initialDelay = 0) {
        const x = xPercent * canvasWidth;
        const h = hPercent * canvasHeight;
        
        createFlowerSVG(x, h, themeId, initialDelay);
        
        allPlantedFlowers.push({
            xPercent: xPercent,
            hPercent: hPercent,
            themeId: themeId
        });
    }

    // Plant automatic starter flowers
    function plantStarterGarden() {
        // Clear previous
        flowersWrapper.innerHTML = "";
        allPlantedFlowers = [];
        
        // Mobile-responsive starter garden density:
        // Plant 3 flowers on mobile screens (< 768px) and 5 on desktop to avoid crowding stems!
        const isMobile = canvasWidth < 768;
        const count = isMobile ? 3 : 5;
        const spacing = canvasWidth / count;
        
        const heights = isMobile ? [
            canvasHeight * 0.65,
            canvasHeight * 0.72,
            canvasHeight * 0.58
        ] : [
            canvasHeight * 0.62,
            canvasHeight * 0.74,
            canvasHeight * 0.68,
            canvasHeight * 0.80,
            canvasHeight * 0.58
        ];

        for (let i = 0; i < count; i++) {
            const x = spacing * (i + 0.5) + (Math.random() - 0.5) * (isMobile ? 15 : 30);
            const h = heights[i];
            
            const xPercent = x / canvasWidth;
            const hPercent = h / canvasHeight;
            
            // Sequentially delays growth to look gorgeous
            const delay = i * 0.45;
            
            plantFlower(xPercent, hPercent, i, delay);
        }
    }

    let plantedFlowerCount = 0;

    // Interactive screen tap planting
    window.addEventListener("click", (e) => {
        if (!isGardenActive) return;
        
        // Exclude UI panel elements and floating note buttons
        if (e.target.closest(".ui-panel") || e.target.closest(".floating-pill") || e.target.closest(".modal-overlay")) {
            return;
        }

        const clientX = e.clientX;
        const clientY = e.clientY;

        // Custom size based on click height (taller if clicked lower)
        const flowerHeight = canvasHeight - clientY + 50;
        
        // Clamp height range
        const finalHeight = Math.max(200, Math.min(flowerHeight, canvasHeight * 0.85));

        // Alternate Rose (0) and Sunflower (1)
        const themeIdx = plantedFlowerCount % 2;
        plantedFlowerCount++;
        
        const xPercent = clientX / canvasWidth;
        const hPercent = finalHeight / canvasHeight;

        const petalColor = themeIdx === 0 ? "rgba(255, 30, 86, " : "rgba(255, 168, 0, ";

        // Visual planting blast
        spawnSparkleBurst(clientX, canvasHeight - 20, petalColor + "0.6)", 15);
        spawnSparkleBurst(clientX, clientY, petalColor + "1.0)", 20);

        // Sound effect (ascending chimes)
        playAscendingGrowChord();

        // Create the SVG flower with percentage tracking
        plantFlower(xPercent, hPercent, themeIdx, 0);
    });

    // Capture cursor moves for drawing sparkling pollen trails
    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;

        if (isGardenActive && Math.random() < 0.22) {
            spawnParticle(e.clientX, e.clientY, null, 0.8);
        }
    });

    window.addEventListener("mouseleave", () => {
        mouse.active = false;
    });

    /* ==========================================================================
       Web Audio API Synthesizer (Crystal Chimes & Jaduu Spells)
       ========================================================================== */

    function initAudio() {
        if (audioCtx) return;
        
        // Create context
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    // High quality procedural chime tone generator
    function playChime(freq, duration, volume = 0.08) {
        if (!audioCtx || isMuted || audioCtx.state === 'suspended') return;

        try {
            // Nodes
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            const filter = audioCtx.createBiquadFilter();
            const delayNode = audioCtx.createDelay();
            const delayGain = audioCtx.createGain();

            // Setup Tone
            // Triangle waves sound pure, warm, and sweet like glass crystal keys
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

            // Setup Echo Reverb
            delayNode.delayTime.setValueAtTime(0.35, audioCtx.currentTime);
            delayGain.gain.setValueAtTime(0.4, audioCtx.currentTime); // Feedback volume

            // Filter out harsh high-ends for silky warm chimes
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1200, audioCtx.currentTime);

            // Envelope ADSR (Attack-Decay envelope)
            gain.gain.setValueAtTime(0, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(volume, audioCtx.currentTime + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

            // Audio Routing: osc -> filter -> gain -> destination
            // Loop delay: gain -> delay -> delayGain -> delay (feedback loop) -> gain
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(audioCtx.destination);

            // Connect echo delay line
            gain.connect(delayNode);
            delayNode.connect(delayGain);
            delayGain.connect(delayNode); // Feedback loop
            delayGain.connect(audioCtx.destination);

            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + duration + 0.5); // Allow echo tail
        } catch (error) {
            console.error("Audio Synthesis error: ", error);
        }
    }

    // Melodic Scheduling: background dreamy chimes playing in pentatonic chords
    function startAmbientSynthScheduler() {
        if (synthesizerInterval) clearInterval(synthesizerInterval);

        synthesizerInterval = setInterval(() => {
            if (isMuted || !isGardenActive) return;

            // Pick a random frequency from the romantic scale
            const noteIndex = Math.floor(Math.random() * romanticScale.length);
            const freq = romanticScale[noteIndex];
            
            // Random soft volume dynamics
            const vol = Math.random() * 0.05 + 0.04;
            const duration = Math.random() * 3 + 2;

            // Play background chime
            playChime(freq, duration, vol);

            // 35% chance to play a dual harmony note (third or fifth)
            if (Math.random() < 0.35) {
                const harmonyOffset = Math.random() > 0.5 ? 2 : 4; // third or fifth index
                const harmonyIdx = (noteIndex + harmonyOffset) % romanticScale.length;
                const harmonyFreq = romanticScale[harmonyIdx];
                
                setTimeout(() => {
                    playChime(harmonyFreq, duration * 0.8, vol * 0.7);
                }, Math.random() * 300 + 100);
            }
        }, Math.random() * 2000 + 1500); // Drifting romantic timing
    }

    // Rapid spell cascade sound effect (Jaduu Spell!)
    function playChimeSpell() {
        const spellScale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50]; // Rapid C5-C6 scale
        
        spellScale.forEach((freq, idx) => {
            setTimeout(() => {
                playChime(freq, 1.2, 0.07);
            }, idx * 65); // Quick cascade chime arpeggio
        });
    }

    // Play soft ascending scale on flower planting
    function playAscendingGrowChord() {
        const rootIndex = Math.floor(Math.random() * 4); // Root notes C4-G4
        const notes = [
            romanticScale[rootIndex],
            romanticScale[rootIndex + 2],
            romanticScale[rootIndex + 4]
        ];

        notes.forEach((freq, idx) => {
            setTimeout(() => {
                // Warmer triangle chimes
                playChime(freq, 1.5, 0.08);
            }, idx * 140);
        });
    }

    // Ambient Toggle (Mute/Unmute glass heart button)
    audioToggle.addEventListener("click", () => {
        isMuted = !isMuted;
        
        if (isMuted) {
            audioToggle.classList.remove("active");
            audioToggle.querySelector("i").className = "fa-solid fa-heart-broken";
            if (audioCtx && audioCtx.state === 'running') {
                audioCtx.suspend();
            }
        } else {
            audioToggle.classList.add("active");
            audioToggle.querySelector("i").className = "fa-solid fa-heart icon-pulse";
            if (audioCtx) {
                audioCtx.resume();
            }
        }
    });

    /* ==========================================================================
       Romantic Typewriter Notes & Modal Controls
       ========================================================================= */

    let typewriterTimer = null;

    function startTypewriter(text, element, speed = 35) {
        // Stop active intervals
        if (typewriterTimer) clearInterval(typewriterTimer);
        
        element.innerHTML = "";
        let charIndex = 0;

        typewriterTimer = setInterval(() => {
            if (charIndex < text.length) {
                const char = text.charAt(charIndex);
                
                // Typing text injection
                element.innerHTML += char;
                charIndex++;

                // Sound effect: very soft dynamic chime on typing random letters (simulates organic sound)
                if (char !== " " && char !== "\n" && Math.random() < 0.18) {
                    const typingFreq = 700 + Math.random() * 400;
                    playChime(typingFreq, 0.08, 0.008);
                }
            } else {
                clearInterval(typewriterTimer);
            }
        }, speed);
    }

    // Modal click listeners (hoisted function so it can be called from flower click handlers)
    function openNoteLetter(noteId) {
        const letterText = romanticLetters[noteId] || "";
        if (!letterText) return;

        // Visual fade-in modal
        letterModal.classList.remove("hidden");
        
        // Play magical click chime chords
        playChime(329.63, 1.5, 0.08); // E4
        setTimeout(() => playChime(440.00, 1.5, 0.07), 100); // A4
        setTimeout(() => playChime(659.25, 2.0, 0.06), 200); // E5

        // Shift background space nebulae colors in sync!
        shiftSpaceNebulae();

        // Run Typewriter
        startTypewriter(letterText, typewriterText, 35);
    }

    // Attach click listeners to all floating pills
    notesContainer.addEventListener("click", (e) => {
        const pill = e.target.closest(".floating-pill");
        if (!pill) return;

        const noteId = pill.getAttribute("data-note-id");
        openNoteLetter(noteId);
    });

    closeModalBtn.addEventListener("click", () => {
        letterModal.classList.add("hidden");
        if (typewriterTimer) clearInterval(typewriterTimer);
    });

    // Close on overlay backing click
    letterModal.addEventListener("click", (e) => {
        if (e.target === letterModal) {
            letterModal.classList.add("hidden");
            if (typewriterTimer) clearInterval(typewriterTimer);
        }
    });

    /* ==========================================================================
       App Initialization & Screen Controls
       ========================================================================== */

    // Opening overlay trigger
    enterBtn.addEventListener("click", () => {
        // Initialize Audio context (safeguards autoplay blocks)
        initAudio();
        if (audioCtx) {
            audioCtx.resume();
        }

        // Play welcome entry sound
        playChime(261.63, 2.5, 0.08); // C4
        setTimeout(() => playChime(392.00, 2.5, 0.07), 150); // G4
        setTimeout(() => playChime(523.25, 3.0, 0.06), 300); // C5
        setTimeout(() => playChime(659.25, 3.5, 0.05), 450); // E5
        setTimeout(() => playChime(880.00, 4.0, 0.04), 600); // A5

        // Fade overlay out
        welcomeOverlay.classList.add("fade-out");
        
        setTimeout(() => {
            welcomeOverlay.style.display = "none";
            gardenContainer.classList.remove("hidden");
            
            // Set states active
            isGardenActive = true;
            
            // Load and plant the garden
            plantStarterGarden();
            initFloatingPills();
            updateFloatingPillsPhysics();
            
            // Schedule the background chimes synthesizer
            startAmbientSynthScheduler();
        }, 1200);
    });

    // Handle screen resizes cleanly
    window.addEventListener("resize", () => {
        canvasWidth = window.innerWidth;
        canvasHeight = window.innerHeight;
        
        initCanvas();
        
        // Re-align float pills bounds
        if (isGardenActive) {
            initFloatingPills();
            
            // Smart percentage-based flower replanting!
            const previousFlowers = [...allPlantedFlowers];
            flowersWrapper.innerHTML = "";
            allPlantedFlowers = [];
            
            previousFlowers.forEach(f => {
                // Re-plant instantly with 0 growth delay during window resizes
                plantFlower(f.xPercent, f.hPercent, f.themeId, 0);
            });
        }
    });

    // Kickoff Starry Canvas
    initCanvas();
    animateSky();
});
