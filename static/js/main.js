document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-btn');
    const heroSection = document.getElementById('hero');
    const uploadSection = document.getElementById('upload-section');
    const processingSection = document.getElementById('processing-section');
    const resultSection = document.getElementById('result-section');
    
    // Navigation
    startBtn.addEventListener('click', () => {
        showSection(uploadSection);
    });

    // File Upload Logic
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');

    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        handleFiles(e.dataTransfer.files);
    });

    fileInput.addEventListener('change', () => {
        handleFiles(fileInput.files);
    });

    function handleFiles(files) {
        if (files.length > 0) {
            uploadFile(files[0]);
        }
    }

    function uploadFile(file) {
        // Show processing
        showSection(processingSection);

        const formData = new FormData();
        formData.append('file', file);

        fetch('/upload', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                alert(data.error);
                showSection(uploadSection);
            } else {
                updateResults(data);
                showSection(resultSection);
                initARPreview();
            }
        })
        .catch(err => {
            console.error(err);
            alert("An error occurred during upload.");
            showSection(uploadSection);
        });
    }

    function updateResults(data) {
        document.getElementById('uploaded-image').src = data.image_url;
        document.getElementById('node-count').textContent = data.nodes;
        document.getElementById('edge-count').textContent = data.edges;
        document.getElementById('symmetry-score').textContent = data.symmetry;
        document.getElementById('pattern-type').textContent = data.pattern_type || 'Geometric';
        document.getElementById('math-sig').textContent = data.mathematical_signature || 'N/A';
    }

    function showSection(section) {
        document.querySelectorAll('section').forEach(s => {
            s.classList.remove('active-section');
            s.style.display = 'none';
        });
        section.style.display = 'flex';
        // Force reflow
        void section.offsetWidth; 
        section.classList.add('active-section');
    }

    // Camera AR Logic
    function initARPreview() {
        const container = document.getElementById('ar-canvas-container');
        container.innerHTML = ''; // Clear previous content

        // Create Video Element
        const video = document.createElement('video');
        video.setAttribute('autoplay', '');
        video.setAttribute('muted', '');
        video.setAttribute('playsinline', '');
        video.id = 'camera-feed';
        container.appendChild(video);

        // Create Overlay Image
        const overlay = document.createElement('img');
        overlay.src = document.getElementById('uploaded-image').src;
        overlay.className = 'ar-overlay';
        container.appendChild(overlay);

        // Access Camera
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
                .then(function(stream) {
                    video.srcObject = stream;
                    video.play();
                })
                .catch(function(error) {
                    console.error("Camera access denied:", error);
                    container.innerHTML = '<p class="error-msg"><i class="fa-solid fa-triangle-exclamation"></i> Camera Access Required for AR</p>';
                });
        } else {
            container.innerHTML = '<p class="error-msg">AR not supported on this browser.</p>';
        }
    }
});
