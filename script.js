// ==========================================
// AUTOMATED REAL ESTATE SYSTEM
// MAIN JAVASCRIPT
// ==========================================


// ==========================================
// ADD NEW LEAD
// ==========================================

const leadForm = document.getElementById('leadForm');

if (leadForm) {

    leadForm.addEventListener('submit', async function (e) {

        e.preventDefault();

        // Get form values
        const full_name = document.getElementById('full_name').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const property_type = document.getElementById('property_type').value;

        // Check if all fields are completed
        if (!full_name || !email || !phone || !property_type) {

            alert('Please complete all fields.');

            return;
        }

        // Prepare data
        const formData = {
            full_name: full_name,
            email: email,
            phone: phone,
            property_type: property_type,
            status: 'Pending'
        };

        try {

            // Send data to Node.js / Express
            const response = await fetch('/api/leads', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(formData)

            });

            const data = await response.json();

            // Check server response
            if (response.ok && data.success) {

                alert('Lead added successfully!');

                // Clear the form
                leadForm.reset();

            } else {

                alert(data.message || 'Failed to save lead.');

            }

        } catch (error) {

            console.error('Error saving lead:', error);

            alert(
                'Failed to connect to the server. ' +
                'Please make sure your Node.js server is running.'
            );

        }

    });

}