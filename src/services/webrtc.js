class WebRTCService {
  constructor() {
    this.localStream = null;
    this.screenStream = null;
    this.peerConnections = new Map(); // socketId -> RTCPeerConnection
    this.remoteStreams = new Map(); // socketId -> MediaStream
    this.audioEnabled = true;
    this.videoEnabled = true;
    this.isScreenSharing = false;
    this.iceServers = [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' }
    ];
  }

  // Get list of media input/output devices
  async getDevices() {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return {
        audioInputs: devices.filter(d => d.kind === 'audioinput'),
        videoInputs: devices.filter(d => d.kind === 'videoinput'),
        audioOutputs: devices.filter(d => d.kind === 'audiooutput')
      };
    } catch (err) {
      console.warn('Unable to enumerate devices:', err);
      return { audioInputs: [], videoInputs: [], audioOutputs: [] };
    }
  }

  // Initialize Local User Media Stream
  async getLocalMediaStream(audioDeviceId = null, videoDeviceId = null) {
    try {
      const constraints = {
        audio: audioDeviceId ? { deviceId: { exact: audioDeviceId } } : true,
        video: videoDeviceId
          ? { deviceId: { exact: videoDeviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
          : { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }
      };

      this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
      this.audioEnabled = true;
      this.videoEnabled = true;
      return { stream: this.localStream, error: null };
    } catch (err) {
      console.error('Error acquiring media devices:', err);
      
      // Fallback: try audio only if video fails (or vice versa)
      try {
        this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        this.videoEnabled = false;
        return { stream: this.localStream, error: 'Camera permission denied or camera unavailable. Microphone active.' };
      } catch (audioErr) {
        // Create canvas video & silent audio fallback stream for browser preview compatibility
        const canvasStream = this.createDummyMediaStream();
        this.localStream = canvasStream;
        this.audioEnabled = false;
        this.videoEnabled = false;
        return { stream: canvasStream, error: 'Microphone and camera permissions denied. Joining in preview mode.' };
      }
    }
  }

  // Dummy fallback media stream generator when user denies hardware permissions
  createDummyMediaStream() {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    
    // Draw background gradient
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 640, 480);
    ctx.fillStyle = '#6366f1';
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Camera Disabled', 320, 240);

    const stream = canvas.captureStream(15);
    
    // Create silent audio track
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const dst = audioCtx.createMediaStreamDestination();
    osc.connect(dst);
    osc.start();
    const silentTrack = dst.stream.getAudioTracks()[0];
    silentTrack.enabled = false;
    
    stream.addTrack(silentTrack);
    return stream;
  }

  // Toggle Microphone Mute State
  toggleAudio(enabled) {
    this.audioEnabled = enabled !== undefined ? enabled : !this.audioEnabled;
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach(track => {
        track.enabled = this.audioEnabled;
      });
    }
    return this.audioEnabled;
  }

  // Toggle Camera State
  toggleVideo(enabled) {
    this.videoEnabled = enabled !== undefined ? enabled : !this.videoEnabled;
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach(track => {
        track.enabled = this.videoEnabled;
      });
    }
    return this.videoEnabled;
  }

  // Trigger Screen Sharing (`getDisplayMedia`)
  async startScreenShare() {
    try {
      this.screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: 'always' },
        audio: false
      });

      this.isScreenSharing = true;

      // Handle user stopping screen share via native browser bar
      this.screenStream.getVideoTracks()[0].onended = () => {
        this.stopScreenShare();
      };

      return { stream: this.screenStream, error: null };
    } catch (err) {
      console.warn('Screen share cancelled or failed:', err);
      this.isScreenSharing = false;
      return { stream: null, error: err.message || 'Screen sharing cancelled' };
    }
  }

  // Stop Screen Share
  stopScreenShare() {
    if (this.screenStream) {
      this.screenStream.getTracks().forEach(track => track.stop());
      this.screenStream = null;
    }
    this.isScreenSharing = false;
  }

  // Create Peer Connection for remote participant
  createPeerConnection(targetSocketId, onTrackCallback, sendSignalCallback) {
    const pc = new RTCPeerConnection({ iceServers: this.iceServers });

    // Add local tracks to peer connection
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        pc.addTrack(track, this.localStream);
      });
    }

    // Handle ICE Candidate generation
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        sendSignalCallback({
          toSocketId: targetSocketId,
          signalData: { type: 'candidate', candidate: event.candidate }
        });
      }
    };

    // Handle incoming remote media tracks
    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      this.remoteStreams.set(targetSocketId, remoteStream);
      if (onTrackCallback) {
        onTrackCallback(targetSocketId, remoteStream);
      }
    };

    this.peerConnections.set(targetSocketId, pc);
    return pc;
  }

  // Clean up media streams and connections
  stopAll() {
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }
    if (this.screenStream) {
      this.screenStream.getTracks().forEach(track => track.stop());
      this.screenStream = null;
    }
    this.peerConnections.forEach(pc => pc.close());
    this.peerConnections.clear();
    this.remoteStreams.clear();
  }
}

export const webrtcService = new WebRTCService();
