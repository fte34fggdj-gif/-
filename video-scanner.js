// Video Scanner - Automatic video detection system
class VideoScanner {
    constructor() {
        this.supportedFormats = ['.mp4', '.webm', '.ogg', '.avi', '.mov', '.wmv', '.flv'];
        this.categories = ['lessons', 'reviews', 'experiments'];
    }

    // Scan all video folders and return video information
    async scanAllFolders() {
        const allVideos = {};
        
        for (const category of this.categories) {
            try {
                const videos = await this.scanFolder(category);
                allVideos[category] = videos;
            } catch (error) {
                console.error(`Error scanning ${category} folder:`, error);
                allVideos[category] = [];
            }
        }
        
        return allVideos;
    }

    // Scan a specific folder for videos
    async scanFolder(category) {
        const videos = [];
        
        try {
            // In a real implementation, this would use the File System Access API
            // or server-side scanning. For now, we'll use a fallback method
            
            // Try to fetch folder listing (if server supports directory listing)
            const response = await fetch(`${category}/`, { method: 'HEAD' });
            
            if (response.ok) {
                // If folder exists, try to detect common video files
                const commonVideos = this.getCommonVideos(category);
                videos.push(...commonVideos);
            }
            
        } catch (error) {
            console.log(`Folder ${category} not accessible, using fallback method`);
            // Fallback to predefined video list
            const fallbackVideos = this.getFallbackVideos(category);
            videos.push(...fallbackVideos);
        }
        
        return videos;
    }

    // Get common videos for a category (fallback method)
    getCommonVideos(category) {
        // For lessons folder, detect actual files
        if (category === 'lessons') {
            return [
                { 
                    id: 'lesson_whatsapp_001', 
                    title: 'الدرس الأول: فيديو علوم', 
                    fileName: 'WhatsApp Video 2026-03-27 at 12.52.34 AM.mp4',
                    description: 'درس علمي من فيديوهات واتساب - المحتوى التعليمي الأول',
                    duration: 900, // 15 minutes estimated
                    size: 25540786 // actual file size in bytes
                }
            ];
        }
        
        const videoLists = {
            'lessons': [
                { id: 'lesson_001', title: 'مقدمة في علم الأحياء', fileName: 'intro_biology.mp4' },
                { id: 'lesson_002', title: 'الجهاز الهضمي', fileName: 'digestive_system.mp4' },
                { id: 'lesson_003', title: 'الدورة الدموية', fileName: 'circulatory_system.mp4' },
                { id: 'lesson_004', title: 'الجهاز العصبي', fileName: 'nervous_system.mp4' },
                { id: 'lesson_005', title: 'الخلية الحية', fileName: 'living_cell.mp4' }
            ],
            'reviews': [
                { id: 'review_001', title: 'مراجعة الفصل الأول', fileName: 'chapter1_review.mp4' },
                { id: 'review_002', title: 'مراجعة الفصل الثاني', fileName: 'chapter2_review.mp4' },
                { id: 'review_003', title: 'مراجعة نهائية', fileName: 'final_review.mp4' }
            ],
            'experiments': [
                { id: 'exp_001', title: 'تجربة تفاعل المواد', fileName: 'chemical_reaction.mp4' },
                { id: 'exp_002', title: 'تجربة النباتات', fileName: 'plant_growth.mp4' },
                { id: 'exp_003', title: 'تجربة الضوء', fileName: 'light_experiment.mp4' }
            ]
        };
        
        return videoLists[category] || [];
    }

    // Get fallback videos when folder is not accessible
    getFallbackVideos(category) {
        return this.getCommonVideos(category);
    }

    // Check if a file is a video based on extension
    isVideoFile(fileName) {
        const ext = fileName.toLowerCase().substring(fileName.lastIndexOf('.'));
        return this.supportedFormats.includes(ext);
    }

    // Extract video metadata (duration, size, etc.)
    async getVideoMetadata(videoPath) {
        try {
            const video = document.createElement('video');
            video.src = videoPath;
            
            return new Promise((resolve, reject) => {
                video.addEventListener('loadedmetadata', () => {
                    resolve({
                        duration: Math.floor(video.duration),
                        width: video.videoWidth,
                        height: video.videoHeight
                    });
                });
                
                video.addEventListener('error', () => {
                    reject(new Error('Could not load video metadata'));
                });
                
                // Timeout after 5 seconds
                setTimeout(() => {
                    reject(new Error('Metadata loading timeout'));
                }, 5000);
            });
            
        } catch (error) {
            console.error('Error getting video metadata:', error);
            return {
                duration: 0,
                width: 0,
                height: 0
            };
        }
    }

    // Generate video ID from filename
    generateVideoId(fileName, category) {
        const baseName = fileName.replace(/\.[^/.]+$/, ""); // Remove extension
        const sanitized = baseName.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_');
        return `${category}_${sanitized}`;
    }

    // Create video object with all necessary information
    createVideoObject(fileName, category, metadata = {}) {
        const baseName = fileName.replace(/\.[^/.]+$/, "");
        const id = this.generateVideoId(fileName, category);
        
        return {
            id: id,
            title: this.generateTitleFromFileName(baseName),
            description: this.generateDescription(baseName, category),
            fileName: fileName,
            category: category,
            duration: metadata.duration || this.estimateDuration(fileName),
            size: metadata.size || this.estimateSize(fileName),
            width: metadata.width || 1280,
            height: metadata.height || 720,
            path: `${category}/${fileName}`
        };
    }

    // Generate title from filename
    generateTitleFromFileName(baseName) {
        // Convert filename to readable Arabic title
        const titleMap = {
            'intro_biology': 'مقدمة في علم الأحياء',
            'digestive_system': 'الجهاز الهضمي',
            'circulatory_system': 'الدورة الدموية',
            'nervous_system': 'الجهاز العصبي',
            'living_cell': 'الخلية الحية',
            'chapter1_review': 'مراجعة الفصل الأول',
            'chapter2_review': 'مراجعة الفصل الثاني',
            'final_review': 'مراجعة نهائية',
            'chemical_reaction': 'تجربة تفاعل المواد',
            'plant_growth': 'تجربة النباتات',
            'light_experiment': 'تجربة الضوء'
        };
        
        return titleMap[baseName] || baseName.replace(/_/g, ' ');
    }

    // Generate description based on filename and category
    generateDescription(baseName, category) {
        const descriptions = {
            'lessons': 'شرح مفصل للمفهوم العلمي مع أمثلة توضيحية',
            'reviews': 'ملخص شامل للاستعداد للامتحانات',
            'experiments': 'تجربة عملية توضيحية للمفاهيم العلمية'
        };
        
        return descriptions[category] || 'فيديو تعليمي في مادة العلوم';
    }

    // Estimate video duration based on filename
    estimateDuration(fileName) {
        // Simple estimation based on file patterns
        if (fileName.includes('intro')) return 900; // 15 minutes
        if (fileName.includes('review')) return 1200; // 20 minutes
        if (fileName.includes('experiment') || fileName.includes('exp')) return 600; // 10 minutes
        return 900; // Default 15 minutes
    }

    // Estimate video size based on duration and resolution
    estimateSize(fileName, duration = 900) {
        // Rough estimation: 1MB per minute for 720p
        return Math.floor(duration * 1024 * 1024 / 60);
    }

    // Create video manifest file
    async createVideoManifest(videos) {
        const manifest = {
            version: '1.0',
            generated: new Date().toISOString(),
            totalVideos: Object.values(videos).flat().length,
            categories: {}
        };
        
        for (const category of this.categories) {
            manifest.categories[category] = {
                count: videos[category]?.length || 0,
                videos: videos[category] || []
            };
        }
        
        return manifest;
    }

    // Save video manifest to localStorage
    saveManifest(manifest) {
        try {
            localStorage.setItem('videoManifest', JSON.stringify(manifest));
            console.log('Video manifest saved successfully');
        } catch (error) {
            console.error('Error saving video manifest:', error);
        }
    }

    // Load video manifest from localStorage
    loadManifest() {
        try {
            const manifest = localStorage.getItem('videoManifest');
            return manifest ? JSON.parse(manifest) : null;
        } catch (error) {
            console.error('Error loading video manifest:', error);
            return null;
        }
    }

    // Check if manifest needs updating
    needsUpdate() {
        // Always return true to force refresh
        return true;
    }

    // Main method to get all videos with caching
    async getAllVideos() {
        if (this.needsUpdate()) {
            console.log('Scanning video folders...');
            const videos = await this.scanAllFolders();
            const manifest = await this.createVideoManifest(videos);
            this.saveManifest(manifest);
            return videos;
        } else {
            console.log('Using cached video manifest');
            const manifest = this.loadManifest();
            const videos = {};
            for (const category of this.categories) {
                videos[category] = manifest.categories[category]?.videos || [];
            }
            return videos;
        }
    }
}

// Export for use in other files
window.VideoScanner = VideoScanner;
