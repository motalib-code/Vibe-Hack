// Voice-Driven Site Building & AI Assistant
class VoiceAssistant {
    constructor(app) {
        this.app = app;
        this.isListening = false;
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.commands = new Map();
        this.conversationHistory = [];
        
        this.initializeVoiceRecognition();
        this.setupCommands();
        this.createVoiceUI();
    }

    initializeVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.lang = 'en-US';
            
            this.recognition.onstart = () => {
                this.isListening = true;
                this.updateVoiceUI('listening');
            };
            
            this.recognition.onend = () => {
                this.isListening = false;
                this.updateVoiceUI('idle');
            };
            
            this.recognition.onresult = (event) => {
                this.handleVoiceResult(event);
            };
            
            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.speak('Sorry, I had trouble understanding that. Please try again.');
            };
        }
    }

    setupCommands() {
        // Safety Commands
        this.commands.set('activate emergency', () => this.app.activateEmergency());
        this.commands.set('cancel emergency', () => this.app.cancelEmergency());
        this.commands.set('share location', () => this.app.toggleLocationSharing());
        this.commands.set('start journey', () => this.app.showJourneyModal());
        this.commands.set('end journey', () => this.app.endJourney());
        
        // Navigation Commands
        this.commands.set('go home', () => this.app.showScreen('home'));
        this.commands.set('show map', () => this.app.showScreen('map'));
        this.commands.set('show contacts', () => this.app.showScreen('contacts'));
        this.commands.set('show settings', () => this.app.showScreen('settings'));
        
        // Contact Commands
        this.commands.set('add contact', () => this.app.showAddContactModal());
        this.commands.set('call emergency', () => this.app.callEmergencyService('police'));
        this.commands.set('call ambulance', () => this.app.callEmergencyService('ambulance'));
        
        // UI Modification Commands
        this.commands.set('make text bigger', () => this.adjustFontSize(1.2));
        this.commands.set('make text smaller', () => this.adjustFontSize(0.8));
        this.commands.set('dark mode', () => this.toggleDarkMode());
        this.commands.set('light mode', () => this.toggleLightMode());
        this.commands.set('high contrast', () => this.toggleHighContrast());
    }

    createVoiceUI() {
        const voiceContainer = document.createElement('div');
        voiceContainer.id = 'voice-assistant-container';
        voiceContainer.innerHTML = `
            <div class="voice-assistant">
                <button id="voice-toggle-btn" class="voice-toggle-btn">
                    <i class="fas fa-microphone"></i>
                    <div class="voice-indicator">
                        <div class="voice-wave"></div>
                        <div class="voice-wave"></div>
                        <div class="voice-wave"></div>
                    </div>
                </button>
                
                <div id="voice-chat-panel" class="voice-chat-panel">
                    <div class="chat-header">
                        <h3>AI Assistant</h3>
                        <button id="close-chat-btn" class="close-btn">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div id="chat-messages" class="chat-messages">
                        <div class="assistant-message">
                            <i class="fas fa-robot"></i>
                            <div class="message-content">
                                <p>Hi! I'm your AI assistant. Try saying:</p>
                                <ul>
                                    <li>"activate emergency"</li>
                                    <li>"show map"</li>
                                    <li>"share location"</li>
                                    <li>"start journey"</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    
                    <div class="chat-input-container">
                        <input type="text" id="chat-input" placeholder="Type or speak your command...">
                        <button id="send-chat-btn" class="send-btn">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                        <button id="voice-input-btn" class="voice-input-btn">
                            <i class="fas fa-microphone"></i>
                        </button>
                    </div>
                </div>
                
                <div id="voice-status" class="voice-status">
                    <span>Say "Hey SafeHer" to activate</span>
                </div>
            </div>
        `;
        
        document.body.appendChild(voiceContainer);
        this.setupVoiceEventListeners();
        this.addVoiceStyles();
    }

    setupVoiceEventListeners() {
        document.getElementById('voice-toggle-btn').addEventListener('click', () => {
            this.toggleVoiceRecognition();
        });
        
        document.getElementById('close-chat-btn').addEventListener('click', () => {
            this.toggleChatPanel(false);
        });
        
        document.getElementById('send-chat-btn').addEventListener('click', () => {
            this.handleChatInput();
        });
        
        document.getElementById('chat-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleChatInput();
            }
        });
        
        document.getElementById('voice-input-btn').addEventListener('click', () => {
            this.startVoiceInput();
        });
        
        this.setupWakeWordDetection();
    }

    setupWakeWordDetection() {
        if (this.recognition) {
            this.recognition.onresult = (event) => {
                const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
                
                if (transcript.includes('hey safeher') || transcript.includes('ok safeher')) {
                    this.handleWakeWord(transcript);
                } else if (this.isListening) {
                    this.processVoiceCommand(transcript);
                }
            };
        }
    }

    handleWakeWord(transcript) {
        this.speak('Yes, how can I help you?');
        this.toggleChatPanel(true);
        this.updateVoiceStatus('Listening for command...');
        
        const command = transcript.replace(/hey safeher|ok safeher/g, '').trim();
        if (command) {
            setTimeout(() => this.processVoiceCommand(command), 1000);
        }
    }

    toggleVoiceRecognition() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }

    startListening() {
        if (this.recognition && !this.isListening) {
            this.recognition.start();
            this.toggleChatPanel(true);
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }

    handleVoiceResult(event) {
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript;
            }
        }
        
        if (finalTranscript) {
            this.processVoiceCommand(finalTranscript.toLowerCase().trim());
        }
    }

    processVoiceCommand(command) {
        this.addChatMessage('user', command);
        this.updateVoiceStatus('Processing...');
        
        if (this.commands.has(command)) {
            this.executeCommand(command);
            return;
        }
        
        this.interpretCommand(command);
    }

    interpretCommand(command) {
        const interpretations = [
            { pattern: /emergency|help|danger|panic/i, action: () => this.app.activateEmergency(), response: 'Activating emergency mode' },
            { pattern: /cancel|stop|abort/i, action: () => this.app.cancelEmergency(), response: 'Cancelling emergency' },
            { pattern: /home|main|dashboard/i, action: () => this.app.showScreen('home'), response: 'Going to home screen' },
            { pattern: /map|location|where/i, action: () => this.app.showScreen('map'), response: 'Showing map' },
            { pattern: /contact|people|friends/i, action: () => this.app.showScreen('contacts'), response: 'Showing contacts' },
            { pattern: /setting|config|option/i, action: () => this.app.showScreen('settings'), response: 'Opening settings' },
            { pattern: /start.*journey|begin.*trip|going.*to/i, action: () => this.app.showJourneyModal(), response: 'Starting journey setup' },
            { pattern: /end.*journey|finish.*trip|arrived/i, action: () => this.app.endJourney(), response: 'Ending current journey' },
            { pattern: /bigger.*text|increase.*font|larger.*text/i, action: () => this.adjustFontSize(1.2), response: 'Making text larger' },
            { pattern: /smaller.*text|decrease.*font|tiny.*text/i, action: () => this.adjustFontSize(0.8), response: 'Making text smaller' },
            { pattern: /dark.*mode|night.*mode/i, action: () => this.toggleDarkMode(), response: 'Switching to dark mode' },
            { pattern: /light.*mode|day.*mode/i, action: () => this.toggleLightMode(), response: 'Switching to light mode' }
        ];
        
        const match = interpretations.find(interp => interp.pattern.test(command));
        
        if (match) {
            this.addChatMessage('assistant', match.response);
            match.action();
            this.speak(match.response);
        } else {
            this.handleUnknownCommand(command);
        }
    }

    handleUnknownCommand(command) {
        const suggestions = [
            'Try saying "activate emergency" for safety',
            'Say "show map" to see your location',
            'Say "add contact" to manage emergency contacts',
            'Say "start journey" to begin tracking'
        ];
        
        const suggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
        const response = `I didn't understand "${command}". ${suggestion}`;
        
        this.addChatMessage('assistant', response);
        this.speak(response);
    }

    executeCommand(command) {
        const action = this.commands.get(command);
        if (action) {
            action();
            this.addChatMessage('assistant', `Executed: ${command}`);
            this.speak('Done');
        }
    }

    adjustFontSize(multiplier) {
        const currentSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
        document.documentElement.style.fontSize = `${currentSize * multiplier}px`;
    }

    toggleDarkMode() {
        document.body.classList.add('dark-mode');
        document.body.classList.remove('light-mode');
    }

    toggleLightMode() {
        document.body.classList.add('light-mode');
        document.body.classList.remove('dark-mode');
    }

    toggleHighContrast() {
        document.body.classList.toggle('high-contrast');
    }

    toggleChatPanel(show) {
        const panel = document.getElementById('voice-chat-panel');
        if (show) {
            panel.classList.add('active');
        } else {
            panel.classList.remove('active');
        }
    }

    addChatMessage(sender, message) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageElement = document.createElement('div');
        messageElement.className = `${sender}-message`;
        
        const icon = sender === 'user' ? 'fas fa-user' : 'fas fa-robot';
        messageElement.innerHTML = `
            <i class="${icon}"></i>
            <div class="message-content">
                <p>${message}</p>
                <span class="message-time">${new Date().toLocaleTimeString()}</span>
            </div>
        `;
        
        messagesContainer.appendChild(messageElement);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        this.conversationHistory.push({ sender, message, timestamp: new Date() });
    }

    handleChatInput() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (message) {
            this.processVoiceCommand(message);
            input.value = '';
        }
    }

    startVoiceInput() {
        if (this.recognition) {
            this.recognition.start();
        }
    }

    speak(text) {
        if (this.synthesis) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.9;
            utterance.pitch = 1;
            utterance.volume = 0.8;
            this.synthesis.speak(utterance);
        }
    }

    updateVoiceUI(state) {
        const button = document.getElementById('voice-toggle-btn');
        const indicator = button.querySelector('.voice-indicator');
        
        switch (state) {
            case 'listening':
                button.classList.add('listening');
                indicator.classList.add('active');
                break;
            case 'processing':
                button.classList.add('processing');
                break;
            case 'idle':
            default:
                button.classList.remove('listening', 'processing');
                indicator.classList.remove('active');
                break;
        }
    }

    updateVoiceStatus(status) {
        const statusElement = document.getElementById('voice-status');
        if (statusElement) {
            statusElement.textContent = status;
        }
    }

    addVoiceStyles() {
        const styles = `
            <style>
                .voice-assistant {
                    position: fixed;
                    bottom: 100px;
                    right: 20px;
                    z-index: 1000;
                }
                
                .voice-toggle-btn {
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    border: none;
                    background: linear-gradient(135deg, #ff3b6b, #ff5a7d);
                    color: white;
                    font-size: 1.5rem;
                    cursor: pointer;
                    box-shadow: 0 4px 20px rgba(255, 59, 107, 0.3);
                    transition: all 0.3s ease;
                    position: relative;
                    overflow: hidden;
                }
                
                .voice-toggle-btn:hover {
                    transform: scale(1.1);
                    box-shadow: 0 6px 25px rgba(255, 59, 107, 0.4);
                }
                
                .voice-toggle-btn.listening {
                    animation: pulse 2s infinite;
                }
                
                .voice-indicator {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    display: none;
                }
                
                .voice-indicator.active {
                    display: flex;
                    gap: 2px;
                }
                
                .voice-wave {
                    width: 3px;
                    height: 20px;
                    background: white;
                    border-radius: 2px;
                    animation: wave 1.5s ease-in-out infinite;
                }
                
                .voice-wave:nth-child(2) {
                    animation-delay: 0.2s;
                }
                
                .voice-wave:nth-child(3) {
                    animation-delay: 0.4s;
                }
                
                .voice-chat-panel {
                    position: absolute;
                    bottom: 80px;
                    right: 0;
                    width: 350px;
                    height: 500px;
                    background: white;
                    border-radius: 15px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
                    transform: translateY(20px) scale(0.9);
                    opacity: 0;
                    visibility: hidden;
                    transition: all 0.3s ease;
                    display: flex;
                    flex-direction: column;
                }
                
                .voice-chat-panel.active {
                    transform: translateY(0) scale(1);
                    opacity: 1;
                    visibility: visible;
                }
                
                .chat-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 15px 20px;
                    border-bottom: 1px solid #eee;
                    background: linear-gradient(135deg, #ff3b6b, #ff5a7d);
                    color: white;
                    border-radius: 15px 15px 0 0;
                }
                
                .chat-messages {
                    flex: 1;
                    padding: 15px;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 15px;
                }
                
                .user-message, .assistant-message {
                    display: flex;
                    gap: 10px;
                    align-items: flex-start;
                }
                
                .user-message {
                    flex-direction: row-reverse;
                }
                
                .user-message .message-content {
                    background: #ff3b6b;
                    color: white;
                    border-radius: 15px 15px 5px 15px;
                }
                
                .assistant-message .message-content {
                    background: #f5f5f5;
                    color: #333;
                    border-radius: 15px 15px 15px 5px;
                }
                
                .message-content {
                    padding: 10px 15px;
                    max-width: 80%;
                    word-wrap: break-word;
                }
                
                .message-time {
                    font-size: 0.75rem;
                    opacity: 0.7;
                    display: block;
                    margin-top: 5px;
                }
                
                .chat-input-container {
                    display: flex;
                    padding: 15px;
                    border-top: 1px solid #eee;
                    gap: 10px;
                }
                
                #chat-input {
                    flex: 1;
                    padding: 10px 15px;
                    border: 1px solid #ddd;
                    border-radius: 25px;
                    outline: none;
                }
                
                .send-btn, .voice-input-btn {
                    width: 40px;
                    height: 40px;
                    border: none;
                    border-radius: 50%;
                    background: #ff3b6b;
                    color: white;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }
                
                .send-btn:hover, .voice-input-btn:hover {
                    background: #e6335f;
                    transform: scale(1.1);
                }
                
                .voice-status {
                    position: absolute;
                    bottom: -30px;
                    right: 0;
                    background: rgba(0, 0, 0, 0.8);
                    color: white;
                    padding: 5px 10px;
                    border-radius: 15px;
                    font-size: 0.8rem;
                    white-space: nowrap;
                }
                
                @keyframes wave {
                    0%, 100% { height: 10px; }
                    50% { height: 20px; }
                }
                
                @media (max-width: 768px) {
                    .voice-chat-panel {
                        width: 300px;
                        height: 400px;
                    }
                }
            </style>
        `;
        
        document.head.insertAdjacentHTML('beforeend', styles);
    }
}

window.VoiceAssistant = VoiceAssistant;