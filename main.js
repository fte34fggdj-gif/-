// Main JavaScript for Homepage
document.addEventListener('DOMContentLoaded', function() {
    loadFeaturedVideos();
    setupSmoothScrolling();
    setupNavigation();
});

// Load featured videos
async function loadFeaturedVideos() {
    const featuredContainer = document.getElementById('featuredVideos');
    if (!featuredContainer) return;

    try {
        // Show loading state
        featuredContainer.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

        // Simulate loading videos (replace with actual video loading)
        const featuredVideos = await getFeaturedVideos();
        
        if (featuredVideos.length === 0) {
            featuredContainer.innerHTML = `
                <div class="no-videos">
                    <p>سيتم إضافة الفيديوهات المميزة قريباً</p>
                </div>
            `;
            return;
        }

        featuredContainer.innerHTML = featuredVideos.map(video => createVideoCard(video)).join('');
        
        // Add click handlers to video cards
        document.querySelectorAll('.video-card').forEach(card => {
            card.addEventListener('click', function() {
                const videoId = this.dataset.videoId;
                window.location.href = `library.html?video=${videoId}`;
            });
        });

    } catch (error) {
        console.error('Error loading featured videos:', error);
        featuredContainer.innerHTML = `
            <div class="error-message">
                <p>حدث خطأ في تحميل الفيديوهات. يرجى المحاولة مرة أخرى.</p>
            </div>
        `;
    }
}

// Get featured videos (mock data - replace with actual implementation)
async function getFeaturedVideos() {
    // This would typically fetch from an API or scan video folders
    return [
        {
            id: 'video1',
            title: 'مقدمة في علم الأحياء',
            description: 'شرح أساسيات علم الأحياء ومكونات الخلية',
            category: 'lessons',
            duration: '15:30',
            thumbnail: null
        },
        {
            id: 'video2',
            title: 'مراجعة الفصل الأول',
            description: 'ملخص شامل للفصل الأول من منهج العلوم',
            category: 'reviews',
            duration: '25:45',
            thumbnail: null
        },
        {
            id: 'video3',
            title: 'تجربة تفاعل المواد',
            description: 'تجربة عملية توضيحية للتفاعلات الكيميائية',
            category: 'experiments',
            duration: '12:20',
            thumbnail: null
        }
    ];
}

// Create video card HTML
function createVideoCard(video) {
    return `
        <div class="video-card" data-video-id="${video.id}">
            <div class="video-thumbnail">
                ${video.thumbnail ? `<img src="${video.thumbnail}" alt="${video.title}">` : ''}
            </div>
            <div class="video-info">
                <h3 class="video-title">${video.title}</h3>
                <p class="video-description">${video.description}</p>
                <div class="video-meta">
                    <span class="video-category ${video.category}">${getCategoryName(video.category)}</span>
                    <span class="video-duration">${video.duration}</span>
                </div>
            </div>
        </div>
    `;
}

// Get category name in Arabic
function getCategoryName(category) {
    const categories = {
        'lessons': 'الدروس العلمية',
        'reviews': 'المراجعات النهائية',
        'experiments': 'التجارب العملية'
    };
    return categories[category] || 'غير مصنف';
}

// Setup smooth scrolling
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Setup navigation active state
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Set active link based on current page
    const currentPage = window.location.pathname.split('/').pop();
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        
        if (currentPage === 'index.html' && link.getAttribute('href') === '#home') {
            link.classList.add('active');
        } else if (currentPage === 'library.html' && link.getAttribute('href') === 'library.html') {
            link.classList.add('active');
        }
    });
    
    // Add click handlers
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// Utility functions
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

// Performance monitoring
window.addEventListener('load', function() {
    const loadTime = performance.now();
    console.log(`Page loaded in ${loadTime.toFixed(2)}ms`);
});
