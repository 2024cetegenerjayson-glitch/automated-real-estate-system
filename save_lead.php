<?php

include 'db.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $full_name = $_POST['full_name'];
    $email = $_POST['email'];
    $phone = $_POST['phone'];
    $property_type = $_POST['property_type'];

    $sql = "INSERT INTO leads (full_name, email, phone, property_type)
            VALUES ('$full_name', '$email', '$phone', '$property_type')";

    if (mysqli_query($conn, $sql)) {

        echo "<script>
                alert('Lead saved successfully!');
                window.location.href='dashboard.html';
              </script>";

    } else {

        echo "Error: " . mysqli_error($conn);

    }
}

?>