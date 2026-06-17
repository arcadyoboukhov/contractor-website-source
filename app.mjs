import { WebSocketServer } from 'ws';
import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import portfinder from 'portfinder';
import { fileURLToPath } from 'url';
import https from 'https';
import fs from 'fs';
import os from 'os';
import session from 'express-session';
import MySQLStore from 'express-mysql-session';
import cors from 'cors';
import mysql from 'mysql2'; 
import bcrypt from 'bcrypt';
import { createClient } from 'redis';
import mongoose from 'mongoose';
import MongoStore from 'connect-mongo';
import cookieParser from 'cookie-parser';

// Load environment variables from .env file
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename); 

const app = express();
app.use(cors());

const SQL_USERL = process.env.SQL_USERL;
const SQL_PASS = process.env.SQL_PASS;


const db = mysql.createPool({
    connectionLimit: 10000,
    host: '127.0.0.1', // Use IPv4 instead of localhost
    user: SQL_USERL,
    password: SQL_PASS,
    database: 'user_accounts_contract'
});




// Middleware to parse form data and JSON bodies
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(path.join(path.resolve(), 'public'))); 

// Set the view engine to EJS
app.set('view engine', 'ejs');


// Middleware to check if user is logged in
function isAuthenticated(req, res, next) {
    if (req.session.userId) {
        return next(); // User is authenticated, proceed to the next middleware/route handler
    }
    // Redirect to loginandsignup if not authenticated
    res.redirect('/loginandsignup'); // Change this line for redirection
}


// Create a MongoDB store
const store = new MongoStore({
    mongoUrl: process.env.MONGODB_URI || 'mongodb://localhost:27017/user_sessions_contact',
    collection: 'sessions'
});

// Catch errors
store.on('error', function(error) {
    console.log(error);
});

// Configure session management with MongoDB store
app.use(session({
    secret: process.env.SESSION_SECRET || 'default_strong_secret',
    resave: false,
    saveUninitialized: true,
    store: store,
    cookie: {
        secure: true,
        httpOnly: true,
        sameSite: 'None'
    }
}));



// Routes
app.get('/', (req, res) => {
  res.render('pages/index');
});

// // Platform routes
// app.get('/platform', (req, res) => {
//   res.render('pages/platform');
// });

// AI Capabilities route
app.get('/ai', (req, res) => {
  res.render('pages/ai');
});

// Software route
app.get('/software', (req, res) => {
  res.render('pages/software');
});

// Plans & Pricing route
app.get('/plans', (req, res) => {
  res.render('pages/plans');
});

// Solutions routes (legacy, kept for backward compatibility)
app.get('/solutions', (req, res) => {
  res.render('pages/solutions');
});

app.get('/solutions/operations', (req, res) => {
  res.render('pages/solutions');
});

app.get('/solutions/delivery', (req, res) => {
  res.render('pages/solutions');
});

app.get('/solutions/workforce-planning', (req, res) => {
  res.render('pages/solutions');
});

// How It Works route (legacy)
app.get('/how-it-works', (req, res) => {
  res.render('pages/how-it-works');
});

// // Trust & Privacy route
// app.get('/trust', (req, res) => {
//   res.render('pages/trust');
// });

// Resources route
// app.get('/resources', (req, res) => {
//   res.render('pages/resources');
// });

// Company routes
app.get('/company', (req, res) => {
  res.render('pages/company');
});

// Request Demo route
app.get('/request-demo', (req, res) => {
  res.render('pages/request-demo');
});

// Privacy and Terms pages (basic templates)
app.get('/privacy', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Privacy Policy | Ecliptous</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 800px; margin: 0 auto; padding: 60px 20px; }
        h1 { color: #667eea; }
      </style>
    </head>
    <body>
      <h1>Privacy Policy</h1>
      <p>Privacy policy content goes here. This is a placeholder.</p>
    </body>
    </html>
  `);
});

app.get('/terms', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Terms of Service | Ecliptous</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 800px; margin: 0 auto; padding: 60px 20px; }
        h1 { color: #667eea; }
      </style>
    </head>
    <body>
      <h1>Terms of Service</h1>
      <p>Terms of service content goes here. This is a placeholder.</p>
    </body>
    </html>
  `);
});


app.use(cors({
    origin: 'localhost:8085', // Replace with your frontend's origin
    credentials: true,
}));

app.post('/api/orders', isAuthenticated, (req, res) => {
    const { languageFrameworkSoftware, errorOrFeatureToImplement} = req.body;
    const userId = req.session.userId;

    console.log('Request body:', req.body);

    // Get a connection from the pool
    db.getConnection((err, connection) => {
        if (err) {
            console.error('Error getting connection from pool:', err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }

        // Start a database transaction
        connection.beginTransaction(err => {
            if (err) {
                console.error('Transaction error:', err);
                connection.release(); // Release the connection back to the pool
                return res.status(500).json({ message: 'Internal Server Error' });
            }

            // Set any existing active orders to timeout
            connection.query('UPDATE orders SET time_out = 1 WHERE user_id = ? AND time_out = 0', [userId], (err) => {
                if (err) {
                    console.error('Database error during update:', err);
                    return connection.rollback(() => {
                        connection.release();
                        res.status(500).json({ message: 'Internal Server Error' });
                    });
                }

                // Now insert the new order with time_out = 0
                connection.query('INSERT INTO orders (user_id, language_framework_software, error_or_feature_to_implement, time_out) VALUES (?, ?, ?, ?)', 
                [userId, languageFrameworkSoftware, errorOrFeatureToImplement, 0], (err, results) => {
                    if (err) {
                        console.error('Database error during insert:', err);
                        return connection.rollback(() => {
                            connection.release();
                            res.status(500).json({ message: 'Internal Server Error' });
                        });
                    }

                    console.log('Order created with ID:', results.insertId);
                    
                    // Commit the transaction
                    connection.commit(err => {
                        if (err) {
                            console.error('Transaction commit error:', err);
                            return connection.rollback(() => {
                                connection.release();
                                res.status(500).json({ message: 'Internal Server Error' });
                            });
                        }

                        connection.release(); // Release the connection back to the pool
                        res.status(201).json({ message: 'Order created successfully.' });
                    });
                });
            });
        });
    });
});

app.get('/api/orders/userid/:userId', isAuthenticated, (req, res) => {
    const userId = req.params.userId;

    console.log('Fetching the newest order for userId:', userId);

    // Get a connection from the pool
    db.getConnection((err, connection) => {
        if (err) {
            console.error('Error getting connection from pool:', err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }

        // Query to get the newest order for the user, ordered by created_at in descending order and limiting to 1
        connection.query('SELECT language_framework_software, error_or_feature_to_implement, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 1', [userId], (err, results) => {
            if (err) {
                console.error('Database error during query:', err);
                connection.release(); // Release the connection back to the pool
                return res.status(500).json({ message: 'Internal Server Error' });
            }

            connection.release(); // Release the connection back to the pool
            
            if (results.length === 0) {
                return res.status(404).json({ message: 'No orders found for this user.' });
            }

            // Return the retrieved newest order
            res.status(200).json({ newestOrder: results[0] });
        });
    });
});





app.post('/api/orders/timeout', isAuthenticated, (req, res) => {
    const userId = req.session.userId;

    // Set time_out to 1 for the user's active orders
    db.query('UPDATE orders SET time_out = 1 WHERE user_id = ? AND time_out = 0', [userId], () => {
        // No error checking as per your request
        res.status(200).json({ message: 'Order timeout updated successfully.' });
    });
});

























// Define arrays for clients and contractors
var clientsList = [];
var contractorsList = [];
var matchesList = []; // Array to hold matches
var agree = [];
var agreeSecondContract = [];
var web_sock_match = new Map(); // used for ws



// Function to set all contractors as unavailable on server start
function setContractorsUnavailable() {
    db.query('UPDATE users SET is_available = 0 WHERE user_role = "contractor"', (err, results) => {
        if (err) {
            console.error('Error updating contractors availability:', err);
        } else {
            console.log('All contractors set to unavailable.');
        }
    });
}

setContractorsUnavailable();

function timeOutResetSQL() {
    db.query('UPDATE orders SET time_out = 1', (err, results) => {
        if (err) {
            console.error('Error updating timeout to 1:', err);
        } else {
            console.log('All orders removed.');
        }
    });
}
timeOutResetSQL();
 
// Function to update client and contractor lists
function updateUserLists() {
    console.log(clientsList, contractorsList);
    db.query('SELECT DISTINCT user_id FROM orders WHERE time_out = 0', (err, clientResults) => {
        if (err) {
            console.error('Error fetching clients:', err);
            return;
        }
        const activeClients = clientResults.map(row => row.user_id);
        
        // Update clientsList
        clientsList.length = 0; // Clear the current list
        clientsList.push(...activeClients); // Update with new active clients

        // Get available contractors (is_available = 1)
        db.query('SELECT id FROM users WHERE is_available = 1 AND user_role = "contractor"', (err, contractorResults) => {
            if (err) {
                console.error('Error fetching contractors:', err);
                return;
            }
            const availableContractors = contractorResults.map(row => row.id);
            
            // Update contractorsList
            contractorsList.length = 0; // Clear the current list
            contractorsList.push(...availableContractors); // Update with new available contractors

            // Match clients with contractors
            matchClientsWithContractors();
        });
    });
}

// Function to get the username by user ID
function getUserName(userId) {
    return new Promise((resolve, reject) => {
        db.query('SELECT username FROM users WHERE id = ?', [userId], (err, results) => {
            if (err) {
                console.error('Error fetching username:', err);
                return reject(err);
            }
            if (results.length > 0) {
                resolve(results[0].username);
            } else {
                resolve(null); // User not found
            }
        });
    });
}
async function matchClientsWithContractors() {
    // Only create matches for unmatched clients and contractors
    for (const client of clientsList) {
        for (const contractor of contractorsList) {
            // Check if this client and contractor have already been matched
            const existingMatch = matchesList.find(match => 
                (match.clientId === client && match.contractorId === contractor) ||
                (match.clientId === contractor && match.contractorId === client)
            );

            if (!existingMatch) {
                const match = {
                    matchId: `${client}-${contractor}-${new Date().getTime()}`, // Unique identifier
                    clientId: client,
                    contractorId: contractor,
                    matchedAt: new Date()
                };

                try {
                    const clientName = await getUserName(client);
                    const contractorName = await getUserName(contractor);

                    match.clientName = clientName;
                    match.contractorName = contractorName;

                    // Add match to the matches list
                    matchesList.push(match);

                    // Remove matched client and contractor from their respective lists
                    clientsList = clientsList.filter(c => c !== client);
                    contractorsList = contractorsList.filter(c => c !== contractor);

                    // Update the contractor's availability to 0
                    db.query('UPDATE users SET is_available = 0 WHERE user_role = "contractor" AND id = ?', [contractor], (err, results) => {
                        if (err) {
                            console.error('Error updating contractor availability:', err);
                        } else {
                            console.log('Contractor availability updated to unavailable.');
                        }
                    });

                    // Update the client's order timeout to 1
                    db.query('UPDATE orders SET time_out = 1 WHERE user_id = ?', [client], (err, results) => {
                        if (err) {
                            console.error('Error updating client order timeout:', err);
                        } else {
                            console.log('Client order timeout updated to 1.');
                        }
                    });

                    // Break out after matching to avoid multiple matches
                    break; 
                } catch (error) {
                    console.error('Error fetching usernames:', error);
                }
            }
        }
    }

    console.log('Current Matches:', matchesList);
    console.log('web_sock_match', web_sock_match)
}


function getMatchForUser(userId) {
    return matchesList.filter(match => 
        match.clientId === userId || match.contractorId === userId
    );
}




app.get('/api/match/status', (req, res) => {
    const userId = req.session.userId; // Make sure this is set correctly
    if (!userId) {
        return res.status(400).json({ error: 'User not logged in' });
    }

    const userMatches = getMatchForUser(userId);
    console.log(userMatches)
    res.json({ match: userMatches });
});





// Call updateUserLists every X seconds to keep lists updated
setInterval(updateUserLists, 1000); // Update every 5 seconds
app.post('/api/match/decision', (req, res) => {
    const { userId, decision, matchedPersonId } = req.body;
    
    // Validate the input data
    if (!userId || !decision || !matchedPersonId) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    if (decision === 'decline') {
        // Retrieve roles for both user and matched person
        db.query('SELECT id, user_role FROM users WHERE id IN (?, ?)', [userId, matchedPersonId], (err, results) => {
            if (err) {
                console.error('Error fetching user roles:', err);
                return res.status(500).json({ error: 'Internal server error' });
            }
    
            // Check if we got results for both users
            if (results.length < 2) {
                return res.status(400).json({ error: 'One or both users not found' });
            }
    
            // Map the results to get the roles
            const roles = {};
            results.forEach(row => {
                roles[row.id] = row.user_role;
            });
    
            const userRole = roles[userId];
            const matchedPersonRole = roles[matchedPersonId];

            // Ensure userRole and matchedPersonRole are defined
            if (!userRole || !matchedPersonRole) {
                return res.status(400).json({ error: 'Invalid user roles' });
            }

            if (matchesList.length === 1) {
                // Clear all matches if there's only one
                matchesList = [];
            } else {
                // Filter out the specific match associated with matchedPersonId
                matchesList = matchesList.filter(match => 
                    !(match.clientId === userId && match.contractorId === matchedPersonId) &&
                    !(match.contractorId === userId && match.clientId === matchedPersonId)
                );
            }

            // Update the contractor's availability and client's order timeout based on roles
            const updateQueries = [];
            if (userRole === 'client') {
                // Update the contractor's availability to 1
                updateQueries.push(new Promise((resolve, reject) => {
                    db.query('UPDATE users SET is_available = 1 WHERE user_role = "contractor" AND id = ?', [matchedPersonId], (err) => {
                        if (err) {
                            console.error('Error updating contractor availability:', err);
                            return reject(err);
                        }
                        console.log('Contractor availability updated to available.');
                        // Add contractor back to contractorsList
                        contractorsList.push(matchedPersonId);
                        resolve();
                    });
                }));

                // Update the client's order timeout to 0
                updateQueries.push(new Promise((resolve, reject) => {
                    db.query('UPDATE orders SET time_out = 0 WHERE user_id = ?', [userId], (err) => {
                        if (err) {
                            console.error('Error updating client order timeout:', err);
                            return reject(err);
                        }
                        console.log('Client order timeout updated to 0.');
                        // Add client back to clientsList
                        clientsList.push(userId);
                        resolve();
                    });
                }));
            } else if (userRole === 'contractor') {
                // Update the client's availability to 1
                updateQueries.push(new Promise((resolve, reject) => {
                    db.query('UPDATE users SET is_available = 1 WHERE user_role = "client" AND id = ?', [matchedPersonId], (err) => {
                        if (err) {
                            console.error('Error updating client availability:', err);
                            return reject(err);
                        }
                        console.log('Client availability updated to available.');
                        // Add client back to clientsList
                        clientsList.push(matchedPersonId);
                        resolve();
                    });
                }));

                // Update the contractor's order timeout to 0
                updateQueries.push(new Promise((resolve, reject) => {
                    db.query('UPDATE orders SET time_out = 0 WHERE user_id = ?', [userId], (err) => {
                        if (err) {
                            console.error('Error updating contractor order timeout:', err);
                            return reject(err);
                        }
                        console.log('Contractor order timeout updated to 0.');
                        // Add contractor back to contractorsList
                        contractorsList.push(userId);
                        resolve();
                    });
                }));
            }

            // Execute all update queries
            Promise.all(updateQueries)
                .then(() => {
                    console.log(`User ${userId} declined. Matches updated:`, matchesList);
                    // Send a single response after all operations are done
                    res.json({ success: true });
                })
                .catch(err => {
                    console.error('Error during updates:', err);
                    res.status(500).json({ error: 'Internal server error' });
                });
        });
    } else {
        var userIdString = String(userId);
var matchedPersonIdString = String(matchedPersonId);
        if (!agree.includes(userIdString)) {
            agree.push(userIdString);
            console.log(`agree list: ${agree}`);

        } else {
            console.log(`userId ${userIdString} is already in the agree list`);
        }
        console.log(typeof userIdString, typeof matchedPersonIdString);
        console.log(agree.map(id => typeof id));
        
                    // if (agree.includes(userIdString) && agree.includes(matchedPersonIdString)) {
                    //     if (matchesList.length === 1) {
                    //         // Clear all matches if there's only one
                    //         matchesList = [];
                    //     } else {
                    //         // Filter out the specific match associated with matchedPersonId
                    //         matchesList = matchesList.filter(match => 
                    //             !(match.clientId === userId && match.contractorId === matchedPersonId) &&
                    //             !(match.contractorId === userId && match.clientId === matchedPersonId)
                    //         );
                    //     }
                    //     // Remove both userId and matchedPersonId from the agree list
                    //     agree = agree.filter(id => id !== userIdString && id !== matchedPersonIdString);
                    //     console.log(`Both of you accepted. Updated agree list: ${agree}`);


                    //     const userId = encodeURIComponent(userIdString);
                    // const matchedPersonId = encodeURIComponent(matchedPersonIdString);    
                     
                    //  console.log(`/match?userId=${userId}&matchedPersonId=${matchedPersonId}`);
                    //  res.status(200).json({  
                    //     redirectUrl: `/match?userId=${userId}&matchedPersonId=${matchedPersonId}`
                    // });
                    // }
        
        
    
    }
});

app.get('/api/match/check', (req, res) => {
    const { userId, matchedPersonId } = req.query;

    // Validate the input data
    if (!userId) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const userIdString = String(userId);
    const matchedPersonIdString = String(matchedPersonId);

    if (agree.includes(userIdString) && agree.includes(matchedPersonIdString)) {
        
            
                // Check if either userId or matchedPersonId is already in any existing room
                const isUserInAnyRoom = Array.from(web_sock_match.values()).some(users => 
                    users.includes(userIdString) || users.includes(matchedPersonIdString)
                );

                if (isUserInAnyRoom) {
                    return res.status(200).json({ shouldRedirect: true });
                }
                else {
                // Generate a unique room ID
                let roomId;
                do {
                    roomId = generateRandomRoomId();
                } while (web_sock_match.has(roomId)); // Ensure the room ID is unique

                // Store the room ID with the associated user IDs
                web_sock_match.set(roomId, [userIdString, matchedPersonIdString]);

                return res.status(200).json({ shouldRedirect: true });
            }} else {
                // If one of the users has been removed from the agree list, return an error
                res.status(403).json({ error: 'Both users must agree to proceed.' });
            }
         
    } 
);

// Function to generate a random room ID
function generateRandomRoomId() {
    return 'room_' + Math.random().toString(36).substr(2, 9); // Generates a random string of characters
}

app.get('/api/match/agreeDelete', (req, res) => {
    const { userId } = req.query;

    // Validate the input data
    if (!userId) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const userIdString = String(userId);

    // Check if the user is in the agree list
    if (!agree.includes(userIdString)) {
        return res.status(403).json({ error: 'Both users must agree to proceed.' });
    }

    // Handle matches
    if (matchesList.length === 1) {
        // Clear all matches if there's only one
        matchesList = [];
    } else {
        // Filter out the specific match associated with the userId
        matchesList = matchesList.filter(match =>
            match.clientId !== userIdString && match.contractorId !== userIdString
        );
    }

    // Remove userId from the agree list
    console.log("agree list before removal", agree);
    agree = agree.filter(id => id !== userIdString);

    res.status(200).json({
        success: true, // Fixing the response object
        message: 'User successfully removed from agree list.'
    });
});

app.get('/api/match/roomID', (req, res) => {
    const { userId } = req.query;
    
    // Validate the input data
    if (!userId) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    var userIdString = String(userId);
    var associatedRoom = ""; // Variable to hold the room ID associated with the user
    console.log("getting room id from userid:", userIdString)
    
    // Iterate through the web_sock_match map to find rooms associated with the userId
    for (const [roomId, users] of web_sock_match.entries()) {
        if (users.includes(userIdString)) {
            associatedRoom = roomId; // Set the associated room ID
        }
    }
    
    // Log the associated room ID
    console.log(associatedRoom);
    
    // Return the associated room in the response
    res.status(200).json({
        success: true,
        message: 'Associated room fetched successfully.',
        roomId: associatedRoom // Send associated room ID as roomId
    });
});



























// Route to activate user availability
app.post('/api/user/activate', isAuthenticated, (req, res) => {
    const userId = req.session.userId;

    // Update the user's availability status to true
    db.query('UPDATE users SET is_available = ? WHERE id = ?', [true, userId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }
        res.status(200).json({ message: 'User availability activated successfully.' });
    });
});

// Route to deactivate user availability
app.post('/api/user/deactivate', isAuthenticated, (req, res) => {
    const userId = req.session.userId;

    // Update the user's availability status to false
    db.query('UPDATE users SET is_available = ? WHERE id = ?', [false, userId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }
        res.status(200).json({ message: 'User availability deactivated successfully.' });
    });
});


// Check if the user has any orders
app.get('/api/checkOrders', isAuthenticated, (req, res) => {
    const userId = req.session.userId;

    // Query to check if the user has any orders
    db.query('SELECT COUNT(*) AS orderCount FROM orders WHERE user_id = ?', [userId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }

        const orderCount = results[0].orderCount;
        res.json({ hasOrders: orderCount > 0 });
    });
});


app.post('/user/update/:userId', isAuthenticated, (req, res) => {
    const userId = req.params.userId;
    const { description, keyKnowledge } = req.body;

    // Update the user's description and key knowledge in the database
    db.query('UPDATE users SET description = ?, keyKnowledge = ? WHERE id = ?', 
        [description, keyKnowledge, userId], (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: 'Internal Server Error' });
            }

            res.status(200).json({ message: 'User data updated successfully' });
        });
});







// Signup route
app.post('/signup', async (req, res) => {
    const { firstName, lastName, signupEmail, signupPassword, age, signupPhone, signupUsername } = req.body;

    // Check if user already exists by email
    db.query('SELECT * FROM users WHERE email = ?', [signupEmail], async (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }
        if (results.length > 0) {
            return res.status(400).json({ message: 'Email already in use' });
        }

        // Check if username already exists
        db.query('SELECT * FROM users WHERE username = ?', [signupUsername], async (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: 'Internal Server Error' });
            }
            if (results.length > 0) {
                return res.status(400).json({ message: 'Username already in use' });
            }

            // Hash the password
            const hashedPassword = await bcrypt.hash(signupPassword, 10);

            // Insert new user into the database
            db.query('INSERT INTO users (first_name, last_name, email, password, age, phone, username) VALUES (?, ?, ?, ?, ?, ?, ?)', 
                [firstName, lastName, signupEmail, hashedPassword, age, signupPhone, signupUsername], (err, result) => {
                    if (err) {
                        console.error(err);
                        return res.status(500).json({ message: 'Internal Server Error' });
                    }

                    // Store user information in session
                    req.session.userId = result.insertId; // Set session userId to the newly created user ID
                    req.session.username = signupUsername; // Store the username in the session

                    // Send a single response with both messages
                    res.status(201).json({ 
                        message: 'User created and logged in successfully', 
                        redirectUrl: `/user/${signupUsername}`
                    });
                }
            );
        });
    });
});

// Logout route
app.post('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }

        // Clear the session cookie
        res.clearCookie('connect.sid', {
            path: '/',
            secure: true,
            httpOnly: true,
            sameSite: 'None'
        });

        console.log("User logged out and session destroyed");
        res.status(200).json({ message: 'Logout successful' });
    });
});

// Delete account route
app.delete('/api/user/delete', isAuthenticated, (req, res) => {
    const userId = req.session.userId;

    // Delete the user from the database
    db.query('DELETE FROM users WHERE id = ?', [userId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }

        // Clear the session upon successful deletion
        req.session.destroy(err => {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: 'Internal Server Error' });
            }
            // Clear the session cookie
            res.clearCookie('connect.sid', {
                path: '/',
                secure: true,
                httpOnly: true,
                sameSite: 'None'
            });

            // Respond with success message
            res.status(200).json({ message: 'Account deleted successfully.' });
        });
    });
});
app.get('/api/user/:userId', isAuthenticated, (req, res) => {
    const userId = req.params.userId; // Get the user ID from the request parameters

    // Fetch user data from the database based on the user ID
    db.query('SELECT first_name, last_name, description, keyKnowledge FROM users WHERE id = ?', [userId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: 'User not found by id' });
        }

        const user = results[0]; // Get the first result
        res.json({
            firstName: user.first_name,
            lastName: user.last_name,
            description: user.description,
            keyKnowledge: user.keyKnowledge
        }); // Send the user data as a JSON response
    });
});


app.get('/user/:username', isAuthenticated, (req, res) => {
    const username = req.params.username;
    const currentUserId = req.session.userId; // Get the current logged-in user's ID
    const currentUsername = req.session.username; // Get the username from session

    // Fetch user data from the database based on the username
    db.query('SELECT * FROM users WHERE username = ?', [username], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: 'User not found. function for username' });
        }

        const user = results[0];
        const isCurrentUser = user.id === currentUserId; // Check if the user is the current user

        // Render the user profile page with user data and isCurrentUser flag
        res.render('pages/userProfile', { user, isCurrentUser, currentUsername }); // Pass currentUsername to the EJS template
    });
});


app.get('/api/settings_getdata', isAuthenticated, (req, res) => {
    const userId = req.session.userId;
    console.log('Fetching settings for user ID:', userId); 

    if (!userId) {
        console.log('User is not authenticated.');
        return res.status(401).json({ message: 'User is not authenticated.' });
    }

    db.query('SELECT first_name, last_name, email, phone, username FROM users WHERE id = ?', [userId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }
        if (results.length === 0) {
            console.log('User not found in the database.');
            return res.status(404).json({ message: 'User not found.' });
        }

        const userSettings = results[0];
        res.json(userSettings); // Send user settings as JSON
    });
});

app.get('/api/settings_download', isAuthenticated, (req, res) => {
    const userId = req.session.userId;
    console.log('Fetching settings for user ID:', userId); 

    if (!userId) {
        console.log('User is not authenticated.');
        return res.status(401).json({ message: 'User is not authenticated.' });
    }

    db.query('SELECT * FROM users WHERE id = ?', [userId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }
        if (results.length === 0) {
            console.log('User not found in the database.');
            return res.status(404).json({ message: 'User not found.' });
        }

        const userSettings = results[0];
        // Delete the password field from the user settings
        delete userSettings.password;
        
        // Send user settings as JSON
        res.json(userSettings); 
    });
});





app.post('/api/user/settings/update', isAuthenticated, (req, res) => {
    const userId = req.session.userId;
    const { firstName, lastName, email, phone, username } = req.body;

    // Update user settings in the database
    db.query('UPDATE users SET first_name = ?, last_name = ?, email = ?, phone = ?, username = ? WHERE id = ?', 
        [firstName, lastName, email, phone, username, userId], (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: 'Internal Server Error' });
            }
            res.status(200).json({ message: 'User settings updated successfully' });
        });
});

app.get('/isLoggedIn', (req, res) => {
    if (req.session.userId) {
        // Fetch the user's role from the database
        db.query('SELECT user_role FROM users WHERE id = ?', [req.session.userId], (err, results) => {
            if (err) {
                return res.status(500).json({ message: 'Internal Server Error' });
            }
            const userRole = results.length > 0 ? results[0].user_role : null;
            return res.json({
                loggedIn: true,
                userId: req.session.userId,
                username: req.session.username, // Include the username here
                userRole: userRole // Include the role here
            });
        });
    } else {
        res.json({ loggedIn: false });
    }
});







// Signin route
// Signin route
app.post('/signin', (req, res) => {
    const { email, password } = req.body;

    // Find user by email
    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }
        if (results.length === 0) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const user = results[0];

        // Compare password with hashed password
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Store user information in session
        req.session.userId = user.id; // Store the user ID in the session
        req.session.username = user.username; // Store the username in the session

        // Log the session object after assigning the user ID and username
        console.log('Session after user login:', req.session);

        // Send success response
        res.status(200).json({ message: 'Signin successful', success: true });
    });
});
app.post('/api/user/agreement', isAuthenticated, (req, res) => {
    const { role, hasAgreed } = req.body;
    const userId = req.session.userId; // Get the user ID from the session

    console.log('Received agreement:', { role, hasAgreed, userId }); // Debug log

    // Determine the fields to update based on the role
    let updateField = '';
    let roleField = 'user_role'; // Updated to match the database field name

    if (role === 'contractor') {
        updateField = 'has_agreed_to_contractor_terms';
    } else if (role === 'client') {
        updateField = 'has_agreed_to_client_terms';
    } else {
        return res.status(400).json({ message: 'Invalid role provided.' });
    }

    console.log('Updating field:', updateField); // Debug log

    // Update the database
    db.query(`UPDATE users SET ${roleField} = ?, ${updateField} = ? WHERE id = ?`, [role, hasAgreed, userId], (err, results) => {
        if (err) {
            console.error('Database error:', err); // Debug log
            return res.status(500).json({ message: 'Internal Server Error' });
        }

        console.log('Database update results:', results); // Debug log
        res.status(200).json({ message: `User's role and agreement status updated successfully.` });
    });
});




app.get('/loginandsignup', (req, res) => {
    res.render('pages/loginandsignup') // This is your login/signup page
});

app.get('/matchingsetup', (req, res) => {
    const currentUsername = req.session.username; // Get the username from session
    res.render('pages/matchingsetup', { user: { username: currentUsername } }); // Pass user object to EJS
});




app.get('/match', isAuthenticated, (req, res) => {
    const currentUsername = req.session.username; // Get the username from session
    const userId = req.session.userId; // Get the user ID from session
    res.render('pages/match', { user: { username: currentUsername, id: userId }, currentUsername }); 
});



app.get('/settings', isAuthenticated, (req, res) => {
    const currentUsername = req.session.username; // Get the username from session
    res.render('pages/settings', { user: { username: currentUsername }, currentUsername }); // Pass currentUsername to the EJS template
});

app.get('/payments', isAuthenticated, (req, res) => {
    const currentUsername = req.session.username; // Get the username from session
    const userId = req.session.userId; // Get the user ID from session
    res.render('pages/payments', { user: { username: currentUsername, id: userId }, currentUsername });
  });



  app.get('/matching', isAuthenticated, (req, res) => {
    const currentUsername = req.session.username; // Get the username from session
    const userId = req.session.userId; // Assuming you store user ID in session
    
    console.log('User ID from session:', userId); // Check the value of userId

    res.render('pages/matching', { user: { username: currentUsername, id: userId } }); // Pass user object to EJS
});



app.use(cookieParser());



// Create HTTP server for localhost
import { createServer } from 'http';
const server = createServer(app);


    const wss = new WebSocketServer({ server });

    wss.on('connection', (ws, req) => {
    const urlParams = new URLSearchParams(req.url.split('?')[1]);
    const userId = urlParams.get('userId'); // Get the user ID from the query parameter
    console.log(`User connected: ${userId}`);

    // Store the userId with the WebSocket connection
    ws.userId = userId; // Attach userId to the WebSocket object

    ws.on('message', (message) => {
        const parsedMessage = JSON.parse(message);
        handleMessage(parsedMessage, ws, userId);
    });

    ws.on('close', () => {
        console.log(`User disconnected: ${userId}`);
    });
});

    


function handleSignal(roomId, signal, userId) {
    if (web_sock_match.has(roomId)) {
        const users = web_sock_match.get(roomId);
        users.forEach((user) => {
            if (user !== userId) {
                // Find the WebSocket connection for the user and send the signal
                const client = Array.from(wss.clients).find(client => client.userId === user);
                if (client) {
                    client.send(JSON.stringify({ type: 'signal', signal, from: userId }));
                }
            }
        });
    }
}
function handleMessage(message, ws, userId) {
    switch (message.type) {
        case 'signal':
            handleSignal(message.roomId, message.signal, userId);
            break;
            case 'editorContent':
                console.log(`Received editor content from ${userId}: ${message.content}`);
                handleEditorContent(message.roomId, message.content, userId);
                break;
            
        default:
            console.error(`Unknown message type: ${message.type}`);
    }
}


// Function to handle editor content broadcasting
function handleEditorContent(roomId, content, userId) {
    if (web_sock_match.has(roomId)) {
        console.log("running sender function start");
        const users = web_sock_match.get(roomId);
        console.log(users);
        users.forEach((user) => {
            if (user !== userId) {
                // Send the content to each user except the sender
                sendMessageToUser(user, { type: 'editorContent', content });
            }
        });
    }
}

function sendMessageToUser(userId, message) {
    const client = Array.from(wss.clients).find(client => client.userId === userId);
    if (client) {
        client.send(JSON.stringify(message));
    } else {
        console.error(`User ${userId} not found in WebSocket connections.`);
    }
}




const PORT = 8085;
server.listen(PORT, () => {
    console.log(`Server is listening on http://localhost:${PORT}`);
});
