function expandPreview(id) {
    const iframe = document.getElementById(id);
    if (!document.fullscreenElement) {
        iframe.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
}

// Upload progress and notification
document.addEventListener('DOMContentLoaded', function () {
    const uploadForm = document.getElementById('uploadForm');
    const progressContainer = document.getElementById('progressContainer');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');

    if (uploadForm) {
        uploadForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const formData = new FormData(uploadForm);
            const xhr = new XMLHttpRequest();

            xhr.open('POST', '/upload', true);

            xhr.upload.onprogress = function (event) {
                if (event.lengthComputable) {
                    const percent = Math.round((event.loaded / event.total) * 100);
                    progressBar.value = percent;
                    progressText.textContent = percent + '%';
                }
            };

            xhr.onloadstart = function () {
                progressContainer.style.display = 'block';
                progressBar.value = 0;
                progressText.textContent = '0%';
            };

            xhr.onload = function () {
                progressBar.value = 100;
                progressText.textContent = '100%';
                showNotification('File uploaded successfully!');
                setTimeout(function () {
                    window.location.href = 'index.html';
                }, 1200);
            };

            xhr.onerror = function () {
                alert('Upload failed.');
                progressContainer.style.display = 'none';
            };

            xhr.send(formData);
        });
    }
});

function showNotification(message) {
    let notif = document.createElement('div');
    notif.textContent = message;
    notif.style.position = 'fixed';
    notif.style.bottom = '30px';
    notif.style.right = '30px';
    notif.style.background = '#0078d4';
    notif.style.color = '#fff';
    notif.style.padding = '1rem 2rem';
    notif.style.borderRadius = '8px';
    notif.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
    notif.style.zIndex = '9999';
    document.body.appendChild(notif);
    setTimeout(() => {
        notif.remove();
    }, 1000);
}

// Generic function to load latest file preview
async function loadLatestFile(apiUrl, containerId) {
    try {
        const res = await fetch(apiUrl);
        if (!res.ok) throw new Error('No file found');
        const latestFile = await res.json();

        const container = document.getElementById(containerId);
        if (!container) return;

        let previewHtml = '';
        const ext = latestFile.name.split('.').pop().toLowerCase();
        if (ext === 'pdf') {
            previewHtml = `<iframe src="${latestFile.url}" width="100%" height="600px" style="border:1px solid #ccc; border-radius:4px;" id="previewFrame"></iframe>`;
        } else if (['docx', 'doc', 'ppt', 'pptx', 'xls', 'xlsx'].includes(ext)) {
            previewHtml = `<iframe src="https://view.officeapps.live.com/op/embed.aspx?src=${window.location.origin}/${latestFile.url}" width="100%" height="400px" style="border:1px solid #ccc; border-radius:4px;" id="previewFrame"></iframe>`;
        } else {
            previewHtml = `<em>Preview not available for this file type.</em>`;
        }

        container.innerHTML = `
            <strong>File:</strong> <a href="${latestFile.url}" target="_blank">${latestFile.name}</a><br>
            <strong>Date Uploaded:</strong> ${latestFile.date}
            <div style="margin-top:0.5rem;">
                ${previewHtml}
                <a href="${latestFile.url}" download style="padding:0.5rem 1rem; background:#005a9e; color:#fff; border-radius:4px; text-decoration:none; margin-left:0.5rem;">Download</a>
                <button onclick="expandPreview('previewFrame')" style="padding:0.5rem 1rem; background:#0078d4; color:#fff; border-radius:4px; border:none; margin-left:0.5rem; cursor:pointer;">Expand</button>
            </div>
        `;
    } catch (err) {
        const container = document.getElementById(containerId);
        if (container) container.innerHTML = '<em>No file found.</em>';
    }
}

// Only call the loader for containers that exist on the page
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('latestOrdinance')) {
        loadLatestFile('/api/latest-ordinance', 'latestOrdinance');
    }
    if (document.getElementById('latestResolution')) {
        loadLatestFile('/api/latest-resolution', 'latestResolution');
    }
});