// Toggle Mobile Menu
const menuBtn = document.querySelector('.menu-btn');
const navLinks = document.querySelector('.nav-links');

if (menuBtn) {
    menuBtn.addEventListener('click', () => {
        navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
    });
}

// Background Animated Particles (كرات وجزيئات متحركة في الخلفية)
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let particlesArray = [];
const numberOfParticles = 55;

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedX = (Math.random() - 0.5) * 1.2;
        this.speedY = (Math.random() - 0.5) * 1.2;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x > canvas.width) this.x = 0;
        else if (this.x < 0) this.x = canvas.width;

        if (this.y > canvas.height) this.y = 0;
        else if (this.y < 0) this.y = canvas.height;
    }
    draw() {
        ctx.fillStyle = 'rgba(243, 156, 18, 0.7)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function initParticles() {
    particlesArray = [];
    for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
    }
}
initParticles();

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();

        // Connect particles with lines if they are close
        for (let j = i; j < particlesArray.length; j++) {
            const dx = particlesArray[i].x - particlesArray[j].x;
            const dy = particlesArray[i].y - particlesArray[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 110) {
                ctx.strokeStyle = `rgba(243, 156, 18, ${0.15 - distance / 700})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
                ctx.stroke();
            }
        }
    }
    requestAnimationFrame(animateParticles);
}
animateParticles();

// Scroll Reveal Animation (ظهور الأقسام بسلاسة عند النزول)
const observerOptions = {
    threshold: 0.12
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('show-animation');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.service-card, .portfolio-item, .about-text, .contact-grid').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
    el.style.transition = 'all 0.9s cubic-bezier(0.16, 1, 0.3, 1)';
    observer.observe(el);
});

const styleSheet = document.createElement("style");
styleSheet.type = "text/css";
styleSheet.innerText = `
    .show-animation {
        opacity: 1 !important;
        transform: translateY(0) !important;
    }
`;
document.head.appendChild(styleSheet);

// Interactive Contact Form Handling (Supabase)
const SUPABASE_URL = "https://tsquhzsgqrzdusospdal.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRzcXVoenNncXJ6ZHVzb3NwZGFsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMTY1MTMsImV4cCI6MjExMjc5MjUxM30.tye03RaQ-jTRk_i1C7rmxG2YGyUBLda73T1z82wP61g";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const contactForm = document.getElementById('form');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = contactForm.querySelector('input[type="text"]')?.value.trim() || '';
    const email = contactForm.querySelector('input[type="email"]')?.value.trim() || '';
    const messages = contactForm.querySelector('textarea')?.value.trim() || '';

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerText;
    submitBtn.innerText = 'Sending... ⏳';
    submitBtn.style.background = '#27ae60';
    submitBtn.disabled = true;

    const { error } = await supabaseClient
  .from('messages')
  .insert([{ name, email, messages }]);

submitBtn.disabled = false;

if (error) {
  console.error('Supabase error:', error);
  alert('حصل خطأ أثناء إرسال الرسالة، جرب مرة أخرى');
  submitBtn.innerText = originalText;
  submitBtn.style.background = '';
  return;
}

try {
  await emailjs.send('service_48xw7qs', 'template_wgbgtol', {
    name: name,
    email: email,
    message: messages,
    title: 'Portfolio Contact Message',
  });
} catch (mailError) {
  console.error('EmailJS error:', mailError);
}

alert(`Thank you, ${name}! Your message has been sent successfully. I will get back to you soon.`);
contactForm.reset();
submitBtn.innerText = originalText;
submitBtn.style.background = '';
  });
}