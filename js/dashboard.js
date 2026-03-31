document.addEventListener("DOMContentLoaded", () => {
    const statusText = document.getElementById("connectionStatus");
    const notStatus = document.getElementById("notStatus");
    const logoutBtn = document.getElementById("disconnectBtn");

    if (statusText) {
        const siteUrl = localStorage.getItem("wp_url");
        const username = localStorage.getItem("wp_username");
        const token = localStorage.getItem("wp_token");

    // connected
        if (siteUrl && username && token) {
            statusText.textContent = `Connected as ${username}`;
            statusText.classList.add("connection-status");
            statusText.style.display = "block";

            notStatus.textContent = "";
            notStatus.style.display = "none";

        } 
    // not connected
        else {
            notStatus.textContent = `Not Connected! Redirecting...`;
            notStatus.classList.add("not-status");
            notStatus.style.display = "block";

            statusText.textContent = "";
            statusText.style.display = "none";

            setTimeout(() => {
                window.location.href = "index.html";
            }, 2000);
        }
    }

    // Disconnect btn
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();

            localStorage.removeItem("wp_url");
            localStorage.removeItem("wp_username");
            localStorage.removeItem("wp_token");

            window.location.href = "index.html";
        });
    }
});
