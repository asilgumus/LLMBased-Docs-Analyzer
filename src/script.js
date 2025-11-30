const fileInput = document.getElementById("docAttach");
const fileDropZone = document.getElementById("drop-zone");
const fileInfo = document.getElementById("file-info");
const fileName = document.getElementById("file-name");
const removeButton = document.getElementById("remove-file-button");
const submitButton = document.getElementById("submit-button");
const loadingArea = document.getElementById("loading-area");
const responseArea = document.getElementById("response-area");
const responseContent = document.getElementById("response-content");
const copyBtn = document.getElementById("copy-btn");

// Handle File Selection
fileInput.addEventListener("change", handleFileSelect);

// Drag and Drop Support
fileDropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    fileDropZone.classList.add("border-blue-500", "bg-gray-800/50");
});

fileDropZone.addEventListener("dragleave", () => {
    fileDropZone.classList.remove("border-blue-500", "bg-gray-800/50");
});

fileDropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    fileDropZone.classList.remove("border-blue-500", "bg-gray-800/50");

    if (e.dataTransfer.files.length > 0) {
        fileInput.files = e.dataTransfer.files;
        handleFileSelect();
    }
});

function handleFileSelect() {
    if (fileInput.files.length > 0) {
        fileInfo.classList.remove("hidden");
        fileInfo.classList.add("flex");
        fileName.textContent = fileInput.files[0].name;
        submitButton.disabled = false;
    }
}

// Remove File
removeButton.addEventListener("click", function () {
    fileInput.value = "";
    fileInfo.classList.add("hidden");
    fileInfo.classList.remove("flex");
    submitButton.disabled = true;
    responseArea.classList.add("hidden");
});

// Submit File
submitButton.addEventListener('click', (event) => {
    event.preventDefault();

    if (!fileInput.files.length) {
        alert("Lütfen bir dosya seçin!");
        return;
    }

    // Reset UI
    responseArea.classList.add("hidden");
    responseContent.innerHTML = "";
    loadingArea.classList.remove("hidden");
    submitButton.disabled = true;
    submitButton.innerHTML = `<span>Processing...</span>`;

    const formData = new FormData();
    formData.append('file', fileInput.files[0]);

    fetch('http://localhost:3000/upload', {
        method: 'POST',
        body: formData
    })
        .then(res => {
            if (!res.ok) throw new Error('Network response was not ok');
            return res.json();
        })
        .then(data => {
            console.log('Success:', data);

            // Parse Markdown
            const htmlContent = marked.parse(data.aiResponse);
            responseContent.innerHTML = htmlContent;

            loadingArea.classList.add("hidden");
            responseArea.classList.remove("hidden");
        })
        .catch(err => {
            console.error('Error:', err);
            loadingArea.classList.add("hidden");
            alert('Dosya yüklenirken bir hata oluştu. Lütfen tekrar deneyin.');
        })
        .finally(() => {
            submitButton.disabled = false;
            submitButton.innerHTML = `<span>Summarize Document</span>
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>`;
        });
});

// Copy to Clipboard
copyBtn.addEventListener('click', () => {
    const text = responseContent.innerText;
    navigator.clipboard.writeText(text).then(() => {
        const originalText = copyBtn.innerText;
        copyBtn.innerText = "Copied!";
        setTimeout(() => {
            copyBtn.innerText = originalText;
        }, 2000);
    });
});
