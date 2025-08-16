// ===== THEME TOGGLE =====
const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('theme');
if (savedTheme) root.setAttribute('data-theme', savedTheme);
themeToggle.addEventListener('click', () => {
  const isLight = root.getAttribute('data-theme') === 'light';
  const next = isLight ? 'dark' : 'light';
  root.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  
  // Add animation class
  themeToggle.classList.add('spin');
  setTimeout(() => themeToggle.classList.remove('spin'), 500);
});

// ===== MOBILE MENU =====
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
menuToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-label', navLinks.classList.contains('open') ? 'Close menu' : 'Open menu');
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

// ===== ACTIVE LINK ON SCROLL =====
const sections = document.querySelectorAll('main section[id]');
const navAnchors = document.querySelectorAll('nav a');
const setActive = () => {
  let current = 'home';
  sections.forEach(sec => {
    const rect = sec.getBoundingClientRect();
    if (rect.top <= 120 && rect.bottom >= 120) current = sec.id;
  });
  navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${current}`));
};
window.addEventListener('scroll', setActive);
window.addEventListener('load', setActive);

// ===== HEADER SCROLL EFFECT =====
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
});

// ===== SCROLL REVEAL =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('show');
      
      // Add pulse animation to work cards when they appear
      if (e.target.classList.contains('work-card')) {
        e.target.classList.add('pulse-once');
        setTimeout(() => e.target.classList.remove('pulse-once'), 1000);
      }
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ===== EXPERIENCE YEARS (dynamic) =====
const startYear = 2022; // change as needed
const currentYear = new Date().getFullYear();
const xpYears = document.getElementById('xpYears');
const years = Math.max(1, currentYear - startYear);
xpYears.textContent = years + '+';
document.getElementById('year').textContent = currentYear;

// Animate the experience number
function animateValue(id, start, end, duration) {
  const obj = document.getElementById(id);
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    obj.innerHTML = Math.floor(progress * (end - start) + start) + '+';
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}
// Trigger when experience section is visible
const xpObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateValue('xpYears', 0, years, 1000);
      xpObserver.unobserve(entry.target);
    }
  });
});
xpObserver.observe(document.querySelector('.hero-stats'));

// ===== WORK FILTER =====
const filterButtons = document.querySelectorAll('.filters button');
const workCards = document.querySelectorAll('.work-card');
filterButtons.forEach(btn => btn.addEventListener('click', () => {
  filterButtons.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const type = btn.dataset.filter;
  
  // Animate out
  workCards.forEach(card => {
    if (type !== 'all' && card.dataset.type !== type) {
      card.style.opacity = '0';
      card.style.transform = 'scale(0.9)';
      setTimeout(() => {
        card.style.display = 'none';
      }, 300);
    }
  });
  
  // Animate in
  setTimeout(() => {
    workCards.forEach(card => {
      if (type === 'all' || card.dataset.type === type) {
        card.style.display = 'flex';
        setTimeout(() => {
          card.style.opacity = '1';
          card.style.transform = 'scale(1)';
        }, 50);
      }
    });
  }, 300);
}));

// ===== EMAILJS INTEGRATION =====
document.addEventListener('DOMContentLoaded', function() {
    // Initialize EmailJS with your User ID
    emailjs.init("zq6zvs2C9c2yHITJn"); // REPLACE WITH YOUR ACTUAL USER ID
    
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    const formHint = document.getElementById('formHint');
    const submitBtn = document.getElementById('submitBtn');
    
    // Add hidden input for contact_number if not present
    if (!document.getElementById('contact_number')) {
      const hiddenInput = document.createElement('input');
      hiddenInput.type = 'hidden';
      hiddenInput.name = 'contact_number';
      hiddenInput.id = 'contact_number';
      contactForm.appendChild(hiddenInput);
    }
  
    if (contactForm) {
      contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validate form
        if (!contactForm.from_name.value || !contactForm.from_email.value || !contactForm.message.value) {
          showError('Please fill in all required fields.');
          return;
        }
        
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.from_email.value)) {
          showError('Please enter a valid email address.');
          return;
        }
        
        // Change button to loading state
        submitBtn.classList.add('sending');
        submitBtn.disabled = true;
        
        // Generate a random contact number (required by EmailJS)
        contactForm.contact_number.value = Math.random() * 100000 | 0;
        
        // Send the email
        emailjs.sendForm(
          "service_ai3yhm1", // REPLACE WITH YOUR SERVICE ID
          "template_3t1ir5z", // REPLACE WITH YOUR TEMPLATE ID
          contactForm
        )
        .then(function() {
          // Success message
          formStatus.textContent = 'Message sent successfully!';
          formStatus.className = 'form-status success';
          formHint.textContent = '';
          contactForm.reset();
        }, function(error) {
          // Error message
          console.error('Full EmailJS Error:', error);
          showError('Failed to send message. Error: ' + error.status + ' - ' + error.text);
        })
        .finally(() => {
          submitBtn.classList.remove('sending');
          submitBtn.disabled = false;
        });
      });
      
      function showError(message) {
        formStatus.textContent = message;
        formStatus.className = 'form-status error';
        formHint.textContent = '';
        formStatus.classList.add('shake');
        setTimeout(() => formStatus.classList.remove('shake'), 500);
      }
    }
  });

// ===== ADDITIONAL ANIMATIONS =====
// Add pulse-once animation for work cards
const style = document.createElement('style');
style.textContent = `
  @keyframes pulse-once {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }
  .pulse-once { animation: pulse-once 1s ease; }
`;
document.head.appendChild(style);