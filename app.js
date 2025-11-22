// Virtual Number OTP Receiver App
class VirtualNumberApp {
    constructor() {
        this.activeNumber = null;
        this.messages = [];
        this.numberExpiry = null;
        this.countryCodes = {
            'us': '+1', 'uk': '+44', 'ca': '+1', 'au': '+61',
            'de': '+49', 'fr': '+33', 'in': '+91', 'br': '+55'
        };
        this.numberPool = {};
        this.initializeNumberPool();
        this.loadSettings();
        this.updateStats();
    }

    initializeNumberPool() {
        // Pre-generated virtual numbers for each country
        this.numberPool = {
            'us': ['+1-202-555-01##', '+1-202-555-02##', '+1-202-555-03##'],
            'uk': ['+44-20-7946-0###', '+44-20-7946-1###'],
            'ca': ['+1-416-555-01##', '+1-416-555-02##'],
            'au': ['+61-2-5555-01##', '+61-2-5555-02##'],
            'de': ['+49-30-5555-0###', '+49-30-5555-1###'],
            'fr': ['+33-1-5555-0###', '+33-1-5555-1###'],
            'in': ['+91-80-5555-0###', '+91-80-5555-1###'],
            'br': ['+55-11-5555-0###', '+55-11-5555-1###']
        };
    }

    generateVirtualNumber(country) {
        const numbers = this.numberPool[country];
        if (!numbers || numbers.length === 0) {
            return null;
        }
        
        const template = numbers[Math.floor(Math.random() * numbers.length)];
        let number = template;
        
        // Replace # with random digits
        while (number.includes('#')) {
            number = number.replace('#', Math.floor(Math.random() * 10));
        }
        
        return number;
    }

    getVirtualNumber() {
        const country = document.getElementById('countrySelect').value;
        const service = document.getElementById('serviceSelect').value;
        
        if (this.activeNumber) {
            this.releaseNumber();
        }

        const number = this.generateVirtualNumber(country);
        if (!number) {
            this.showNotification('No numbers available for selected country', 'error');
            return;
        }

        this.activeNumber = {
            number: number,
            country: country,
            service: service,
            createdAt: new Date()
        };

        this.numberExpiry = Date.now() + (15 * 60 * 1000); // 15 minutes
        this.startExpiryTimer();

        this.displayVirtualNumber();
        this.showNotification(`Virtual number activated: ${number}`, 'success');
        this.updateStats();
        
        // Simulate incoming welcome message
        setTimeout(() => {
            this.simulateWelcomeMessage();
        }, 2000);
    }

    displayVirtualNumber() {
        document.getElementById('virtualNumber').textContent = this.activeNumber.number;
        document.getElementById('numberDisplay').style.display = 'block';
        document.getElementById('extendBtn').style.display = 'inline-block';
        document.getElementById('releaseBtn').style.display = 'inline-block';
    }

    startExpiryTimer() {
        const timerElement = document.getElementById('expiryTimer');
        const updateTimer = () => {
            if (!this.numberExpiry) return;
            
            const now = Date.now();
            const remaining = this.numberExpiry - now;
            
            if (remaining <= 0) {
                this.releaseNumber();
                return;
            }
            
            const minutes = Math.floor(remaining / 60000);
            const seconds = Math.floor((remaining % 60000) / 1000);
            timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        };
        
        this.timerInterval = setInterval(updateTimer, 1000);
        updateTimer();
    }

    extendNumber() {
        if (!this.activeNumber) return;
        
        this.numberExpiry += (15 * 60 * 1000); // Add 15 minutes
        this.showNotification('Number expiry extended by 15 minutes', 'success');
    }

    releaseNumber() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        if (this.activeNumber) {
            this.addToHistory(this.activeNumber);
        }
        
        this.activeNumber = null;
        this.numberExpiry = null;
        
        document.getElementById('numberDisplay').style.display = 'none';
        document.getElementById('extendBtn').style.display = 'none';
        document.getElementById('releaseBtn').style.display = 'none';
        
        this.showNotification('Virtual number released', 'info');
        this.updateStats();
    }

    simulateWelcomeMessage() {
        const welcomeMessages = [
            `Welcome to ${this.getServiceName()}! Your virtual number ${this.activeNumber.number} is ready.`,
            `Virtual number activated for ${this.getServiceName()}. You can now receive SMS.`,
            `Your temporary number is ready. Expires in 15 minutes.`
        ];
        
        this.addMessage({
            sender: 'System',
            body: welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)],
            timestamp: new Date(),
            type: 'system'
        });
    }

    simulateOTP() {
        if (!this.activeNumber) {
            this.showNotification('Please get a virtual number first', 'error');
            return;
        }

        const services = {
            'whatsapp': ['WhatsApp', '123456'],
            'telegram': ['Telegram', '654321'],
            'google': ['Google', '789012'],
            'facebook': ['Facebook', '456789'],
            'twitter': ['Twitter', '987654'],
            'instagram': ['Instagram', '321098'],
            'banking': ['Your Bank', '112233'],
            'crypto': ['Crypto Exchange', '445566']
        };

        const service = document.getElementById('serviceSelect').value;
        const [serviceName, otpCode] = services[service] || ['Test Service', '999999'];

        const otpMessage = {
            sender: serviceName,
            body: `Your verification code is: ${otpCode}. Do not share this code with anyone.`,
            timestamp: new Date(),
            type: 'otp',
            otp: otpCode
        };

        this.addMessage(otpMessage);
        this.showNotification(`Test OTP received: ${otpCode}`, 'success');
    }

    addMessage(message) {
        this.messages.unshift(message); // Add to beginning
        this.renderMessages();
        this.updateStats();
        
        // Auto-copy OTP if enabled
        if (message.type === 'otp' && document.getElementById('autoCopy').checked) {
            this.copyToClipboard(message.otp);
            this.showNotification(`OTP copied to clipboard: ${message.otp}`, 'success');
        }
    }

    renderMessages() {
        const container = document.getElementById('messagesContainer');
        
        if (this.messages.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; color: #7f8c8d; padding: 40px;">
                    No messages received yet. Get a virtual number to start receiving SMS.
                </div>
            `;
            return;
        }

        container.innerHTML = this.messages.map(message => `
            <div class="message ${message.type === 'otp' ? 'otp' : ''}">
                <div class="message-header">
                    <span class="message-sender">${message.sender}</span>
                    <span class="message-time">${this.formatTime(message.timestamp)}</span>
                </div>
                <div class="message-body">
                    ${message.body}
                    ${message.otp ? `<div class="otp-code">${message.otp}</div>` : ''}
                </div>
            </div>
        `).join('');
    }

    formatTime(date) {
        return new Date(date).toLocaleTimeString('en-US', { 
            hour12: true, 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    updateStats() {
        document.getElementById('totalMessages').textContent = this.messages.length;
        document.getElementById('otpCount').textContent = this.messages.filter(m => m.type === 'otp').length;
        document.getElementById('activeNumber').textContent = this.activeNumber ? '1' : '0';
    }

    clearMessages() {
        this.messages = [];
        this.renderMessages();
        this.updateStats();
        this.showNotification('All messages cleared', 'info');
    }

    quickService(service) {
        document.getElementById('serviceSelect').value = service;
        this.getVirtualNumber();
    }

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).catch(err => {
            console.error('Failed to copy text: ', err);
        });
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.style.background = type === 'error' ? '#e74c3c' : 
                                      type === 'success' ? '#27ae60' : '#3498db';
        notification.style.display = 'block';
        
        setTimeout(() => {
            notification.style.display = 'none';
        }, 3000);
    }

    getServiceName() {
        const serviceMap = {
            'whatsapp': 'WhatsApp',
            'telegram': 'Telegram',
            'google': 'Google',
            'facebook': 'Facebook',
            'twitter': 'Twitter',
            'instagram': 'Instagram',
            'banking': 'Banking Service',
            'crypto': 'Crypto Exchange',
            'random': 'General SMS'
        };
        return serviceMap[document.getElementById('serviceSelect').value] || 'Unknown Service';
    }

    addToHistory(numberInfo) {
        let history = JSON.parse(localStorage.getItem('numberHistory') || '[]');
        history.unshift({
            ...numberInfo,
            releasedAt: new Date(),
            messagesReceived: this.messages.length
        });
        
        // Keep only last 50 entries
        history = history.slice(0, 50);
        localStorage.setItem('numberHistory', JSON.stringify(history));
        this.renderHistory();
    }

    renderHistory() {
        const history = JSON.parse(localStorage.getItem('numberHistory') || '[]');
        const container = document.getElementById('historyList');
        
        if (history.length === 0) {
            container.innerHTML = '<p>No history yet. Numbers will appear here after use.</p>';
            return;
        }

        container.innerHTML = history.map(item => `
            <div style="padding: 10px; border-bottom: 1px solid #ecf0f1;">
                <strong>${item.number}</strong> - ${this.getCountryName(item.country)}<br>
                <small>Service: ${item.service} | Used: ${new Date(item.createdAt).toLocaleDateString()}</small>
            </div>
        `).join('');
    }

    getCountryName(code) {
        const countries = {
            'us': 'United States', 'uk': 'United Kingdom', 'ca': 'Canada',
            'au': 'Australia', 'de': 'Germany', 'fr': 'France',
            'in': 'India', 'br': 'Brazil'
        };
        return countries[code] || code;
    }

    switchTab(tabName) {
        // Hide all tab contents
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Remove active class from all tabs
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Show selected tab content
        document.getElementById(tabName).classList.add('active');
        
        // Activate clicked tab
        event.target.classList.add('active');

        if (tabName === 'history') {
            this.renderHistory();
        }
    }

    loadSettings() {
        const settings = JSON.parse(localStorage.getItem('appSettings') || '{}');
        document.getElementById('autoDelete').value = settings.autoDelete || '0';
        document.getElementById('defaultCountry').value = settings.defaultCountry || 'us';
    }

    saveSettings() {
        const settings = {
            autoDelete: document.getElementById('autoDelete').value,
            defaultCountry: document.getElementById('defaultCountry').value
        };
        localStorage.setItem('appSettings', JSON.stringify(settings));
        this.showNotification('Settings saved successfully', 'success');
    }

    generateAPIKey() {
        const apiKey = 'vn_' + Math.random().toString(36).substr(2, 16) + '_' + Date.now().toString(36);
        this.showNotification(`API Key Generated: ${apiKey} - Saved to console`, 'success');
        console.log('Generated API Key:', apiKey);
    }
}

// Initialize the application
const app = new VirtualNumberApp();

// Global functions for HTML onclick handlers
function getVirtualNumber() { app.getVirtualNumber(); }
function extendNumber() { app.extendNumber(); }
function releaseNumber() { app.releaseNumber(); }
function simulateOTP() { app.simulateOTP(); }
function clearMessages() { app.clearMessages(); }
function quickService(service) { app.quickService(service); }
function switchTab(tabName) { app.switchTab(tabName); }
function saveSettings() { app.saveSettings(); }
function generateAPIKey() { app.generateAPIKey(); }

// Simulate incoming messages randomly
setInterval(() => {
    if (app.activeNumber && Math.random() < 0.1) { // 10% chance every interval
        const spamMessages = [
            { sender: 'Promo', body: 'Special offer! 50% off all products. Visit store.com' },
            { sender: 'News', body: 'Breaking news update available. Click to read more.' },
            { sender: 'Alert', body: 'Your account needs verification. Please update your details.' }
        ];
        
        const randomMessage = spamMessages[Math.floor(Math.random() * spamMessages.length)];
        app.addMessage({
            ...randomMessage,
            timestamp: new Date(),
            type: 'spam'
        });
    }
}, 30000); // Check every 30 seconds