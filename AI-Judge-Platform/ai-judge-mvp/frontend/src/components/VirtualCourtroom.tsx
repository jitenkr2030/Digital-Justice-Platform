import React, { useEffect, useState, useCallback } from 'react';
import DailyIframe from '@daily-co/daily-js';
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Monitor, 
  MonitorOff,
  PhoneOff,
  MessageSquare,
  Users,
  Circle
} from 'lucide-react';
import { CourtroomSession, SessionParticipant } from '../types';
import { courtroomAPI } from '../api';

interface VirtualCourtroomProps {
  session: CourtroomSession;
  participantToken: string;
  participantRole: 'judge' | 'claimant' | 'respondent' | 'observer';
  onLeave?: () => void;
}

export const VirtualCourtroom: React.FC<VirtualCourtroomProps> = ({
  session,
  participantToken,
  participantRole,
  onLeave
}) => {
  const [callFrame, setCallFrame] = useState<any>(null);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [participants, setParticipants] = useState<SessionParticipant[]>([]);
  const [isRecording, setIsRecording] = useState(session.recording_enabled);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');

  // Initialize Daily.co call
  useEffect(() => {
    const initializeCall = async () => {
      try {
        // Create Daily call frame
        const frame = DailyIframe.createFrame(
          document.getElementById('daily-video-container') as HTMLElement,
          {
            showLeaveButton: false,
            showFullscreenButton: true,
            iframeStyle: {
              position: 'absolute',
              width: '100%',
              height: '100%',
              border: '0',
              borderRadius: '12px',
            },
          }
        );

        // Join the call
        await frame.join({
          url: session.room_url,
          token: participantToken,
        });

        setCallFrame(frame);

        // Event listeners
        frame.on('participant-joined', handleParticipantJoined);
        frame.on('participant-left', handleParticipantLeft);
        frame.on('recording-started', () => setIsRecording(true));
        frame.on('recording-stopped', () => setIsRecording(false));
        frame.on('app-message', handleAppMessage);

        // Load participants
        loadParticipants();
      } catch (error) {
        console.error('Failed to initialize Daily call:', error);
      }
    };

    initializeCall();

    return () => {
      if (callFrame) {
        callFrame.destroy();
      }
    };
  }, [session, participantToken]);

  const handleParticipantJoined = useCallback((event: any) => {
    console.log('Participant joined:', event.participant);
    loadParticipants();
  }, []);

  const handleParticipantLeft = useCallback((event: any) => {
    console.log('Participant left:', event.participant);
    loadParticipants();
  }, []);

  const handleAppMessage = useCallback((event: any) => {
    if (event.data.type === 'chat') {
      setChatMessages(prev => [...prev, event.data.message]);
    }
  }, []);

  const loadParticipants = async () => {
    try {
      const data = await courtroomAPI.getParticipants(session.id);
      setParticipants(data);
    } catch (error) {
      console.error('Failed to load participants:', error);
    }
  };

  // Video controls
  const toggleVideo = () => {
    if (callFrame) {
      callFrame.setLocalVideo(!isVideoOn);
      setIsVideoOn(!isVideoOn);
    }
  };

  const toggleAudio = () => {
    if (callFrame) {
      callFrame.setLocalAudio(!isAudioOn);
      setIsAudioOn(!isAudioOn);
    }
  };

  const toggleScreenShare = async () => {
    if (!callFrame) return;

    try {
      if (isScreenSharing) {
        await callFrame.stopScreenShare();
        setIsScreenSharing(false);
      } else {
        await callFrame.startScreenShare();
        setIsScreenSharing(true);
      }
    } catch (error) {
      console.error('Screen share error:', error);
    }
  };

  const leaveCall = async () => {
    try {
      if (callFrame) {
        await callFrame.leave();
        await courtroomAPI.endSession(session.id);
      }
      if (onLeave) onLeave();
    } catch (error) {
      console.error('Failed to leave call:', error);
    }
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim() || !callFrame) return;

    try {
      // Send to backend
      await courtroomAPI.sendChatMessage(session.id, chatInput);

      // Send to all participants via Daily
      callFrame.sendAppMessage({
        type: 'chat',
        message: {
          text: chatInput,
          sender: participantRole,
          timestamp: new Date().toISOString(),
        },
      });

      setChatInput('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const startRecording = async () => {
    try {
      await courtroomAPI.startRecording(session.id);
      if (callFrame) {
        await callFrame.startRecording();
      }
    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  };

  const stopRecording = async () => {
    try {
      if (callFrame) {
        await callFrame.stopRecording();
      }
      await courtroomAPI.stopRecording(session.id);
    } catch (error) {
      console.error('Failed to stop recording:', error);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-900">
      {/* Header */}
      <div className="bg-gray-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">
            Virtual Courtroom - {session.room_name}
          </h1>
          <p className="text-gray-400 text-sm">Role: {participantRole}</p>
        </div>
        <div className="flex items-center space-x-4">
          {isRecording && (
            <div className="flex items-center space-x-2 text-red-500">
              <Circle className="w-3 h-3 fill-current animate-pulse" />
              <span className="text-sm font-medium">Recording</span>
            </div>
          )}
          <span className="text-gray-400 text-sm">
            {participants.length} participant{participants.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Video Container */}
      <div className="flex-1 relative bg-black">
        <div id="daily-video-container" className="absolute inset-0" />
      </div>

      {/* Controls Bar */}
      <div className="bg-gray-800 px-6 py-4">
        <div className="flex items-center justify-center space-x-4">
          {/* Audio Toggle */}
          <button
            onClick={toggleAudio}
            className={`p-4 rounded-full transition-colors ${
              isAudioOn
                ? 'bg-gray-700 hover:bg-gray-600'
                : 'bg-red-600 hover:bg-red-700'
            }`}
            title={isAudioOn ? 'Mute' : 'Unmute'}
          >
            {isAudioOn ? (
              <Mic className="w-6 h-6 text-white" />
            ) : (
              <MicOff className="w-6 h-6 text-white" />
            )}
          </button>

          {/* Video Toggle */}
          <button
            onClick={toggleVideo}
            className={`p-4 rounded-full transition-colors ${
              isVideoOn
                ? 'bg-gray-700 hover:bg-gray-600'
                : 'bg-red-600 hover:bg-red-700'
            }`}
            title={isVideoOn ? 'Stop Video' : 'Start Video'}
          >
            {isVideoOn ? (
              <Video className="w-6 h-6 text-white" />
            ) : (
              <VideoOff className="w-6 h-6 text-white" />
            )}
          </button>

          {/* Screen Share */}
          <button
            onClick={toggleScreenShare}
            className={`p-4 rounded-full transition-colors ${
              isScreenSharing
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
            title={isScreenSharing ? 'Stop Sharing' : 'Share Screen'}
          >
            {isScreenSharing ? (
              <MonitorOff className="w-6 h-6 text-white" />
            ) : (
              <Monitor className="w-6 h-6 text-white" />
            )}
          </button>

          {/* Recording (Judge only) */}
          {participantRole === 'judge' && (
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`p-4 rounded-full transition-colors ${
                isRecording
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
              title={isRecording ? 'Stop Recording' : 'Start Recording'}
            >
              <Circle
                className={`w-6 h-6 ${
                  isRecording ? 'text-white fill-current' : 'text-white'
                }`}
              />
            </button>
          )}

          {/* Chat */}
          <button
            onClick={() => setShowChat(!showChat)}
            className="p-4 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors"
            title="Chat"
          >
            <MessageSquare className="w-6 h-6 text-white" />
          </button>

          {/* Participants */}
          <button
            onClick={() => setShowParticipants(!showParticipants)}
            className="p-4 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors"
            title="Participants"
          >
            <Users className="w-6 h-6 text-white" />
          </button>

          {/* Leave Call */}
          <button
            onClick={leaveCall}
            className="p-4 rounded-full bg-red-600 hover:bg-red-700 transition-colors"
            title="Leave Call"
          >
            <PhoneOff className="w-6 h-6 text-white" />
          </button>
        </div>
      </div>

      {/* Chat Panel */}
      {showChat && (
        <div className="absolute right-0 top-0 bottom-0 w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
          <div className="px-4 py-3 border-b border-gray-700">
            <h3 className="text-white font-semibold">Chat</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className="bg-gray-700 rounded-lg p-3">
                <p className="text-blue-400 text-sm font-medium">{msg.sender}</p>
                <p className="text-white text-sm mt-1">{msg.text}</p>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-gray-700">
            <div className="flex space-x-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                placeholder="Type a message..."
                className="flex-1 bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={sendChatMessage}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Participants Panel */}
      {showParticipants && (
        <div className="absolute right-0 top-0 bottom-0 w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
          <div className="px-4 py-3 border-b border-gray-700">
            <h3 className="text-white font-semibold">
              Participants ({participants.length})
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {participants.map((participant) => (
              <div
                key={participant.id}
                className="bg-gray-700 rounded-lg p-3 flex items-center justify-between"
              >
                <div>
                  <p className="text-white font-medium">{participant.user_name}</p>
                  <p className="text-gray-400 text-sm capitalize">{participant.role}</p>
                </div>
                {participant.joined_at && (
                  <div className="w-3 h-3 bg-green-500 rounded-full" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
