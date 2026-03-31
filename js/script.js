document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");
    const errorMsg = document.getElementById("errorMsg");
    const success = document.getElementById("successMsg");

    errorMsg.style.display = "none";
    success.style.display = "none";

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        errorMsg.textContent = "";
        success.textContent = "";
        errorMsg.classList.remove("error-message");
        success.classList.remove("success-message");
        errorMsg.style.display = "none";
        success.style.display = "none";

        let siteUrl = document.getElementById("url").value.trim();
        let username = document.getElementById("username").value.trim();
        let password = document.getElementById("password").value.trim();

        if (siteUrl.endsWith("/")) {
            siteUrl = siteUrl.slice(0, -1);
        }

        const token = btoa(`${username}:${password}`);

        try {
            const response = await fetch(`${siteUrl}/wp-json/wp/v2/users/me`, {
                method: "GET",
                headers: {
                    "Authorization": `Basic ${token}`,
                    "Content-Type": "application/json"
                }
            });

            if (!response.ok) {
                const errorText = await response.text();
                errorMsg.textContent = `Error: ${response.status} - ${errorText}`;
                errorMsg.classList.add("error-message");
                errorMsg.style.display = "block";
                console.log("Full error:", errorText);
                return; 
            }

            const data = await response.json();

            localStorage.setItem("wp_url", siteUrl);
            localStorage.setItem("wp_username", username);
            localStorage.setItem("wp_token", token);

            success.textContent = "Connection complete! Redirecting...";
            success.classList.add("success-message");
            success.style.display = "block";

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 2000);

        } catch (error) {
            errorMsg.textContent = "Error connecting to the server";
            errorMsg.classList.add("error-message");
            errorMsg.style.display = "block";
            console.error("Connection error:", error);
        }
    });
});
