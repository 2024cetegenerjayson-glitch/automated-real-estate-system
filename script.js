const leadForm = document.getElementById('leadForm');

if (leadForm) {

  leadForm.addEventListener('submit', async (e) => {

    e.preventDefault();

    const formData = {
      full_name: leadForm.full_name.value,
      email: leadForm.email.value,
      phone: leadForm.phone.value,
      property_type: leadForm.property_type.value
    };

    try {

      const response = await fetch(
        'http://localhost:5000/api/leads',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      alert(data.message);

      leadForm.reset();

    } catch (error) {

      alert('Failed to save lead');
      console.log(error);

    }
  });
}