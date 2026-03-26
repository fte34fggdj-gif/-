// Library JavaScript for Video Management
document.addEventListener('DOMContentLoaded', function() {
    loadVideos();
    setupFilterButtons();
    setupSearch();
    setupVideoPlayer();
    handleURLParams();
});

let allVideos = [];
let currentFilter = 'all';
let currentVideo = null;

// Load all videos from folders
async function loadVideos() {
    const videosGrid = document.getElementById('videosGrid');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const noVideos = document.getElementById('noVideos');
    
    if (!videosGrid) return;

    try {
        // Show loading
        loadingSpinner.style.display = 'flex';
        videosGrid.style.display = 'none';
        noVideos.style.display = 'none';

        // Load videos from different categories
        const [lessons, reviews, experiments] = await Promise.all([
            loadVideosFromFolder('lessons'),
            loadVideosFromFolder('reviews'),
            loadVideosFromFolder('experiments')
        ]);

        allVideos = [
            ...lessons.map(v => ({...v, category: 'lessons'})),
            ...reviews.map(v => ({...v, category: 'reviews'})),
            ...experiments.map(v => ({...v, category: 'experiments'}))
        ];

        // Sort videos by name
        allVideos.sort((a, b) => a.title.localeCompare(b.title, 'ar'));

        // Display videos
        displayVideos(allVideos);

        // Hide loading
        loadingSpinner.style.display = 'none';
        videosGrid.style.display = 'grid';

        if (allVideos.length === 0) {
            noVideos.style.display = 'block';
            videosGrid.style.display = 'none';
        }

    } catch (error) {
        console.error('Error loading videos:', error);
        loadingSpinner.style.display = 'none';
        videosGrid.innerHTML = `
            <div class="error-message">
                <p>حدث خطأ في تحميل الفيديوهات. يرجى المحاولة مرة أخرى.</p>
            </div>
        `;
    }
}

// Load videos from a specific folder
async function loadVideosFromFolder(folder) {
    // Use the VideoScanner for automatic video detection
    const scanner = new VideoScanner();
    const allVideos = await scanner.getAllVideos();
    return allVideos[folder] || [];
}

// Display videos in the grid
function displayVideos(videos) {
    const videosGrid = document.getElementById('videosGrid');
    if (!videosGrid) return;

    if (videos.length === 0) {
        videosGrid.innerHTML = `
            <div class="no-videos">
                <p>لا توجد فيديوهات في هذا القسم حالياً</p>
            </div>
        `;
        return;
    }

    videosGrid.innerHTML = videos.map(video => createLibraryVideoCard(video)).join('');

    // Add click handlers
    document.querySelectorAll('.video-card').forEach(card => {
        card.addEventListener('click', function() {
            const videoId = this.dataset.videoId;
            playVideo(videoId);
        });
    });
}

// Create video card for library
function createLibraryVideoCard(video) {
    return `
        <div class="video-card" data-video-id="${video.id}">
            <div class="video-thumbnail">
                <img src="https://via.placeholder.com/400x200/3498db/ffffff?text=${encodeURIComponent(video.title)}" 
                     alt="${video.title}" 
                     onerror="this.style.display='none'">
            </div>
            <div class="video-info">
                <h3 class="video-title">${video.title}</h3>
                <p class="video-description">${video.description}</p>
                <div class="video-meta">
                    <span class="video-category ${video.category}">${getCategoryName(video.category)}</span>
                    <span class="video-duration">${formatDuration(video.duration)}</span>
                    <span class="video-size">${formatFileSize(video.size)}</span>
                </div>
            </div>
        </div>
    `;
}

// Setup filter buttons
function setupFilterButtons() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            // Update active state
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Filter videos
            currentFilter = this.dataset.category;
            filterVideos();
        });
    });
}

// Filter videos by category
function filterVideos() {
    const filteredVideos = currentFilter === 'all' 
        ? allVideos 
        : allVideos.filter(video => video.category === currentFilter);
    
    displayVideos(filteredVideos);
}

// Setup search functionality
function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.querySelector('.search-btn');
    
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            searchVideos();
        });
        
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchVideos();
            }
        });
    }
    
    if (searchBtn) {
        searchBtn.addEventListener('click', searchVideos);
    }
}

// Search videos
function searchVideos() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (!searchTerm) {
        filterVideos();
        return;
    }
    
    const filteredVideos = allVideos.filter(video => 
        video.title.toLowerCase().includes(searchTerm) ||
        video.description.toLowerCase().includes(searchTerm)
    );
    
    displayVideos(filteredVideos);
}

// Setup video player
function setupVideoPlayer() {
    const video = document.getElementById('mainVideo');
    if (video) {
        // Add event listeners for video player
        video.addEventListener('loadstart', () => console.log('Video loading started'));
        video.addEventListener('loadeddata', () => console.log('Video data loaded'));
        video.addEventListener('error', (e) => {
            console.error('Video error:', e);
            alert('حدث خطأ في تحميل الفيديو. يرجى المحاولة مرة أخرى.');
        });
    }
}

// Play video
function playVideo(videoId) {
    const video = allVideos.find(v => v.id === videoId);
    if (!video) return;
    
    currentVideo = video;
    
    // Update video player
    const videoPlayer = document.getElementById('videoPlayer');
    const mainVideo = document.getElementById('mainVideo');
    const videoTitle = document.getElementById('videoTitle');
    const videoDescription = document.getElementById('videoDescription');
    const videoCategory = document.getElementById('videoCategory');
    const videoDuration = document.getElementById('videoDuration');
    const videoSize = document.getElementById('videoSize');
    const videosLibrary = document.getElementById('videosLibrary');
    
    if (videoPlayer && mainVideo && videoTitle) {
        // Set video source
        const videoPath = `${video.category}/${video.fileName}`;
        mainVideo.src = videoPath;
        
        // Update video info
        videoTitle.textContent = video.title;
        videoDescription.textContent = video.description;
        videoCategory.textContent = getCategoryName(video.category);
        videoDuration.textContent = formatDuration(video.duration);
        videoSize.textContent = formatFileSize(video.size);
        
        // Show video player, hide library
        videoPlayer.style.display = 'block';
        if (videosLibrary) videosLibrary.style.display = 'none';
        
        // Load and play video
        mainVideo.load();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Close video player
function closeVideoPlayer() {
    const videoPlayer = document.getElementById('videoPlayer');
    const videosLibrary = document.getElementById('videosLibrary');
    const mainVideo = document.getElementById('mainVideo');
    
    if (videoPlayer && videosLibrary && mainVideo) {
        // Stop video
        mainVideo.pause();
        mainVideo.src = '';
        
        // Hide player, show library
        videoPlayer.style.display = 'none';
        videosLibrary.style.display = 'block';
        
        currentVideo = null;
    }
}

// Handle URL parameters
function handleURLParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const videoId = urlParams.get('video');
    const category = urlParams.get('category');
    
    // Handle category filter
    if (category) {
        currentFilter = category;
        const filterBtn = document.querySelector(`[data-category="${category}"]`);
        if (filterBtn) {
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            filterBtn.classList.add('active');
        }
    }
    
    // Handle specific video
    if (videoId) {
        setTimeout(() => playVideo(videoId), 1000);
    }
}

// Utility functions
function getCategoryName(category) {
    const categories = {
        'lessons': 'الدروس العلمية',
        'reviews': 'المراجعات النهائية',
        'experiments': 'التجارب العملية'
    };
    return categories[category] || 'غير مصنف';
}

function formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Error handling
window.addEventListener('error', function(e) {
    console.error('JavaScript error:', e.error);
});

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (currentVideo) {
        if (e.key === 'Escape') {
            closeVideoPlayer();
        }
    }
});
