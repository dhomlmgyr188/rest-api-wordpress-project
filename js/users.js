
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
    setTimeout(() => window.location.href = "index.html", 1500);
}

const headers = {
    "Authorization": "Basic " + token,
    "Content-Type": "application/json"
};

function showPage(pageId) {
    document.querySelectorAll('.posts').forEach(page => page.classList.add('hidden'));
    document.getElementById(pageId).classList.remove('hidden');
}

document.addEventListener("DOMContentLoaded", async function () {
    showPage('display');

    const savedMsg = localStorage.getItem("success_msg");
    if (savedMsg) {
        showMessage(globalMsg, savedMsg, "success");
        localStorage.removeItem("success_msg");
    }

    await populateRoles();
    loadUsers(); 
});

document.getElementById('filterRoles').addEventListener('change', function() {
    loadUsers(this.value);
});


async function populateRoles(){
    const commonRoles = ['administrator','editor','author','contributor','subscriber'];
    
    const createRole = document.getElementById('createRole');
    const editRole = document.getElementById('editRole');
    const filterRoles = document.getElementById('filterRoles'); 
    
    [createRole, editRole].forEach(sel => {
        if(sel) {
            sel.innerHTML = '';
            commonRoles.forEach(r => {
                const opt = document.createElement('option');
                opt.value = r;
                opt.textContent = r.charAt(0).toUpperCase() + r.slice(1);
                sel.appendChild(opt);
            });
        }
    });

    if(filterRoles) {
       
        while (filterRoles.options.length > 1) {
            filterRoles.remove(1);
        }
        
        commonRoles.forEach(r => {
            const opt = document.createElement('option');
            opt.value = r;
            opt.textContent = r.charAt(0).toUpperCase() + r.slice(1);
            filterRoles.appendChild(opt);
        });
    }
}


async function loadUsers(roleFilter = ""){
    const tableBody = document.getElementById('usersTableBody');
    if(!tableBody) return;
    
    tableBody.innerHTML = "<tr><td colspan='7' class='text-center py-4 text-slate-500'>Loading users...</td></tr>";

    try{
        let url = `${siteUrl}/wp-json/wp/v2/users?per_page=100&context=edit`;
        if (roleFilter) {
            url += `&roles=${roleFilter}`;
        }

        const res = await fetch(url, { method: 'GET', headers });

        if (!res.ok) throw new Error('Error fetching users');

        const users = await res.json();
        tableBody.innerHTML = '';

        if(users.length === 0) {
            tableBody.innerHTML = "<tr><td colspan='7' class='text-center py-4 text-slate-400'>No users found with this role.</td></tr>";
            return;
        }

        window._usersCache = users; 

        for(const user of users){
            const postsRes = await fetch(`${siteUrl}/wp-json/wp/v2/posts?author=${user.id}&per_page=1`, { method: 'GET', headers });
            const postsCount = postsRes.headers.get('X-WP-Total') || 0;

            const tr = document.createElement('tr');
            tr.className = "hover:bg-slate-50 transition duration-150 border-b border-slate-100 group";

            tr.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">#${user.id}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-800 font-bold">${user.slug || user.username}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-600">${[user.first_name, user.last_name].filter(Boolean).join(' ') || '<span class="text-slate-400 italic text-xs">No Name</span>'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">${user.email}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        ${(user.roles && user.roles.length) ? user.roles.join(', ') : '—'}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500 text-center font-bold">${postsCount}</td>
                <td class="px-6 py-4 whitespace-nowrap text-center">
                    <div class="flex items-center justify-center gap-3 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button onclick="startEditUser(${user.id})" class="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 transition bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded text-xs font-semibold" title="Edit">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            Edit
                        </button>
                        <button onclick="openDeleteModal(${user.id})" class="flex items-center gap-1 text-red-600 hover:text-red-800 transition bg-red-50 hover:bg-red-100 px-2 py-1 rounded text-xs font-semibold" title="Delete">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            Delete
                        </button>
                        <button onclick="viewUser(${user.id})" class="text-slate-400 hover:text-blue-600 transition p-1 rounded hover:bg-slate-100" title="View Profile">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                        </button>
                    </div>
                </td>
            `;
            tableBody.appendChild(tr);
        }

    }catch(err){
        console.error(err);
        showMessage(globalMsg, 'An error occurred fetching users.', 'error');
    }
}

document.getElementById('createUserForm').addEventListener('submit', async function(e){
    e.preventDefault();
    const msg = document.getElementById('createMsg');
    showMessage(msg, 'Processing...', 'success');

    const username = document.getElementById('createUsername').value.trim();
    const email = document.getElementById('createEmail').value.trim();
    const password = document.getElementById('createPassword').value;
    const role = document.getElementById('createRole').value;
    const first_name = document.getElementById('createFirstName').value.trim();
    const last_name = document.getElementById('createLastName').value.trim();
    const url = document.getElementById('createWebsite').value.trim();
    const bio = document.getElementById('createBio').value.trim();

    try{
        const body = { username, email, password, roles: [role] };
        if(first_name) body.first_name = first_name;
        if(last_name) body.last_name = last_name;
        if(url) body.url = url;
        if(bio) body.description = bio;

        const res = await fetch(`${siteUrl}/wp-json/wp/v2/users`, {
            method: 'POST', headers, body: JSON.stringify(body)
        });

        if (!res.ok) {
            const err = await res.json().catch(()=>({message:'Unknown Error'}));
            showMessage(msg, 'Error: ' + (err.message || res.statusText), 'error');
            return;
        }

        showMessage(msg, 'User created successfully! Reloading...', 'success');
        loadUsers();
        setTimeout(()=> {
            document.getElementById('createUserForm').reset();
            msg.classList.add('hidden');
            showPage('display');
        }, 1500);

    }catch(err){
        console.error(err);
        showMessage(msg, 'Connection error!', 'error');
    }
});


let currentEditingID = null;

async function startEditUser(id){
    try{
        const res = await fetch(`${siteUrl}/wp-json/wp/v2/users/${id}?context=edit`, { method: 'GET', headers });
        if(!res.ok) throw new Error('Error fetching user data');
        const user = await res.json();
        currentEditingID = id;

        document.getElementById('editID').value = user.id;
        document.getElementById('editUsername').value = user.slug || user.username;
        document.getElementById('editFirstName').value = user.first_name || '';
        document.getElementById('editLastName').value = user.last_name || '';
        document.getElementById('editEmail').value = user.email || '';
        document.getElementById('editWebsite').value = user.url || '';
        document.getElementById('editBio').value = user.description || '';
        document.getElementById('editPassword').value = '';
        
        if(user.roles && user.roles.length){
            document.getElementById('editRole').value = user.roles[0];
        }

        showPage('edit');

    }catch(err){
        console.error(err);
        showMessage(globalMsg, 'Error retrieving user data', 'error');
    }
}

document.getElementById('editUserForm').addEventListener('submit', async function(e){
    e.preventDefault();
    const msg = document.getElementById('editMsg');
    showMessage(msg, 'Updating...', 'success');

    const first_name = document.getElementById('editFirstName').value.trim();
    const last_name = document.getElementById('editLastName').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    const url = document.getElementById('editWebsite').value.trim();
    const password = document.getElementById('editPassword').value;
    const role = document.getElementById('editRole').value;
    const description = document.getElementById('editBio').value.trim();

    try{
        const body = { email, roles: [role] };
        if(first_name) body.first_name = first_name; else body.first_name = '';
        if(last_name) body.last_name = last_name; else body.last_name = '';
        if(url) body.url = url; else body.url = '';
        if(description) body.description = description; else body.description = '';
        if(password) body.password = password;

        const res = await fetch(`${siteUrl}/wp-json/wp/v2/users/${currentEditingID}`, {
            method: 'POST', headers, body: JSON.stringify(body)
        });

        if(!res.ok){
            const err = await res.json().catch(()=>({message:'Error'}));
            showMessage(msg, 'Update failed: ' + (err.message || res.statusText), 'error');
            return;
        }

        showMessage(msg, 'User updated successfully!', 'success');
        loadUsers();
        setTimeout(()=> {
            msg.classList.add('hidden');
            showPage('display');
        }, 1500);

    }catch(err){
        console.error(err);
        showMessage(msg, 'Update error', 'error');
    }
});


let userToDelete = null;

function openDeleteModal(id){
    userToDelete = id;
    const modal = document.getElementById('deleteModal');
    const reassignSelect = document.getElementById('reassignSelect');
    
    reassignSelect.innerHTML = '<option value="">-- Delete all content (Don\'t reassign) --</option>';

    const users = window._usersCache || [];
    users.forEach(u => {
        if(u.id === id) return; 
        const opt = document.createElement('option');
        opt.value = u.id;
        opt.textContent = `${u.id} - ${u.slug} (${u.name})`;
        reassignSelect.appendChild(opt);
    });

    modal.classList.remove('hidden');
}

function closeDeleteModal(){
    document.getElementById('deleteModal').classList.add('hidden');
    userToDelete = null;
}

document.getElementById('confirmDeleteBtn').addEventListener('click', async function(){
    if(!userToDelete) return closeDeleteModal();
    
    const reassignId = document.getElementById('reassignSelect').value;
    let url = `${siteUrl}/wp-json/wp/v2/users/${userToDelete}?force=true`;
    if(reassignId) {
        url += `&reassign=${reassignId}`;
    }

    try{
        const res = await fetch(url, { method: 'DELETE', headers });
        
        if(!res.ok){
            const err = await res.json().catch(()=>({message:'Error'}));
            showMessage(globalMsg, 'Error deleting: ' + (err.message || res.statusText), 'error');
            closeDeleteModal();
            return;
        }

        showMessage(globalMsg, 'User deleted successfully', 'success');
        closeDeleteModal();
        loadUsers();
        setTimeout(() => globalMsg.classList.add('hidden'), 3000);

    }catch(err){
        console.error(err);
        showMessage(globalMsg, 'Deletion error', 'error');
        closeDeleteModal();
    }
});

function viewUser(id){
    window.open(`${siteUrl}/?author=${id}`, '_blank');
}