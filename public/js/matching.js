async function checkLoginStatus() {
    try {
        const response = await fetch('/isLoggedIn', {
            method: 'GET',
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const data = await response.json();

        if (!data.loggedIn) {
            window.location.href = '/loginandsignup';
            return;
        }

        const currentUsername = '<%= user.username %>';
        const urlParts = window.location.pathname.split('/');
        const usernameInUrl = urlParts[urlParts.length - 1];

        // Check if the user has an order
        const roleResponse = await fetch('/api/checkOrders', {
            method: 'GET',
            credentials: 'include'
        });

        if (!roleResponse.ok) {
            throw new Error('Failed to check orders');
        }

        const orderData = await roleResponse.json();

        // Check the user's role
        const userRole = data.userRole; // Assuming you set this in your session

        if (userRole === 'client' && !orderData.hasOrders) {
            window.location.href = '/matchingsetup';
        }
        // If the user is a contractor or has orders, do nothing (allow normal page behavior)

    } catch (error) {
        console.error('Error checking login status:', error);
        window.location.href = '/loginandsignup';
    }
}

checkLoginStatus();


let dotCount = 0;
const maxDots = 3;

function animateDots() {
    const dotsElement = document.getElementById('dots');
    dotCount = (dotCount + 1) % (maxDots + 1);
    dotsElement.textContent = '.'.repeat(dotCount);
}

// Call this function every 500 milliseconds
setInterval(animateDots, 500);


window.addEventListener('beforeunload', function (event) {
    // Prepare the data you want to send for deactivating the user
    const deactivateData = {
        // include any required data here, if applicable
    };

    // Use navigator.sendBeacon to ensure the data is sent before the page unloads
    const deactivateUrl = '/api/user/deactivate'; // Your deactivate endpoint
    const deactivateBlob = new Blob([JSON.stringify(deactivateData)], { type: 'application/json' });

    // Send the deactivate request
    navigator.sendBeacon(deactivateUrl, deactivateBlob);

    // Prepare the data you want to send for orders timeout
    const timeoutData = {
        // include any required data here
    };

    const timeoutUrl = '/api/orders/timeout'; // Your orders timeout endpoint
    const timeoutBlob = new Blob([JSON.stringify(timeoutData)], { type: 'application/json' });

    // Send the timeout request
    navigator.sendBeacon(timeoutUrl, timeoutBlob);
});




const card = document.getElementById('card');
let isDragging = false;
let initialX, initialY, currentX, currentY;

// Define the allowed positions (relative to the center)
const positions = [
    { left: '50%', top: '50%' }, // center
    { left: 'calc(50% - 100px)', top: '50%' }, // left
    { left: 'calc(50% + 100px)', top: '50%' }, // right
    { left: '50%', top: 'calc(50% - 100px)' }, // up
    { left: '50%', top: 'calc(50% + 100px)' }  // down
];

let currentPositionIndex = 0; // Start at the center

card.addEventListener('mousedown', (e) => {
    isDragging = true;
    initialX = e.clientX;
    initialY = e.clientY;
    card.style.transition = 'none'; // Disable transition during dragging
});

document.addEventListener('mouseup', (e) => {
    if (isDragging) {
        isDragging = false;
        card.style.transition = ''; // Re-enable transition

        // Determine which position to snap to based on the drag direction
        const movedDistanceX = e.clientX - initialX;
        const movedDistanceY = e.clientY - initialY;

        // Snap to the closest position
        if (Math.abs(movedDistanceX) > Math.abs(movedDistanceY)) {
            if (movedDistanceX > 10) {
                // Move right
                currentPositionIndex = 2; // right
            } else if (movedDistanceX < -10) {
                // Move left
                currentPositionIndex = 1; // left
            } else {
                currentPositionIndex = 0; // center
            }
        } else {
            if (movedDistanceY > 10) {
                // Move down
                currentPositionIndex = 4; // down
            } else if (movedDistanceY < -10) {
                // Move up
                currentPositionIndex = 3; // up
            } else {
                currentPositionIndex = 0; // center
            }
        }

        // Set the card's position based on the current index
        const newPosition = positions[currentPositionIndex];
        card.style.left = newPosition.left;
        card.style.top = newPosition.top;

        // Call direction-specific functions
        switch (currentPositionIndex) {
            case 1:
                left();
                break;
            case 2:
                right();
                break;
            case 3:
                up();
                break;
            case 4:
                down();
                break;
            default:
                break;
        }

        // Reset back to center after a delay
        currentPositionIndex = 0; // Reset to center
        const resetPosition = positions[currentPositionIndex];
        card.style.left = resetPosition.left;
        card.style.top = resetPosition.top;
    }
});

document.addEventListener('mousemove', (e) => {
    if (isDragging) {
        e.preventDefault(); // Prevent text selection
        currentX = e.clientX;
        currentY = e.clientY;

        // Update card position dynamically (if desired)
        card.style.left = `${currentX}px`;
        card.style.top = `${currentY}px`;
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const card = document.getElementById('card');
    if (card) {
        card.classList.add('glow-default');
    }
});
function right() {
    // Existing glow effect and sound
    card.classList.remove('glow-default');
    card.classList.add('glow-green');
    setTimeout(() => {
        card.classList.remove('glow-green');
    }, 250);
    card.classList.add('glow-default');
    playSound2();

    // Send the acceptance to the server
    sendDecisionToServer('accept');

    

}

function left() {
    // Existing glow effect and sound
    card.classList.remove('glow-default');
    card.classList.add('glow-red');
    setTimeout(() => {
        card.classList.remove('glow-red');
    }, 250);
    playSound();
    
    // Send the decline to the server
    sendDecisionToServer('decline');
    location.reload(true);
}

function down() {
    card.classList.remove('glow-default');
    if (card) {
        card.classList.add('glow-white'); // Add the class
        setTimeout(() => {
            card.classList.remove('glow-white'); // Remove the class after 0.25 seconds
        }, 250);
    }
    card.classList.add('glow-default');
    
}

function up() {
    
    card.classList.remove('glow-default');
    if (card) {
        card.classList.add('glow-white'); // Add the class
        setTimeout(() => {
            card.classList.remove('glow-white'); // Remove the class after 0.25 seconds
        }, 250);
    }
    card.classList.add('glow-default');
    
}


function showMatchCard(clientName, contractorName) {
    // Get the card element and name element
    const card = document.getElementById("card");
    const nameElement = document.getElementById("name");
    
    // Determine who is the contractor and who is the client
    const currentUserRole = getCurrentUserRole(); // Function to determine the current user's role (client or contractor)
    
    // Set the name based on the user's role
    if (currentUserRole === "contractor") {
        // If the current user is a contractor, show the client's name
        nameElement.innerText = `Your match is: ${clientName || 'Unknown Client'}`;
    } else if (currentUserRole === "client") {
        // If the current user is a client, show the contractor's name
        nameElement.innerText = `Your match is: ${contractorName || 'Unknown Contractor'}`;
    } else {
        // Handle unexpected roles
        nameElement.innerText = "You have no active matches.";
    }

    // Show the card
    card.style.visibility = 'visible';
    card.style.opacity = 1; // Make it visible
}


function changeBackground(color, redirect) {
    const originalColor = document.body.style.backgroundColor;
    document.body.style.backgroundColor = color;
    setTimeout(() => {
        document.body.style.backgroundColor = originalColor;
        if (redirect) {
            window.location.href = redirect;
        }
    }, 250);
}

document.addEventListener('keydown', function(event) {
    // Check if the key pressed is 'S' and if the 'Control' key is held down
    if (event.ctrlKey && (event.key === 's' || event.keyCode === 83)) {
        // Prevent the default action (saving the page)
        event.preventDefault();
        alert('Saving this page is disabled.');
    }
});

function playSound() {
    const audio = document.getElementById('button-sound');
    audio.currentTime = 0; // Rewind to the start
    audio.play();
}
function playSound2() {
    const audio = document.getElementById('button2-sound');
    audio.currentTime = 0; // Rewind to the start
    audio.play();
}