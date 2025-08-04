document.addEventListener('DOMContentLoaded', () => {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const audioPlayer = document.querySelector('#audio-player');
    const audioPlayerPopup = document.querySelector('#audio-player-popup');
    const playPauseButton = document.querySelector('#play-pause');
    const prevSongButton = document.querySelector('#prev-song');
    const nextSongButton = document.querySelector('#next-song');
    const progressBar = document.querySelector('#progress-bar');
    const currentTimeDisplay = document.querySelector('#current-time');
    const durationDisplay = document.querySelector('#duration');
    const currentSongTitle = document.querySelector('#current-song-title');
    const currentSongArtist = document.querySelector('#current-song-artist');
    const closePlayerButton = document.querySelector('#close-player');
    const volumeControl = document.querySelector('#volume-control');
    const volumeBar = document.querySelector('#volume-bar');
    const queueList = document.querySelector('#queue-list');
    const loadingSpinner = document.querySelector('#loading-spinner');
    const searchBar = document.querySelector('#search-bar');
    const themeToggle = document.querySelector('.theme-toggle');

    let currentSongIndex = 0;
    let songs = [];
    let queue = [];
    let isShowingPopup = false;

    // Album data with unique tracklists
    const albumData = {
        divide: {
            title: 'Divide',
            artist: 'Ed Sheeran',
            meta: 'Pop Artist • 3 Tracks • Released March 2017',
            image: 'photo/Ed_Sheeran.jpg',
            tracks: [
                { title: 'Shape of You', artist: 'Ed Sheeran', duration: '3:53', audio: 'audio/ed_shape_of_you.mp3', image: 'photo/Ed_Sheeran.jpg' },
                { title: 'Castle on the Hill', artist: 'Ed Sheeran', duration: '4:21', audio: 'audio/ed_castle_on_the_hill.mp3', image: 'photo/Ed_Sheeran.jpg' },
                { title: 'Perfect', artist: 'Ed Sheeran', duration: '4:23', audio: 'audio/ed_perfect.mp3', image: 'photo/Ed_Sheeran.jpg' }
            ]
        },
        evermore: {
            title: 'Romance Rewind',
            artist: 'Various Artists',
            meta: 'Bollywood • 3 Tracks • Released April 2023',
            image: 'photo/bollywod.jpg',
            tracks: [
                { title: 'Gopiyan Aani Jani Hai', artist: 'Traditional Folk / DJ Remix', duration: '2:45', audio: 'audio/Gopiya-Aani-Jaani-Hai-Radha-Kaise-Na-Jale-Hindi-Song-1.mp3', image: 'photo/Lagaan.jpg' },
                { title: 'Chaiyya Chaiyya', artist: 'Sukhwinder Singh, Sapna Awasthi', duration: '5:15', audio: 'audio/Chaiyya-Chaiyya-Dil-Se-Ringtone.mp3', image: 'photo/chaiyya_chaiyya.jpg' },
                { title: 'Tum Hi Ho', artist: 'Arijit Singh', duration: '4:22', audio: 'audio/tum-hi-ho-aashiqui-2-musiclinda-com-1074.mp3', image: 'photo/arjit.jpg' }
            ]
        },
        global: {
            title: 'Global Grooves',
            artist: 'Various Artists',
            meta: 'Bollywood + Hollywood Mix • 3 Tracks • Released June 2024',
            image: 'photo/bollywood-hollyqoos.jpg',
            tracks: [
                { title: 'Shape of You', artist: 'Ed Sheeran', duration: '3:53', audio: 'audio/ed_shape_of_you.mp3', image: 'photo/Ed_Sheeran.jpg' },
                { title: 'Tum Hi Ho', artist: 'Arijit Singh', duration: '4:22', audio: 'audio/tum-hi-ho-aashiqui-2-musiclinda-com-1074.mp3', image: 'photo/arjit.jpg' },
                { title: 'Gopiyan Aani Jani Hai', artist: 'Traditional Folk / DJ Remix', duration: '2:45', audio: 'audio/Gopiya-Aani-Jaani-Hai-Radha-Kaise-Na-Jale-Hindi-Song-1.mp3', image: 'photo/Lagaan.jpg' }
            ]
        }
    };

    // Hamburger menu toggle
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            hamburger.classList.toggle('toggle');
            console.log('Hamburger toggled, nav-links active:', navLinks.classList.contains('active'));
        });
    } else {
        console.error('Hamburger or nav-links not found in DOM');
    }

    // Theme toggle
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('light-mode');
            themeToggle.textContent = document.body.classList.contains('light-mode') ? '☀️' : '🌙';
            console.log('Theme toggled, light-mode:', document.body.classList.contains('light-mode'));
        });
    } else {
        console.error('Theme toggle button not found in DOM');
    }

    // Add click event listeners to music cards
    const musicCards = document.querySelectorAll('.music-card');
    musicCards.forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.dropdown')) {
                const href = card.getAttribute('data-href');
                console.log('Navigating to:', href);
                if (href) {
                    window.location.href = href;
                } else {
                    console.error('No data-href found for music card:', card);
                }
            }
        });
    });

    // Intersection Observer for animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                console.log('Element became visible:', entry.target);
            }
        });
    }, { threshold: 0.1 });

    // Search bar functionality
    if (searchBar) {
        console.log('Search bar found, initializing functionality');
        searchBar.addEventListener('input', () => {
            const query = searchBar.value.toLowerCase();
            musicCards.forEach(card => {
                const title = card.getAttribute('data-title')?.toLowerCase() || '';
                const artist = card.getAttribute('data-artist')?.toLowerCase() || '';
                card.style.display = (title.includes(query) || artist.includes(query)) ? 'flex' : 'none';
                console.log('Search query:', query, 'Card:', title, 'Visible:', card.style.display);
            });
        });
    } else {
        console.error('Search bar (#search-bar) not found in DOM');
    }

    // Load album details and tracks in song-details.html
    if (window.location.pathname.includes('song-details.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const album = urlParams.get('album');
        console.log('Album parameter:', album);
        const trackList = document.getElementById('track-list');
        const noTracksMessage = document.getElementById('no-tracks-message');

        if (!trackList) {
            console.error('Track list element (#track-list) not found in DOM');
            return;
        }

        if (!noTracksMessage) {
            console.error('No tracks message element (#no-tracks-message) not found in DOM');
            return;
        }

        const data = albumData[album] || albumData.divide;
        if (!albumData[album]) {
            console.warn('Invalid album parameter, defaulting to Divide:', album);
            noTracksMessage.style.display = 'block';
            trackList.style.display = 'none';
        } else {
            noTracksMessage.style.display = 'none';
            trackList.style.display = 'block';
            document.getElementById('album-title').textContent = data.title;
            document.getElementById('artist-name').textContent = data.artist;
            document.getElementById('album-meta').textContent = data.meta;
            const albumImage = document.querySelector('.album-image img');
            if (albumImage) {
                albumImage.src = data.image;
            } else {
                console.error('Album image element not found');
            }

            songs = data.tracks;
            trackList.innerHTML = '';
            if (songs.length === 0) {
                console.warn('No tracks found for album:', album);
                noTracksMessage.style.display = 'block';
                trackList.style.display = 'none';
            } else {
                songs.forEach((song, index) => {
                    const songItem = document.createElement('div');
                    songItem.classList.add('song-item');
                    songItem.setAttribute('data-audio', song.audio || '');
                    songItem.setAttribute('data-title', song.title || 'Unknown Title');
                    songItem.setAttribute('data-artist', song.artist || 'Unknown Artist');
                    songItem.setAttribute('data-image', song.image || '');
                    songItem.innerHTML = `
                        <span class="song-number">${(index + 1).toString().padStart(2, '0')}</span>
                        <img src="${song.image || 'photo/placeholder.jpg'}" alt="Track Art" class="song-image">
                        <div class="song-details">
                            <h3>${song.title || 'Unknown Title'}</h3>
                            <p>${song.artist || 'Unknown Artist'}</p>
                        </div>
                        <span class="song-duration">${song.duration || '0:00'}</span>
                        <div class="song-actions">
                            <a href="#" class="play-song">▶</a>
                            <a href="#" class="add-to-queue">➕</a>
                        </div>
                    `;
                    trackList.appendChild(songItem);
                    // Ensure visibility immediately
                    songItem.classList.add('visible');
                    observer.observe(songItem);
                    console.log('Track added:', song.title, 'Image:', song.image);
                });

                // Attach event listeners to newly created play and queue buttons
                const playButtons = trackList.querySelectorAll('.play-song');
                playButtons.forEach(button => {
                    button.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        button.classList.add('clicked');
                        setTimeout(() => button.classList.remove('clicked'), 200);
                        const parent = button.closest('.song-item');
                        const audioUrl = parent.getAttribute('data-audio');
                        const title = parent.getAttribute('data-title') || 'Unknown Title';
                        const artist = parent.getAttribute('data-artist') || 'Unknown Artist';
                        const image = parent.getAttribute('data-image') || '';
                        if (audioUrl) {
                            const song = { audio: audioUrl, title, artist, image };
                            playSong(song);
                            currentSongIndex = songs.findIndex(s => s.audio === audioUrl);
                            console.log('Playing track:', title);
                        } else {
                            console.error('No audio URL found for track:', title);
                        }
                    });
                });

                const queueButtons = trackList.querySelectorAll('.add-to-queue');
                queueButtons.forEach(button => {
                    button.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        button.classList.add('clicked');
                        setTimeout(() => button.classList.remove('clicked'), 200);
                        const parent = button.closest('.song-item');
                        const audioUrl = parent.getAttribute('data-audio');
                        const title = parent.getAttribute('data-title') || 'Unknown Title';
                        const artist = parent.getAttribute('data-artist') || 'Unknown Artist';
                        const image = parent.getAttribute('data-image') || '';
                        if (audioUrl) {
                            const song = { audio: audioUrl, title, artist, image };
                            if (!queue.some(q => q.audio === song.audio)) {
                                queue.push(song);
                                updateQueueList();
                                showQueuePopup(`Added to Queue: ${song.title}`);
                                console.log('Added to queue:', song.title);
                            } else {
                                showQueuePopup(`${song.title} (Already in Queue)`);
                                console.log('Song already in queue:', song.title);
                            }
                        } else {
                            console.error('No audio URL for queue:', title);
                        }
                    });
                });
            }

            const playAllButton = document.querySelector('.play-all');
            if (playAllButton) {
                playAllButton.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (songs.length > 0) {
                        queue = [...songs];
                        currentSongIndex = 0;
                        const song = queue[currentSongIndex];
                        playSong(song);
                        updateQueueList();
                        showQueuePopup('All tracks added to queue');
                        console.log('Playing all tracks from album:', data.title);
                    } else {
                        console.error('No tracks available to play');
                        showQueuePopup('No tracks available');
                    }
                });
            } else {
                console.error('Play All button not found');
            }
        }
    }

    if (window.location.pathname.includes('library.html')) {
        songs = Array.from(document.querySelectorAll('.music-card')).map(item => ({
            audio: item.getAttribute('data-audio') || '',
            title: item.getAttribute('data-title') || 'Unknown Title',
            artist: item.getAttribute('data-artist') || 'Unknown Artist',
            image: item.querySelector('img')?.src || ''
        }));
        songs.forEach(song => console.log('Library song:', song.title, 'Image:', song.image));
    }

    function playSong(song) {
        if (!audioPlayer) {
            console.error('Audio player element not found');
            return;
        }
        audioPlayer.src = song.audio;
        audioPlayer.play().catch(e => console.error('Playback error:', e));
        playPauseButton.textContent = '❚❚';
        currentSongTitle.textContent = song.title;
        currentSongArtist.textContent = song.artist;
        audioPlayerPopup.classList.add('active');
        loadingSpinner.style.display = 'block';
        console.log('Playing song:', song.title, 'Image:', song.image);
    }

    function showQueuePopup(message) {
        if (isShowingPopup) return;
        isShowingPopup = true;
        let popup = document.querySelector('#queue-popup');
        if (!popup) {
            popup = document.createElement('div');
            popup.id = 'queue-popup';
            document.body.appendChild(popup);
        }
        popup.textContent = message;
        popup.classList.add('show');
        setTimeout(() => {
            popup.classList.remove('show');
            isShowingPopup = false;
        }, 2500);
    }

    const playButtons = document.querySelectorAll('.play-now');
    playButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            button.classList.add('clicked');
            setTimeout(() => button.classList.remove('clicked'), 200);
            const parent = button.closest('.music-card');
            const audioUrl = parent.getAttribute('data-audio');
            const title = parent.getAttribute('data-title') || 'Unknown Title';
            const artist = parent.getAttribute('data-artist') || 'Unknown Artist';
            const image = parent.getAttribute('data-image') || parent.querySelector('img')?.src || '';
            if (audioUrl) {
                const song = { audio: audioUrl, title, artist, image };
                playSong(song);
                currentSongIndex = songs.findIndex(s => s.audio === audioUrl);
                console.log('Playing from music card:', title);
            } else {
                console.error('No audio URL found for song:', title);
            }
        });
    });

    document.querySelectorAll('.add-to-queue').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            button.classList.add('clicked');
            setTimeout(() => button.classList.remove('clicked'), 200);
            const parent = button.closest('.music-card') || button.closest('.song-item');
            const audioUrl = parent.getAttribute('data-audio');
            const title = parent.getAttribute('data-title') || parent.querySelector('h3')?.textContent || 'Unknown Title';
            const artist = parent.getAttribute('data-artist') || parent.querySelector('p')?.textContent || 'Unknown Artist';
            const image = parent.getAttribute('data-image') || parent.querySelector('img')?.src || '';
            if (audioUrl) {
                const song = { audio: audioUrl, title, artist, image };
                if (!queue.some(q => q.audio === song.audio)) {
                    queue.push(song);
                    updateQueueList();
                    showQueuePopup(`Added to Queue: ${song.title}`);
                    console.log('Added to queue:', song.title);
                } else {
                    showQueuePopup(`${song.title} (Already in Queue)`);
                    console.log('Song already in queue:', song.title);
                }
            } else {
                console.error('No audio URL for queue:', title);
            }
        });
    });

    function updateQueueList() {
        if (!queueList) {
            console.error('Queue list element not found');
            return;
        }
        queueList.innerHTML = '<h4>Queue</h4>';
        if (queue.length === 0) {
            queueList.innerHTML += '<p>No songs in queue</p>';
            return;
        }
        queue.forEach((song, index) => {
            const queueItem = document.createElement('div');
            queueItem.classList.add('queue-item');
            queueItem.innerHTML = `
                <span>${index + 1}. ${song.title} - ${song.artist}</span>
                <a href="#" class="play-queue" data-index="${index}">▶</a>
            `;
            queueList.appendChild(queueItem);
        });
        document.querySelectorAll('.play-queue').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                button.classList.add('clicked');
                setTimeout(() => button.classList.remove('clicked'), 200);
                const index = parseInt(button.getAttribute('data-index'));
                if (index >= 0 && index < queue.length) {
                    const song = queue[index];
                    playSong(song);
                    queue.splice(index, 1);
                    updateQueueList();
                    console.log('Playing from queue:', song.title);
                } else {
                    console.error('Invalid queue index:', index);
                }
            });
        });
    }

    if (playPauseButton) {
        playPauseButton.addEventListener('click', (e) => {
            e.stopPropagation();
            playPauseButton.classList.add('clicked');
            setTimeout(() => playPauseButton.classList.remove('clicked'), 200);
            if (audioPlayer.paused) {
                audioPlayer.play().catch(e => console.error('Playback error:', e));
                playPauseButton.textContent = '❚❚';
            } else {
                audioPlayer.pause();
                playPauseButton.textContent = '▶';
            }
        });
    }

    if (nextSongButton) {
        nextSongButton.addEventListener('click', (e) => {
            e.stopPropagation();
            nextSongButton.classList.add('clicked');
            setTimeout(() => nextSongButton.classList.remove('clicked'), 200);
            if (queue.length > 0) {
                const song = queue.shift();
                playSong(song);
                updateQueueList();
            } else if (songs.length > 0) {
                currentSongIndex = (currentSongIndex + 1) % songs.length;
                playSong(songs[currentSongIndex]);
            }
        });
    }

    if (prevSongButton) {
        prevSongButton.addEventListener('click', (e) => {
            e.stopPropagation();
            prevSongButton.classList.add('clicked');
            setTimeout(() => prevSongButton.classList.remove('clicked'), 200);
            if (songs.length > 0) {
                currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
                playSong(songs[currentSongIndex]);
            }
        });
    }

    if (volumeControl && volumeBar) {
        volumeControl.addEventListener('click', (e) => {
            e.stopPropagation();
            volumeControl.classList.add('clicked');
            setTimeout(() => volumeControl.classList.remove('clicked'), 200);
            volumeBar.style.display = volumeBar.style.display === 'none' ? 'block' : 'none';
        });
        volumeBar.addEventListener('input', () => {
            audioPlayer.volume = volumeBar.value;
            volumeControl.textContent = audioPlayer.volume > 0 ? '🔊' : '🔈';
        });
    }

    if (closePlayerButton) {
        const closePlayerHandler = (e) => {
            e.preventDefault();
            e.stopPropagation();
            closePlayerButton.classList.add('clicked');
            setTimeout(() => closePlayerButton.classList.remove('clicked'), 200);
            console.log('Close player button clicked/touched');
            if (audioPlayer) {
                audioPlayer.pause();
                audioPlayer.src = '';
            }
            if (playPauseButton) playPauseButton.textContent = '▶';
            if (currentSongTitle) currentSongTitle.textContent = 'No Song Playing';
            if (currentSongArtist) currentSongArtist.textContent = '';
            if (audioPlayerPopup) audioPlayerPopup.classList.remove('active');
            queue = [];
            updateQueueList();
            console.log('Player closed, queue cleared');
        };
        closePlayerButton.addEventListener('click', closePlayerHandler);
        closePlayerButton.addEventListener('touchstart', closePlayerHandler);
    } else {
        console.error('Close player button (#close-player) not found in DOM');
    }

    if (audioPlayer) {
        audioPlayer.addEventListener('timeupdate', () => {
            if (audioPlayer.duration) {
                const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
                progressBar.value = progress;
                currentTimeDisplay.textContent = formatTime(audioPlayer.currentTime);
                durationDisplay.textContent = formatTime(audioPlayer.duration);
            }
        });

        audioPlayer.addEventListener('canplay', () => {
            loadingSpinner.style.display = 'none';
        });

        audioPlayer.addEventListener('waiting', () => {
            loadingSpinner.style.display = 'block';
        });

        audioPlayer.addEventListener('ended', () => {
            if (queue.length > 0) {
                const song = queue.shift();
                playSong(song);
                updateQueueList();
            } else if (songs.length > 0) {
                currentSongIndex = (currentSongIndex + 1) % songs.length;
                playSong(songs[currentSongIndex]);
            } else {
                audioPlayerPopup.classList.remove('active');
                console.log('Playback ended, no more songs');
            }
        });
    }

    if (progressBar) {
        progressBar.addEventListener('input', () => {
            if (audioPlayer.duration) {
                audioPlayer.currentTime = (progressBar.value / 100) * audioPlayer.duration;
            }
        });
    }

    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
    }

    // Three.js setup with retry logic
    if (document.getElementById('bgCanvas') && window.location.pathname.includes('library.html')) {
        console.log('Initializing Three.js for library.html');
        const canvas = document.getElementById('bgCanvas');
        const fallbackCircle = document.getElementById('fallback-circle');

        canvas.style.display = 'block';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        console.log('Canvas setup - Visibility:', canvas.style.display, 'Size:', canvas.width, 'x', canvas.height);

        function initThreeJS() {
            try {
                if (typeof THREE === 'undefined') {
                    throw new Error('Three.js not loaded. Ensure js/three.min.js is included.');
                }
                if (!window.WebGLRenderingContext || !canvas.getContext('webgl')) {
                    throw new Error('WebGL not supported in this browser.');
                }

                const scene = new THREE.Scene();
                const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
                const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true });

                renderer.setSize(window.innerWidth, window.innerHeight);
                renderer.setClearColor(0x000000, 0);
                camera.position.z = 10;
                console.log('Renderer initialized - Canvas size:', window.innerWidth, 'x', window.innerHeight);

                const spriteMaterial = new THREE.SpriteMaterial({
                    color: 0x1db954,
                    transparent: true,
                    opacity: 0.8,
                    blending: THREE.AdditiveBlending
                });

                const spriteCanvas = document.createElement('canvas');
                spriteCanvas.width = 128;
                spriteCanvas.height = 128;
                const context = spriteCanvas.getContext('2d');
                const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
                gradient.addColorStop(0, 'rgba(29, 185, 84, 1)');
                gradient.addColorStop(0.5, 'rgba(29, 185, 84, 0.5)');
                gradient.addColorStop(1, 'rgba(29, 185, 84, 0)');
                context.fillStyle = gradient;
                context.beginPath();
                context.arc(64, 64, 60, 0, Math.PI * 2);
                context.fill();

                const texture = new THREE.CanvasTexture(spriteCanvas);
                spriteMaterial.map = texture;

                const sprite = new THREE.Sprite(spriteMaterial);
                sprite.scale.set(12, 12, 1);
                scene.add(sprite);
                console.log('Sprite added - Scale:', sprite.scale.x, 'x', sprite.scale.y);

                const mouse = { x: 0, y: 0 };
                window.addEventListener('mousemove', (event) => {
                    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
                    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
                    const x = mouse.x * 20;
                    const y = mouse.y * 15;
                    sprite.position.set(x, y, 0);
                    console.log('Three.js - Mouse move - Sprite position:', { x, y });
                });

                window.addEventListener('touchmove', (event) => {
                    if (event.touches.length > 0) {
                        const touch = event.touches[0];
                        mouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
                        mouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
                        const x = mouse.x * 20;
                        const y = mouse.y * 15;
                        sprite.position.set(x, y, 0);
                        console.log('Three.js - Touch move - Sprite position:', { x, y });
                    }
                });

                let time = 0;
                function animate() {
                    requestAnimationFrame(animate);
                    time += 0.03;
                    spriteMaterial.opacity = 0.6 + Math.sin(time) * 0.3;
                    renderer.render(scene, camera);
                }

                animate();
                console.log('Three.js animation started. Green circle should be visible and follow cursor.');

                window.addEventListener('resize', () => {
                    camera.aspect = window.innerWidth / window.innerHeight;
                    camera.updateProjectionMatrix();
                    renderer.setSize(window.innerWidth, window.innerHeight);
                    console.log('Window resized - New size:', window.innerWidth, 'x', window.innerHeight);
                });

                console.log('Three.js initialized successfully. Green circle should be visible and follow cursor.');
            } catch (error) {
                console.error('Three.js initialization failed:', error.message);
                console.log('Switching to CSS fallback circle.');
                canvas.style.display = 'none';
                fallbackCircle.style.display = 'block';
                window.addEventListener('mousemove', (event) => {
                    fallbackCircle.style.left = event.clientX + 'px';
                    fallbackCircle.style.top = event.clientY + 'px';
                    console.log('CSS Fallback - Circle position:', { x: event.clientX, y: event.clientY });
                });
                window.addEventListener('touchmove', (event) => {
                    if (event.touches.length > 0) {
                        const touch = event.touches[0];
                        fallbackCircle.style.left = touch.clientX + 'px';
                        fallbackCircle.style.top = touch.clientY + 'px';
                        console.log('CSS Fallback - Touch position:', { x: touch.clientX, y: touch.clientY });
                    }
                });
            }
        }

        // Retry Three.js initialization if script fails to load initially
        if (typeof THREE === 'undefined') {
            console.log('Three.js not loaded yet, retrying in 500ms...');
            setTimeout(initThreeJS, 500);
        } else {
            initThreeJS();
        }
    } else {
        console.log('No Three.js initialization (not on library.html or no bgCanvas).');
    }
});