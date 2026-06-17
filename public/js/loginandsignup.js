const canvas = document.getElementById('fireCanvas');
const ctx = canvas.getContext('2d');

// Initialize canvas size
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Fire particle array
let particles = [];

// Particle class
class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 10 + 5; // Random size for particles
    this.speedX = Math.random() * 2 - 1; // Random speed in x direction
    this.speedY = Math.random() * -2 - 1; // Random speed in y direction
    this.color = 'rgba(255, 255, 255, 1)'; // White color
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.size *= 0.95; // Fade out effect
  }

  draw() {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Animation loop
function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach((particle, index) => {
    particle.update();
    particle.draw();
    if (particle.size <= 0.5) {
      particles.splice(index, 1); // Remove particle when too small
    }
  });
  requestAnimationFrame(animate);
}

// Mouse move event listener
window.addEventListener('mousemove', function(e) {
  const x = e.x;
  const y = e.y;
  const fireParticles = 10; // Number of particles to create on mouse move
  for (let i = 0; i < fireParticles; i++) {
    particles.push(new Particle(x, y));
  }
});

// Start the animation
animate();

// Event listeners for login and sign up 
document.getElementById('Login').addEventListener('click', function() {
  document.getElementById('mainMenu').style.display = 'none'; // Hide main menu
  document.getElementById('loginGroup').style.display = 'flex'; // Show login inputs
});

document.getElementById('SignUp').addEventListener('click', function() {
  document.getElementById('mainMenu').style.display = 'none'; // Hide main menu
  document.getElementById('signupGroup').style.display = 'flex'; // Show sign-up inputs
});

// Example submit handler for the login form
document.getElementById('submitLogin').addEventListener('click', async function() {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  // Check if fields are filled
  if (!email || !password) {
    alert('Please fill in all fields.');
    return;
  }

  // Handle login logic with email and password
  console.log('Logging in with', email, password);
  
  // Send login data to backend
  const response = await fetch('/signin', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const result = await response.json();
  alert(result.message);
  if (result.success) {
    window.location.href = '/matchingsetup'; // Changed here to redirect to /matchingsetup
  }
});

// Example submit handler for the signup form
const allowedEmailProviders = [
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'icloud.com',
  'mail.com',
  'aol.com',
  'zoho.com',
  'yandex.com',
  'best.com',
  'gmx.com'
];

// Function to validate email provider
function validateEmail(email) {
  const emailParts = email.split('@');
  if (emailParts.length !== 2) {
      return false; // Invalid email format
  }
  const domain = emailParts[1].toLowerCase(); // Get domain
  return allowedEmailProviders.includes(domain); // Check if it's an allowed provider
}

// Example submit handler for the signup form
document.getElementById('submitSignup').addEventListener('click', async function() {
  const firstName = document.getElementById('firstName').value;
  const lastName = document.getElementById('lastName').value;
  const signupEmail = document.getElementById('signupEmail').value;
  const signupPassword = document.getElementById('signupPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const age = document.getElementById('age').value; // Get the selected age
  const signupPhone = document.getElementById('signupPhone').value;
  const signupUsername = document.getElementById('signupUsername').value;

  // Validate email provider
  if (!validateEmail(signupEmail)) {
      alert('Please use a valid email address with one of the following providers: ' + allowedEmailProviders.join(', '));
      return; // Stop processing if email is invalid
  }


  // Check if all fields are filled
  if (!firstName || !lastName || !signupEmail || !signupPassword || !confirmPassword || !age || !signupPhone || !signupUsername) {
    alert('Please fill in all fields.');
    return;
  }

  if (signupPassword === confirmPassword) {
    // Send signup data to backend
    const response = await fetch('/signup', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ firstName, lastName, signupEmail, signupPassword, age, signupPhone, signupUsername }),
    });

    const result = await response.json();
    alert(result.message);
    if (response.ok) {
      // Redirect to the user profile page
      window.location.href = result.redirectUrl; // Corrected here
    }
  } else {
    alert('Passwords do not match!');
  }
});

// Function to display the warning message and change the background color
function parentalconsent() {
  document.getElementById('mainMenu').style.display = 'none'; // Hide main menu
  document.getElementById('signupGroup').style.display = 'none';

  const warningMessage2 = document.getElementById('warningMessage2');
  warningMessage2.classList.remove('hidden');
}

function showWarning() {
  document.body.style.animation = 'flashingBackground 0.5s infinite'; // Apply flashing background animation
  document.getElementById('mainMenu').style.display = 'none'; // Hide main menu
  document.getElementById('signupGroup').style.display = 'none'; // Hide signup inputs
  
  // Show warning message
  const warningMessage = document.getElementById('warningMessage');
  warningMessage.classList.remove('hidden');
}

document.addEventListener('keydown', function(event) {
  // Check if the key pressed is 'S' and if the 'Control' key is held down
  if (event.ctrlKey && (event.key === 's' || event.keyCode === 83)) {
      // Prevent the default action (saving the page)
      event.preventDefault();
      alert('Saving this page is disabled.');
  }
});