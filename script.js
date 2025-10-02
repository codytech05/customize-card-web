// Global Variables
let currentSlide = 0;
let selectedTextElement = null;
let draggedElement = null;
let offsetX = 0;
let offsetY = 0;
let zoomLevel = 100;
let textIdCounter = 3;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializePages();
    initializeTextElements();
    setupEventListeners();
    updateEditorPanel();
});

// Initialize page thumbnails
function initializePages() {
    const pageList = document.getElementById('pageList');
    const slides = document.querySelectorAll('.slide');
    
    pageList.innerHTML = '';
    
    slides.forEach((slide, index) => {
        const thumbnail = document.createElement('div');
        thumbnail.className = `page-thumbnail ${index === 0 ? 'active' : ''}`;
        thumbnail.onclick = () => goToSlide(index);
        
        const img = slide.querySelector('.slide-image');
        thumbnail.innerHTML = `
            <img src="${img.src}" alt="Page ${index + 1}">
            <span class="page-number">Page ${index + 1}</span>
        `;
        
        pageList.appendChild(thumbnail);
    });
}

// Initialize text elements with drag functionality
function initializeTextElements() {
    const textElements = document.querySelectorAll('.text-element');
    
    textElements.forEach(element => {
        makeTextDraggable(element);
        makeTextSelectable(element);
    });
}

// Make text element draggable
function makeTextDraggable(element) {
    element.addEventListener('mousedown', startDrag);
    
    function startDrag(e) {
        if (e.target.tagName === 'P' && e.target.isContentEditable) {
            return; // Don't drag when editing text
        }
        
        draggedElement = element;
        const rect = element.getBoundingClientRect();
        const parentRect = element.parentElement.getBoundingClientRect();
        
        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;
        
        document.addEventListener('mousemove', drag);
        document.addEventListener('mouseup', stopDrag);
        
        e.preventDefault();
    }
    
    function drag(e) {
        if (!draggedElement) return;
        
        const parent = draggedElement.parentElement;
        const parentRect = parent.getBoundingClientRect();
        const elementRect = draggedElement.getBoundingClientRect();
        
        let newX = e.clientX - parentRect.left - offsetX;
        let newY = e.clientY - parentRect.top - offsetY;
        
        // Boundary constraints
        const maxX = parentRect.width - elementRect.width;
        const maxY = parentRect.height - elementRect.height;
        
        newX = Math.max(0, Math.min(newX, maxX));
        newY = Math.max(0, Math.min(newY, maxY));
        
        draggedElement.style.left = newX + 'px';
        draggedElement.style.top = newY + 'px';
        draggedElement.style.transform = 'none';
        
        e.preventDefault();
    }
    
    function stopDrag() {
        draggedElement = null;
        document.removeEventListener('mousemove', drag);
        document.removeEventListener('mouseup', stopDrag);
    }
}

// Make text element selectable
function makeTextSelectable(element) {
    element.addEventListener('click', function(e) {
        selectTextElement(element);
    });
}

// Select text element
function selectTextElement(element) {
    // Remove previous selection
    if (selectedTextElement) {
        selectedTextElement.classList.remove('selected');
    }
    
    // Add new selection
    selectedTextElement = element;
    element.classList.add('selected');
    
    // Update editor panel
    updateEditorPanel();
}

// Update editor panel with selected text properties
function updateEditorPanel() {
    if (!selectedTextElement) {
        document.getElementById('textContent').value = '';
        return;
    }
    
    const textP = selectedTextElement.querySelector('p');
    const computedStyle = window.getComputedStyle(textP);
    
    // Update text content
    document.getElementById('textContent').value = textP.textContent;
    
    // Update font family
    const fontFamily = computedStyle.fontFamily;
    document.getElementById('fontFamily').value = fontFamily;
    
    // Update font size
    const fontSize = parseInt(computedStyle.fontSize);
    document.getElementById('fontSize').value = fontSize;
    document.getElementById('fontSizeValue').textContent = fontSize;
    
    // Update font color
    const color = rgbToHex(computedStyle.color);
    document.getElementById('fontColor').value = color;
    
    // Update font weight
    document.getElementById('fontWeight').value = computedStyle.fontWeight;
    
    // Sync text content changes
    const textContent = document.getElementById('textContent');
    textContent.oninput = function() {
        if (selectedTextElement) {
            selectedTextElement.querySelector('p').textContent = this.value;
        }
    };
}

// Apply font family
function applyFontFamily() {
    if (!selectedTextElement) return;
    
    const fontFamily = document.getElementById('fontFamily').value;
    selectedTextElement.querySelector('p').style.fontFamily = fontFamily;
}

// Apply font size
function applyFontSize() {
    if (!selectedTextElement) return;
    
    const fontSize = document.getElementById('fontSize').value;
    document.getElementById('fontSizeValue').textContent = fontSize;
    selectedTextElement.querySelector('p').style.fontSize = fontSize + 'px';
}

// Apply font color
function applyFontColor() {
    if (!selectedTextElement) return;
    
    const color = document.getElementById('fontColor').value;
    selectedTextElement.querySelector('p').style.color = color;
}

// Upload and change image for current slide
function uploadImage() {
    const fileInput = document.getElementById('imageUpload');
    const file = fileInput.files[0];
    
    if (!file) return;
    
    // Check if file is an image
    if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const activeSlide = document.querySelector('.slide.active');
        if (!activeSlide) return;
        
        const slideImage = activeSlide.querySelector('.slide-image');
        slideImage.src = e.target.result;
        
        // Update thumbnail
        const thumbnails = document.querySelectorAll('.page-thumbnail');
        if (thumbnails[currentSlide]) {
            const thumbImg = thumbnails[currentSlide].querySelector('img');
            thumbImg.src = e.target.result;
        }
    };
    
    reader.readAsDataURL(file);
    
    // Clear the input
    fileInput.value = '';
}

// Delete image from current slide
function deleteImage() {
    const activeSlide = document.querySelector('.slide.active');
    if (!activeSlide) return;
    
    if (confirm('Are you sure you want to remove this image? The slide will show a placeholder.')) {
        const slideImage = activeSlide.querySelector('.slide-image');
        
        // Set to a placeholder or solid color background
        slideImage.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="711"%3E%3Crect width="400" height="711" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" fill="%23999"%3ENo Image%3C/text%3E%3C/svg%3E';
        
        // Update thumbnail
        const thumbnails = document.querySelectorAll('.page-thumbnail');
        if (thumbnails[currentSlide]) {
            const thumbImg = thumbnails[currentSlide].querySelector('img');
            thumbImg.src = slideImage.src;
        }
    }
}

// Apply font weight
function applyFontWeight() {
    if (!selectedTextElement) return;
    
    const fontWeight = document.getElementById('fontWeight').value;
    selectedTextElement.querySelector('p').style.fontWeight = fontWeight;
}

// Apply text alignment
function applyTextAlign(align) {
    if (!selectedTextElement) return;
    
    selectedTextElement.querySelector('p').style.textAlign = align;
    
    // Update button states
    const buttons = document.querySelectorAll('.align-buttons button');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.closest('button').classList.add('active');
}

// Add new text element
function addNewText() {
    const activeSlide = document.querySelector('.slide.active');
    if (!activeSlide) return;
    
    const newTextElement = document.createElement('div');
    newTextElement.className = 'text-element';
    newTextElement.setAttribute('data-id', `text-${textIdCounter++}`);
    newTextElement.style.top = '50%';
    newTextElement.style.left = '50%';
    newTextElement.style.transform = 'translate(-50%, -50%)';
    
    const textP = document.createElement('p');
    textP.contentEditable = 'true';
    textP.textContent = 'New Text';
    
    newTextElement.appendChild(textP);
    activeSlide.appendChild(newTextElement);
    
    // Initialize drag and select functionality
    makeTextDraggable(newTextElement);
    makeTextSelectable(newTextElement);
    
    // Select the new text
    selectTextElement(newTextElement);
}

// Delete selected text
function deleteSelectedText() {
    if (!selectedTextElement) {
        alert('Please select a text element to delete');
        return;
    }
    
    if (confirm('Are you sure you want to delete this text?')) {
        selectedTextElement.remove();
        selectedTextElement = null;
        updateEditorPanel();
    }
}

// Slide Navigation
function nextSlide() {
    const slides = document.querySelectorAll('.slide');
    if (currentSlide < slides.length - 1) {
        goToSlide(currentSlide + 1);
    }
}

function previousSlide() {
    if (currentSlide > 0) {
        goToSlide(currentSlide - 1);
    }
}

function goToSlide(index) {
    const slides = document.querySelectorAll('.slide');
    const indicators = document.querySelectorAll('.indicator');
    const thumbnails = document.querySelectorAll('.page-thumbnail');
    
    // Remove active class from all
    slides.forEach(slide => slide.classList.remove('active'));
    indicators.forEach(indicator => indicator.classList.remove('active'));
    thumbnails.forEach(thumb => thumb.classList.remove('active'));
    
    // Add active class to current
    slides[index].classList.add('active');
    indicators[index].classList.add('active');
    thumbnails[index].classList.add('active');
    
    currentSlide = index;
    
    // Clear text selection when changing slides
    if (selectedTextElement) {
        selectedTextElement.classList.remove('selected');
        selectedTextElement = null;
        updateEditorPanel();
    }
}

// Zoom functionality
function zoomIn() {
    if (zoomLevel < 150) {
        zoomLevel += 10;
        updateZoom();
    }
}

function zoomOut() {
    if (zoomLevel > 50) {
        zoomLevel -= 10;
        updateZoom();
    }
}

function updateZoom() {
    const canvas = document.getElementById('canvas');
    canvas.style.transform = `scale(${zoomLevel / 100})`;
    document.getElementById('zoomLevel').textContent = zoomLevel + '%';
}

// Utility function: RGB to Hex
function rgbToHex(rgb) {
    if (rgb.startsWith('#')) return rgb;
    
    const values = rgb.match(/\d+/g);
    if (!values || values.length < 3) return '#000000';
    
    const r = parseInt(values[0]);
    const g = parseInt(values[1]);
    const b = parseInt(values[2]);
    
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// Setup additional event listeners
function setupEventListeners() {
    // Click outside to deselect
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.text-element') && !e.target.closest('.right-sidebar')) {
            if (selectedTextElement) {
                selectedTextElement.classList.remove('selected');
                selectedTextElement = null;
                updateEditorPanel();
            }
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Delete key to remove selected text
        if (e.key === 'Delete' && selectedTextElement && document.activeElement.tagName !== 'TEXTAREA' && document.activeElement.tagName !== 'INPUT') {
            deleteSelectedText();
        }
        
        // Arrow keys for slide navigation
        if (e.key === 'ArrowRight') {
            nextSlide();
        } else if (e.key === 'ArrowLeft') {
            previousSlide();
        }
    });
}

// Header button functions
function goBack() {
    if (confirm('Are you sure you want to go back? Any unsaved changes will be lost.')) {
        window.history.back();
    }
}

function customizePages() {
    alert('Customize Pages feature - Coming soon!');
}
