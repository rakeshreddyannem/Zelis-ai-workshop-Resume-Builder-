document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('resume-form');
    const generateBtn = document.getElementById('generate-btn');
    const downloadBtn = document.getElementById('download-btn');
    const loadingOverlay = document.getElementById('loading-overlay');
    const resumeDocument = document.getElementById('resume-document');
    const previewStatus = document.getElementById('preview-status');
    const API_URL = 'http://127.0.0.1:5000/generate-resume';

    // Fetch integration
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Collect data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Map fullName to name for backend consistency if needed
        if (data.fullName && !data.name) {
            data.name = data.fullName;
        }
        
        // UI Loading State
        setLoadingState(true);
        
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to generate resume');
            }
            
            if (result.resume) {
                renderResume(result.resume);
                previewStatus.innerHTML = '<i class="fa-solid fa-check text-success" style="color:var(--success-color)"></i> Resume generated successfully';
                downloadBtn.disabled = false;
            } else {
                throw new Error('Invalid response from server: Resume content missing');
            }
        } catch (error) {
            console.error('Error generating resume:', error);
            previewStatus.innerHTML = '<i class="fa-solid fa-circle-exclamation text-danger" style="color:var(--danger-color)"></i> Error generating resume';
            alert(`An error occurred: ${error.message}. Please check if the backend is running on port 5000.`);
        } finally {
            setLoadingState(false);
        }
    });
    
    function setLoadingState(isLoading) {
        if (isLoading) {
            loadingOverlay.classList.remove('hidden');
            generateBtn.disabled = true;
            generateBtn.innerHTML = '<div class="spinner" style="width: 20px; height: 20px; border-width: 2px;"></div> Generating...';
        } else {
            loadingOverlay.classList.add('hidden');
            generateBtn.disabled = false;
            generateBtn.innerHTML = '<span>Generate AI Resume</span><i class="fa-solid fa-wand-magic-sparkles"></i>';
        }
    }
    
    function renderResume(markdown) {
        resumeDocument.classList.remove('empty-state');
        
        // Use marked.js to convert Markdown to HTML
        if (typeof marked !== 'undefined') {
            let htmlContent = marked.parse(markdown);
            resumeDocument.innerHTML = htmlContent;
        } else {
            // Fallback if marked is not loaded
            resumeDocument.innerHTML = `<pre style="white-space: pre-wrap;">${markdown}</pre>`;
        }
    }
    
    // PDF Generation using html2pdf.js
    downloadBtn.addEventListener('click', () => {
        const element = document.getElementById('resume-document');
        const name = document.getElementById('fullName').value || 'Resume';
        
        const opt = {
            margin:       10,
            filename:     `${name.replace(/\s+/g, '_')}_Resume.pdf`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        
        // Save as PDF
        html2pdf().set(opt).from(element).save();
    });
});
