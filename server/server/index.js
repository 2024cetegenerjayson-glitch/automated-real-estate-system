const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 5000;

// ======================================================
// SERVER INFORMATION
// ======================================================

console.log('');
console.log('🔥 AUTOMATED REAL ESTATE SYSTEM STARTING...');
console.log('SERVER FILE:', __filename);

// ======================================================
// MIDDLEWARE
// ======================================================

app.use(cors());
app.use(express.json());

// ======================================================
// FRONTEND PATH
// ======================================================

// index.js location:
//
// C:\automate real estate\server\server\index.js
//
// ../.. goes to:
//
// C:\automate real estate

const frontendPath = path.resolve(__dirname, '../..');

console.log('FRONTEND PATH:', frontendPath);

console.log(
    'FOLLOWUPS EXISTS:',
    fs.existsSync(
        path.join(frontendPath, 'followups.html')
    )
);

// ======================================================
// SERVE FRONTEND FILES
// ======================================================

app.use(express.static(frontendPath));

// ======================================================
// FRONTEND PAGE ROUTES
// ======================================================

app.get('/', (req, res) => {
    res.sendFile(
        path.join(frontendPath, 'index.html')
    );
});

app.get('/index.html', (req, res) => {
    res.sendFile(
        path.join(frontendPath, 'index.html')
    );
});

app.get('/signup.html', (req, res) => {
    res.sendFile(
        path.join(frontendPath, 'signup.html')
    );
});

app.get('/signin.html', (req, res) => {
    res.sendFile(
        path.join(frontendPath, 'signin.html')
    );
});

app.get('/dashboard.html', (req, res) => {
    res.sendFile(
        path.join(frontendPath, 'dashboard.html')
    );
});

app.get('/leads.html', (req, res) => {
    res.sendFile(
        path.join(frontendPath, 'leads.html')
    );
});

app.get('/followups.html', (req, res) => {
    res.sendFile(
        path.join(frontendPath, 'followups.html')
    );
});

app.get('/appointments.html', (req, res) => {
    res.sendFile(
        path.join(frontendPath, 'appointments.html')
    );
});

// ======================================================
// MYSQL CONNECTION
// ======================================================

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'automated_real_estate'
});

db.connect((err) => {

    if (err) {

        console.log('');
        console.log('❌ MYSQL CONNECTION FAILED');
        console.log(err.message);

        return;
    }

    console.log('✅ MySQL Connected');
});

// ======================================================
// SIGN UP
// ======================================================

app.post('/api/signup', async (req, res) => {

    try {

        const {
            fullname,
            email,
            phone,
            password
        } = req.body;

        if (
            !fullname ||
            !email ||
            !phone ||
            !password
        ) {

            return res.status(400).json({
                success: false,
                message: 'Please complete all fields.'
            });

        }

        if (password.length < 6) {

            return res.status(400).json({
                success: false,
                message:
                    'Password must contain at least 6 characters.'
            });

        }

        const checkSql = `
            SELECT id
            FROM users
            WHERE email = ?
        `;

        db.query(
            checkSql,
            [email],
            async (err, results) => {

                if (err) {

                    console.log(err);

                    return res.status(500).json({
                        success: false,
                        message: 'Database error.'
                    });

                }

                if (results.length > 0) {

                    return res.status(409).json({
                        success: false,
                        message:
                            'Email address is already registered.'
                    });

                }

                const hashedPassword =
                    await bcrypt.hash(password, 10);

                const insertSql = `
                    INSERT INTO users
                    (
                        fullname,
                        email,
                        phone,
                        password
                    )
                    VALUES (?, ?, ?, ?)
                `;

                db.query(
                    insertSql,
                    [
                        fullname,
                        email,
                        phone,
                        hashedPassword
                    ],
                    (err, result) => {

                        if (err) {

                            console.log(err);

                            return res.status(500).json({
                                success: false,
                                message:
                                    'Failed to create account.'
                            });

                        }

                        res.status(201).json({

                            success: true,

                            message:
                                'Account created successfully.',

                            user: {

                                id: result.insertId,

                                fullname: fullname,

                                email: email,

                                phone: phone

                            }

                        });

                    }
                );

            }
        );

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: 'Server error.'
        });

    }

});

// ======================================================
// SIGN IN
// ======================================================

app.post('/api/signin', (req, res) => {

    const {
        email,
        password
    } = req.body;

    if (!email || !password) {

        return res.status(400).json({
            success: false,
            message:
                'Please enter your email and password.'
        });

    }

    const sql = `
        SELECT
            id,
            fullname,
            email,
            phone,
            password
        FROM users
        WHERE email = ?
    `;

    db.query(
        sql,
        [email],
        async (err, results) => {

            if (err) {

                console.log(err);

                return res.status(500).json({
                    success: false,
                    message: 'Database error.'
                });

            }

            if (results.length === 0) {

                return res.status(401).json({
                    success: false,
                    message:
                        'Invalid email or password.'
                });

            }

            const user = results[0];

            const passwordMatch =
                await bcrypt.compare(
                    password,
                    user.password
                );

            if (!passwordMatch) {

                return res.status(401).json({
                    success: false,
                    message:
                        'Invalid email or password.'
                });

            }

            res.json({

                success: true,

                message:
                    'Login successful.',

                user: {

                    id: user.id,

                    fullname: user.fullname,

                    email: user.email,

                    phone: user.phone

                }

            });

        }
    );

});

// ======================================================
// GET USER PROFILE
// ======================================================

app.get('/api/users/:id', (req, res) => {

    const userId = req.params.id;

    const sql = `
        SELECT
            id,
            fullname,
            email,
            phone,
            created_at
        FROM users
        WHERE id = ?
    `;

    db.query(
        sql,
        [userId],
        (err, results) => {

            if (err) {

                console.log(err);

                return res.status(500).json({
                    success: false,
                    message: 'Database error.'
                });

            }

            if (results.length === 0) {

                return res.status(404).json({
                    success: false,
                    message: 'User not found.'
                });

            }

            res.json(results[0]);

        }
    );

});

// ======================================================
// ADD LEAD
// ======================================================

app.post('/api/leads', (req, res) => {

    const {
        full_name,
        email,
        phone,
        property_type,
        status
    } = req.body;

    if (
        !full_name ||
        !email ||
        !phone ||
        !property_type
    ) {

        return res.status(400).json({
            success: false,
            message:
                'Please complete all lead fields.'
        });

    }

    const sql = `
        INSERT INTO leads
        (
            full_name,
            email,
            phone,
            property_type,
            status
        )
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            full_name,
            email,
            phone,
            property_type,
            status || 'Pending'
        ],
        (err, result) => {

            if (err) {

                console.log(err);

                return res.status(500).json({
                    success: false,
                    message:
                        'Failed to save lead.'
                });

            }

            res.status(201).json({

                success: true,

                message:
                    'Lead saved successfully.',

                leadId:
                    result.insertId

            });

        }
    );

});

// ======================================================
// GET ALL LEADS
// ======================================================

app.get('/api/leads', (req, res) => {

    const sql = `
        SELECT *
        FROM leads
        ORDER BY created_at DESC
    `;

    db.query(
        sql,
        (err, results) => {

            if (err) {

                console.log(err);

                return res.status(500).json({
                    success: false,
                    message:
                        'Failed to load leads.'
                });

            }

            res.json(results);

        }
    );

});

// ======================================================
// UPDATE LEAD STATUS
// ======================================================

app.put('/api/leads/:id/status', (req, res) => {

    const leadId = req.params.id;

    const {
        status
    } = req.body;

    if (!status) {

        return res.status(400).json({
            success: false,
            message:
                'Status is required.'
        });

    }

    const sql = `
        UPDATE leads
        SET status = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [
            status,
            leadId
        ],
        (err) => {

            if (err) {

                console.log(err);

                return res.status(500).json({
                    success: false,
                    message:
                        'Failed to update lead.'
                });

            }

            res.json({

                success: true,

                message:
                    'Lead status updated.'

            });

        }
    );

});

// ======================================================
// ADD FOLLOW-UP
// ======================================================

app.post('/api/followups', (req, res) => {

    const {
        lead_id,
        followup_date,
        status,
        notes
    } = req.body;

    if (!followup_date) {

        return res.status(400).json({
            success: false,
            message:
                'Follow-up date is required.'
        });

    }

    const sql = `
        INSERT INTO followups
        (
            lead_id,
            followup_date,
            status,
            notes
        )
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            lead_id || null,
            followup_date,
            status || 'Pending',
            notes || null
        ],
        (err, result) => {

            if (err) {

                console.log(
                    'FOLLOW-UP DATABASE ERROR:',
                    err
                );

                return res.status(500).json({
                    success: false,
                    message:
                        'Failed to save follow-up.'
                });

            }

            res.status(201).json({

                success: true,

                message:
                    'Follow-up saved successfully.',

                followupId:
                    result.insertId

            });

        }
    );

});

// ======================================================
// GET FOLLOW-UPS
// ======================================================

app.get('/api/followups', (req, res) => {

    const sql = `
        SELECT
            f.id,
            f.lead_id,
            l.full_name,
            l.property_type,
            f.followup_date,
            f.status,
            f.notes
        FROM followups f
        LEFT JOIN leads l
            ON f.lead_id = l.id
        ORDER BY f.followup_date ASC
    `;

    db.query(
        sql,
        (err, results) => {

            if (err) {

                console.log(
                    'FOLLOW-UP LOAD ERROR:',
                    err
                );

                return res.status(500).json({
                    success: false,
                    message:
                        'Failed to load follow-ups.'
                });

            }

            res.json(results);

        }
    );

});

// ======================================================
// ADD APPOINTMENT
// ======================================================

app.post('/api/appointments', (req, res) => {

    const {
        lead_id,
        meeting_type,
        appointment_date,
        status,
        notes
    } = req.body;

    if (
        !meeting_type ||
        !appointment_date
    ) {

        return res.status(400).json({
            success: false,
            message:
                'Meeting type and date are required.'
        });

    }

    const sql = `
        INSERT INTO appointments
        (
            lead_id,
            meeting_type,
            appointment_date,
            status,
            notes
        )
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            lead_id || null,
            meeting_type,
            appointment_date,
            status || 'Scheduled',
            notes || null
        ],
        (err, result) => {

            if (err) {

                console.log(
                    'APPOINTMENT DATABASE ERROR:',
                    err
                );

                return res.status(500).json({
                    success: false,
                    message:
                        'Failed to save appointment.'
                });

            }

            res.status(201).json({

                success: true,

                message:
                    'Appointment saved successfully.',

                appointmentId:
                    result.insertId

            });

        }
    );

});

// ======================================================
// GET APPOINTMENTS
// ======================================================

app.get('/api/appointments', (req, res) => {

    const sql = `
        SELECT
            a.id,
            a.lead_id,
            l.full_name,
            l.property_type,
            a.meeting_type,
            a.appointment_date,
            a.status,
            a.notes
        FROM appointments a
        LEFT JOIN leads l
            ON a.lead_id = l.id
        ORDER BY a.appointment_date ASC
    `;

    db.query(
        sql,
        (err, results) => {

            if (err) {

                console.log(
                    'APPOINTMENT LOAD ERROR:',
                    err
                );

                return res.status(500).json({
                    success: false,
                    message:
                        'Failed to load appointments.'
                });

            }

            res.json(results);

        }
    );

});

// ======================================================
// DASHBOARD STATISTICS
// ======================================================

app.get('/api/dashboard/stats', (req, res) => {

    const sql = `
        SELECT

        (
            SELECT COUNT(*)
            FROM leads
        ) AS totalLeads,

        (
            SELECT COUNT(*)
            FROM followups
            WHERE followup_date = CURDATE()
        ) AS followupsToday,

        (
            SELECT COUNT(*)
            FROM appointments
            WHERE DATE(appointment_date) = CURDATE()
        ) AS appointmentsToday,

        (
            SELECT COUNT(*)
            FROM leads
            WHERE status = 'Closed Deal'
        ) AS closedSales
    `;

    db.query(
        sql,
        (err, results) => {

            if (err) {

                console.log(err);

                return res.status(500).json({
                    success: false,
                    message:
                        'Failed to load dashboard statistics.'
                });

            }

            res.json(results[0]);

        }
    );

});

// ======================================================
// TEST API
// ======================================================

app.get('/api/test', (req, res) => {

    res.json({

        success: true,

        message:
            'Automated Real Estate API is working!'

    });

});

// ======================================================
// 404 HANDLER
// ======================================================

app.use((req, res) => {

    console.log(
        '404 REQUEST:',
        req.method,
        req.url
    );

    res.status(404).send(
        `Cannot GET ${req.url}`
    );

});

// ======================================================
// START SERVER
// ======================================================

app.listen(PORT, () => {

    console.log('');

    console.log(
        '======================================'
    );

    console.log(
        ' AUTOMATED REAL ESTATE SYSTEM'
    );

    console.log(
        '======================================'
    );

    console.log(
        `Server running on http://localhost:${PORT}`
    );

    console.log(
        `Frontend folder: ${frontendPath}`
    );

    console.log(
        '======================================'
    );

});