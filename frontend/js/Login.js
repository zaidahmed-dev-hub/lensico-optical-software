function handleLogin(e) {
    e.preventDefault();

    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    // DUMMY LOGIC: Backend connection ke liye ready hai
    // Future mein yahan Node.js API call hogi
    
    if (user === "admin" && pass === "admin123") {
        // Admin Login Success
        // Role store karna important hai
        localStorage.setItem('userRole', 'admin'); 
        window.location.href = "Dashboard.html";
    } 
    else if (user === "staff" && pass === "staff123") {
        // Staff Login Success
        localStorage.setItem('userRole', 'staff');
        window.location.href = "Dashboard.html";
    } 
    else {
        alert("Invalid Username or Password!");
    }
}