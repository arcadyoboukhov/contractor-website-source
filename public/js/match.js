console.log("match.js run!!!")
async function checkLoginStatus() {
    try {
      const response = await fetch('/isLoggedIn', {
        method: 'GET',
        credentials: 'include' // This allows cookies to be sent with the request
      });
  
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
  
      const data = await response.json();
  
      if (!data.loggedIn) {
        // Redirect to login and signup page if not logged in
        window.location.href = '/loginandsignup';
      }
  
      return data.loggedIn;
    } catch (error) {
      console.error('Error checking login status:', error);
      // Redirect to login and signup page if there's an error
      window.location.href = '/loginandsignup';
      return false; // Default to not logged in on error
    }
  }
  checkLoginStatus();



  // Disable Ctrl + S / Cmd + S
  document.addEventListener('keydown', function(event) {
    // Check if 'S' key is pressed along with 'Control' or 'Meta' (Command on macOS)
    if ((event.ctrlKey || event.metaKey) && event.key === 's') {
      event.preventDefault(); // Prevent the default save action
      console.log('Save action disabled.'); // Optional: log to console
    }
  });


  let isMobile = false;
if (/Mobi|Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WebOS/i.test(navigator.userAgent)) {
isMobile = true;
}

console.log("Is mobile:", isMobile);

if (isMobile) {
const fullscreenRectangle = document.getElementById('fullscreenRectangle');
if (fullscreenRectangle) {
  fullscreenRectangle.classList.remove('fullscreen-hidden');
  fullscreenRectangle.classList.add('fullscreen-visible'); // Ensure it's visible
  fullscreenRectangle.style.display = 'flex'; // Explicitly set display to flex
}

const closeButton = document.getElementById('closeButton');
closeButton.addEventListener('click', function() {
  fullscreenRectangle.classList.add('fullscreen-hidden');
  window.location.href = "/account";
});
}




const optionsSelect = document.getElementById('options');
let blinkInterval;

// Function to check the currently selected option
function updateSelectColor() {
if (optionsSelect.value === 'default') {
  // Start blinking if the value is default
  startBlinking();
} else {
  // Stop blinking and reset to original color
  stopBlinking();
  optionsSelect.style.backgroundColor = 'rgba(32, 32, 64, 0.516)'; // Original color
}
}

// Function to start blinking
function startBlinking() {
if (!blinkInterval) { // Prevent multiple intervals
  blinkInterval = setInterval(() => {
    optionsSelect.style.backgroundColor = optionsSelect.style.backgroundColor === 'red' ? 
                                           'rgba(32, 32, 64, 0.516)' : 'red';
  }, 500); // Blink every 500 ms
}
}

// Function to stop blinking
function stopBlinking() {
clearInterval(blinkInterval);
blinkInterval = null;
}

// Initialize the select color when the page loads
updateSelectColor();


// Listen for changes to the select
optionsSelect.addEventListener('change', updateSelectColor);

  // ACE Editor configuration
  const editor = ace.edit("editor"); // Initialize editor
  editor.setTheme("ace/theme/monokai"); // Set theme

  // Function to update ACE Editor mode based on selected language
  function updateEditorMode() {
    const selectedLanguage = document.getElementById('options').value;
    if (selectedLanguage !== 'default') {
      editor.session.setMode("ace/mode/" + selectedLanguage);
    } else {
      editor.session.setMode("ace/mode/text"); // Default mode
    }
  }
  
  // Event listener for language selection
  document.getElementById('options').addEventListener('change', updateEditorMode);

  // Initialize the editor mode on page load
  updateEditorMode();


  