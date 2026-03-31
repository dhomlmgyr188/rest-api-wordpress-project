
function showMessage(element, message, type = "error") {
    if (!element) return;
    element.textContent = message;
    
    element.classList.remove("hidden", "bg-red-100", "text-red-700", "border-red-200", "bg-green-100", "text-green-700", "border-green-200");
    
    element.classList.add("border", "px-4", "py-3", "rounded-lg", "mb-4", "text-sm", "font-semibold");

    if (type === "success") {
        element.classList.add("bg-green-50", "text-green-700", "border-green-200");
    } else {
        element.classList.add("bg-red-50", "text-red-700", "border-red-200");
    }
    
    element.classList.remove("hidden");
    element.style.display = "block";
}

const siteUrl = localStorage.getItem("wp_url");
const token = localStorage.getItem("wp_token");
const globalMsg = document.getElementById("globalMsg");

if (!token || !siteUrl) {
    if(globalMsg) showMessage(globalMsg, "Not Connected! Redirecting...", "error");
    setTimeout(() => {
        window.location.href = "index.html";
    }, 1500);
}

const headers = {
    "Authorization": "Basic " + token,
    "Content-Type": "application/json"
};

function showPage(pageId) {
    document.querySelectorAll('.posts').forEach(page => page.classList.add('hidden'));
    document.getElementById(pageId).classList.remove('hidden');
}

document.addEventListener("DOMContentLoaded", function () {
    showPage('display');

    const savedMsg = localStorage.getItem("success_msg");
    if (savedMsg) {
        showMessage(globalMsg, savedMsg, "success");
        localStorage.removeItem("success_msg");
    }
    
    loadPosts();
});


async function loadPosts(statusFilter = "any") {
    const tableBody = document.getElementById("postsTableBody");
    if(!tableBody) return;

    tableBody.innerHTML = "<tr><td colspan='4' class='text-center py-4 text-slate-500'>Loading posts...</td></tr>";

    try {
        const response = await fetch(`${siteUrl}/wp-json/wp/v2/posts?per_page=100&context=edit&status=${statusFilter}`, {
            method: "GET",
            headers
        });

        const posts = await response.json();
        tableBody.innerHTML = "";

        if(posts.length === 0) {
            tableBody.innerHTML = "<tr><td colspan='4' class='text-center py-4 text-slate-400'>No posts found.</td></tr>";
            return;
        }

        posts.forEach(post => {
            const tr = document.createElement("tr");
            tr.className = "hover:bg-slate-50 transition duration-150 border-b border-slate-100 group";

            let statusClass = "bg-gray-100 text-gray-700 border-gray-200"; 
            let statusLabel = post.status;

            if(post.status === 'publish') {
                statusClass = "bg-green-50 text-green-700 border-green-200";
                statusLabel = "Published";
            } else if (post.status === 'draft') {
                statusLabel = "Draft";
            } else if (post.status === 'private') {
                statusClass = "bg-red-50 text-red-700 border-red-200";
                statusLabel = "Private";
            }

            tr.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">#${post.id}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-800 font-bold overflow-hidden text-ellipsis max-w-xs">
                    ${post.title.rendered || "<span class='text-slate-400 italic'>(No Title)</span>"}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${statusClass}">
                        ${statusLabel}
                    </span>
                </td>
                
                <td class="px-6 py-4 whitespace-nowrap text-center">
                    <div class="flex items-center justify-center gap-3 opacity-80 group-hover:opacity-100 transition-opacity">
                        
                        <button onclick="editPost(${post.id})" class="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 transition bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded text-xs font-semibold" title="Edit">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                        </button>

                        <button onclick="deletePost(${post.id})" class="flex items-center gap-1 text-red-600 hover:text-red-800 transition bg-red-50 hover:bg-red-100 px-2 py-1 rounded text-xs font-semibold" title="Delete">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Delete
                        </button>

                        <button onclick="viewPost(${post.id})" class="text-slate-400 hover:text-blue-600 transition p-1 rounded hover:bg-slate-100" title="View Post">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </button>
                    </div>
                </td>
            `;

            tableBody.appendChild(tr);
        });

    } catch (err) {
        showMessage(globalMsg, "Error loading posts!", "error");
        console.error(err);
    }
}

document.getElementById("filterPosts").addEventListener("change", function () {
    loadPosts(this.value);
});

document.getElementById("createPost").addEventListener("submit", async function (e) {
    e.preventDefault();

    const title = document.getElementById("createPostTitle").value;
    const content = document.getElementById("createPostContent").value;
    const errorMsg = document.getElementById("errorMsg");
    
    const status = e.submitter.dataset.status || 'draft';

    showMessage(errorMsg, "Publishing...", "success");

    try {
        const response = await fetch(`${siteUrl}/wp-json/wp/v2/posts`, {
            method: "POST",
            headers,
            body: JSON.stringify({ title, content, status })
        });

        if (!response.ok) {
            showMessage(errorMsg, "Error creating post", "error");
            return;
        }

        showMessage(errorMsg, "Post created successfully!", "success");
        loadPosts();

        setTimeout(() => {
            document.getElementById("createPost").reset();
            errorMsg.classList.add("hidden");
            showPage("display");
        }, 1000);

    } catch (err) {
        showMessage(errorMsg, "Connection Error!", "error");
        console.error(err);
    }
});


async function deletePost(id) {
    if (!confirm(`⚠️ Are you sure you want to delete post #${id}?\nThis cannot be undone.`)) {
        return;
    }

    try {
        const res = await fetch(`${siteUrl}/wp-json/wp/v2/posts/${id}?force=true`, {
            method: "DELETE",
            headers
        });

        if (!res.ok) {
            showMessage(globalMsg, "Error deleting post!", "error");
            return;
        }

        showMessage(globalMsg, "Post deleted successfully!", "success");
        loadPosts();
        
        setTimeout(() => globalMsg.classList.add('hidden'), 3000);

    } catch (err) {
        showMessage(globalMsg, "Error deleting post!", "error");
        console.error(err);
    }
}


let currentEditingID = null;

async function editPost(id) {
    try {
        const response = await fetch(`${siteUrl}/wp-json/wp/v2/posts/${id}?context=edit`, {
            method: "GET",
            headers
        });

        const post = await response.json();
        currentEditingID = id;

        
        document.getElementById("editTitle").value = post.title.raw;
        document.getElementById("editSlug").value = post.slug;
        document.getElementById("editContent").value = post.content.raw;
        document.getElementById("editStatus").value = post.status;

        showPage("edit");

    } catch (err) {
        showMessage(globalMsg, "Error loading post data!", "error");
        console.error(err);
    }
}

document.getElementById("editPostForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const msg = document.getElementById("editMsg");
    const title = document.getElementById("editTitle").value;
    const slug = document.getElementById("editSlug").value;
    const content = document.getElementById("editContent").value;
    const status = document.getElementById("editStatus").value;

    showMessage(msg, "Updating...", "success");

    try {
        const response = await fetch(`${siteUrl}/wp-json/wp/v2/posts/${currentEditingID}`, {
            method: "POST",
            headers,
            body: JSON.stringify({ title, slug, content, status })
        });

        if (!response.ok) {
            showMessage(msg, "Error updating post!", "error");
            return;
        }

        showMessage(msg, "Post updated successfully!", "success");

        loadPosts();
        setTimeout(() => {
            msg.classList.add('hidden');
            showPage("display");
        }, 1000);

    } catch (err) {
        showMessage(msg, "Error updating!", "error");
        console.error(err);
    }
});

function viewPost(id) {
    window.open(`${siteUrl}/?p=${id}`, "_blank");
}