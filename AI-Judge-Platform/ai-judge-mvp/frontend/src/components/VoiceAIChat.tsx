import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  Download,
  FileText,
  Loader,
  MessageCircle,
  User,
  Bot
} from 'lucide-react';
import { VoiceSession, VoiceMessage } from '../types';
import { voiceAIAPI } from '../api';

interface VoiceAIChatProps {
  session: VoiceSession;
  caseId?: string;
  onEnd?: () => void;
}

export const VoiceAIChat: React.FC<VoiceAIChatProps> = ({
  session,
  caseId,
  onEnd
}) => {
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [recordingTime, setRecordingTime] = useState(0);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load messages
  useEffect(() => {
    loadMessages();
  }, [session.id]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadMessages = async () => {
    try {
      const data = await voiceAIAPI.getMessages(session.id);
      setMessages(data);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  // Start voice recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processAudio(audioBlob);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start recording timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Failed to start recording:', error);
      alert('Microphone access denied. Please enable microphone permissions.');
    }
  };

  // Stop voice recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
    }
  };

  // Process recorded audio
  const processAudio = async (audioBlob: Blob) => {
    setIsProcessing(true);
    
    try {
      // Convert blob to base64
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      
      reader.onloadend = async () => {
        const base64Audio = reader.result as string;
        
        // Step 1: Transcribe audio
        const transcriptionResult = await voiceAIAPI.transcribe({
          session_id: session.id,
          audio_data: base64Audio,
        });

        // Add user message
        setMessages(prev => [...prev, transcriptionResult]);

        // Step 2: Process legal query
        if (transcriptionResult.content) {
          const queryResult = await voiceAIAPI.query({
            session_id: session.id,
            query: transcriptionResult.content,
            case_id: caseId,
          });

          // Step 3: Generate voice response
          const responseText = queryResult.analysis?.response || 'I understand your question.';
          const voiceResponse = await voiceAIAPI.respond(session.id, responseText);

          // Add AI message
          setMessages(prev => [...prev, voiceResponse]);

          // Auto-play response
          if (voiceResponse.audio_url) {
            playAudio(voiceResponse.audio_url, voiceResponse.id);
          }
        }
      };
    } catch (error) {
      console.error('Failed to process audio:', error);
      alert('Failed to process audio. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Send text message
  const sendTextMessage = async () => {
    if (!textInput.trim()) return;

    setIsProcessing(true);
    
    try {
      // Process as legal query
      const queryResult = await voiceAIAPI.query({
        session_id: session.id,
        query: textInput,
        case_id: caseId,
      });

      // Add user message (create placeholder)
      const userMessage: VoiceMessage = {
        id: `temp-${Date.now()}`,
        session_id: session.id,
        role: 'user',
        content: textInput,
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, userMessage]);

      // Generate voice response
      const responseText = queryResult.analysis?.response || 'I understand your question.';
      const voiceResponse = await voiceAIAPI.respond(session.id, responseText);

      // Add AI message
      setMessages(prev => [...prev, voiceResponse]);

      setTextInput('');
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Play audio message
  const playAudio = (audioUrl: string, messageId: string) => {
    // Stop current audio if playing
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }

    const audio = new Audio(audioUrl);
    audio.onended = () => {
      setPlayingMessageId(null);
      setCurrentAudio(null);
    };

    audio.play();
    setCurrentAudio(audio);
    setPlayingMessageId(messageId);
  };

  // Download transcript
  const downloadTranscript = async () => {
    try {
      const transcript = await voiceAIAPI.getTranscript(session.id);
      
      // Create downloadable file
      const blob = new Blob([transcript.full_transcript], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transcript-${session.id}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download transcript:', error);
      alert('Failed to download transcript.');
    }
  };

  // End session
  const handleEndSession = async () => {
    try {
      await voiceAIAPI.endSession(session.id);
      if (onEnd) onEnd();
    } catch (error) {
      console.error('Failed to end session:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getSessionTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      consultation: 'Legal Consultation',
      case_review: 'Case Review',
      hearing_prep: 'Hearing Preparation',
      follow_up: 'Follow-up Discussion',
    };
    return labels[type] || type;
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      {/* Header */}
      <div className="bg-gray-800/80 backdrop-blur-sm px-6 py-4 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white text-xl font-semibold flex items-center">
              <Bot className="w-6 h-6 mr-2 text-blue-400" />
              AI Legal Assistant
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              {getSessionTypeLabel(session.session_type)}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={downloadTranscript}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              title="Download Transcript"
            >
              <Download className="w-4 h-4" />
              <span className="text-sm">Transcript</span>
            </button>
            {session.status === 'active' && (
              <button
                onClick={handleEndSession}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                End Session
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-20">
            <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg">Start a conversation with your AI legal assistant</p>
            <p className="text-sm mt-2">You can speak or type your questions</p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-2xl rounded-lg p-4 ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-white border border-gray-700'
              }`}
            >
              <div className="flex items-start space-x-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.role === 'user' ? 'bg-blue-700' : 'bg-gray-700'
                  }`}
                >
                  {message.role === 'user' ? (
                    <User className="w-5 h-5" />
                  ) : (
                    <Bot className="w-5 h-5" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  {message.audio_url && message.role === 'assistant' && (
                    <button
                      onClick={() => playAudio(message.audio_url!, message.id)}
                      className={`mt-2 flex items-center space-x-2 px-3 py-1 rounded-lg transition-colors ${
                        playingMessageId === message.id
                          ? 'bg-blue-700 text-white'
                          : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                      <span className="text-xs">
                        {playingMessageId === message.id ? 'Playing...' : 'Play Audio'}
                      </span>
                    </button>
                  )}
                  {message.duration && (
                    <p className="text-xs text-gray-400 mt-1">
                      Duration: {message.duration}s
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {isProcessing && (
          <div className="flex justify-start">
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <div className="flex items-center space-x-3">
                <Loader className="w-5 h-5 text-blue-400 animate-spin" />
                <span className="text-white text-sm">Processing your request...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-gray-800/80 backdrop-blur-sm border-t border-gray-700 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Recording Status */}
          {isRecording && (
            <div className="mb-4 bg-red-900/30 border border-red-700 rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                <span className="text-white text-sm font-medium">Recording...</span>
                <span className="text-gray-300 text-sm">{formatTime(recordingTime)}</span>
              </div>
              <button
                onClick={stopRecording}
                className="px-4 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-colors"
              >
                Stop
              </button>
            </div>
          )}

          {/* Input Controls */}
          <div className="flex items-center space-x-3">
            {/* Voice Recording Button */}
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isProcessing}
              className={`p-4 rounded-full transition-all ${
                isRecording
                  ? 'bg-red-600 hover:bg-red-700 scale-110'
                  : 'bg-blue-600 hover:bg-blue-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
              title={isRecording ? 'Stop Recording' : 'Start Recording'}
            >
              {isRecording ? (
                <MicOff className="w-6 h-6 text-white" />
              ) : (
                <Mic className="w-6 h-6 text-white" />
              )}
            </button>

            {/* Text Input */}
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !isProcessing && sendTextMessage()}
              disabled={isRecording || isProcessing}
              placeholder="Or type your question here..."
              className="flex-1 bg-gray-700 text-white rounded-lg px-6 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            />

            {/* Send Button */}
            <button
              onClick={sendTextMessage}
              disabled={!textInput.trim() || isRecording || isProcessing}
              className="p-4 bg-blue-600 hover:bg-blue-700 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Send Message"
            >
              <Send className="w-6 h-6 text-white" />
            </button>
          </div>

          <p className="text-gray-400 text-xs text-center mt-3">
            Click the microphone to speak or type your legal question
          </p>
        </div>
      </div>
    </div>
  );
};
