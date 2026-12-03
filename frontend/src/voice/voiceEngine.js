export class VoiceEngine {
    constructor() {
        this.recognition = null;
        this.listening = false;

        this.SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;
    }

    isSupported() {
        return Boolean(this.SpeechRecognition);
    }

    start(onResult, onStatus, onError) {
        if (!this.isSupported()) {
            onError("Speech recognition is not supported. Try Chrome or Edge.");
            return;
        }

        if (this.listening) return;

        const recognition =
            new this.SpeechRecognition();

        this.recognition = recognition;

        recognition.lang = "en-IN";
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            this.listening = true;
            onStatus(true);
        };

        recognition.onresult = (event) => {
            const transcript =
                event.results[0][0].transcript;

            onResult(transcript);
        };

        recognition.onerror = (event) => {
            this.listening = false;
            onStatus(false);

            if (event.error !== "aborted") {
                onError("Voice error: " + event.error);
            }
        };

        recognition.onend = () => {
            this.listening = false;
            onStatus(false);
        };

        try {
            this.listening = true;
            recognition.start();

        } catch (error) {
            this.listening = false;
            onStatus(false);
            onError(error.message);
        }
    }

    stop() {
        if (this.recognition) {
            this.recognition.abort();
            this.recognition = null;
        }

        this.listening = false;
    }

    speak(text) {
        if (!window.speechSynthesis) return;

        window.speechSynthesis.cancel();

        const speech =
            new SpeechSynthesisUtterance(text);

        speech.lang = "en-IN";
        speech.rate = 0.95;
        speech.pitch = 1;
        speech.volume = 1;

        window.speechSynthesis.speak(speech);
    }

    stopSpeaking() {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
    }
}