# Phase 4 Frontend Integration Guide
## Virtual Courtroom & Voice AI - React Implementation

**Target Completion:** 1-2 weeks  
**Difficulty:** Medium-Advanced  
**Prerequisites:** React, Daily.co SDK, Web Audio API

---

## 📋 Overview

This guide provides step-by-step instructions for building the Phase 4 frontend to integrate with the completed backend APIs.

---

## 🎯 Components to Build

### 1. Virtual Courtroom Components (Priority: High)

#### A. **CourtRoomSessionCreator.jsx**
**Purpose:** Create and schedule virtual courtroom sessions

**Props:**
```javascript
{
  caseId: string,
  caseNumber: string,
  onSessionCreated: (session) => void
}
```

**Features:**
- Date/time picker for scheduling
- Duration selector (30, 60, 90, 120 minutes)
- Title and description inputs
- Enterprise tier verification
- API: `POST /api/courtroom/sessions`

**Example:**
```jsx
import { useState } from 'react';
import axios from 'axios';

const CourtRoomSessionCreator = ({ caseId, caseNumber }) => {
  const [sessionData, setSessionData] = useState({
    case_id: caseId,
    scheduled_time: new Date().toISOString(),
    duration_minutes: 60,
    title: `Hearing for Case ${caseNumber}`,
    description: ''
  });

  const createSession = async () => {
    const token = localStorage.getItem('access_token');
    const response = await axios.post(
      'http://localhost:8001/api/courtroom/sessions',
      sessionData,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  };

  return (
    <div className="session-creator">
      <h2>Schedule Virtual Courtroom Hearing</h2>
      {/* Form inputs here */}
    </div>
  );
};
```

---

#### B. **VideoRoom.jsx**
**Purpose:** Main video conferencing interface

**Installation:**
```bash
npm install @daily-co/daily-js @daily-co/daily-react
```

**Features:**
- Daily.co video integration
- Participant grid layout
- Camera/mic controls
- Screen share button
- Recording indicator
- Leave session button

**Example:**
```jsx
import DailyIframe from '@daily-co/daily-react';
import { useEffect, useState } from 'react';

const VideoRoom = ({ sessionId, participantToken }) => {
  const [roomUrl, setRoomUrl] = useState(null);

  useEffect(() => {
    // Join session and get room URL
    const joinSession = async () => {
      const response = await axios.post(
        `http://localhost:8001/api/courtroom/sessions/${sessionId}/join`,
        {
          session_id: sessionId,
          user_id: userId,
          role: 'claimant',
          display_name: userName
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRoomUrl(response.data.room_url + `?t=${response.data.token}`);
    };
    joinSession();
  }, [sessionId]);

  return (
    <div className="video-room">
      {roomUrl && (
        <DailyIframe
          url={roomUrl}
          showLeaveButton
          showFullscreenButton
          iframeStyle={{
            width: '100%',
            height: '600px',
            border: 'none',
            borderRadius: '8px'
          }}
        />
      )}
    </div>
  );
};
```

---

#### C. **SessionDashboard.jsx**
**Purpose:** View all courtroom sessions for a case

**Features:**
- List upcoming sessions
- List past sessions
- Session status badges
- Join session button (for upcoming)
- View recording button (for completed)
- API: `GET /api/courtroom/sessions/case/{case_id}`

**Example:**
```jsx
const SessionDashboard = ({ caseId }) => {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    const fetchSessions = async () => {
      const response = await axios.get(
        `http://localhost:8001/api/courtroom/sessions/case/${caseId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSessions(response.data.sessions);
    };
    fetchSessions();
  }, [caseId]);

  return (
    <div className="session-dashboard">
      <h3>Virtual Courtroom Sessions</h3>
      {sessions.map(session => (
        <SessionCard key={session.id} session={session} />
      ))}
    </div>
  );
};
```

---

### 2. Voice AI Components (Priority: High)

#### A. **VoiceAssistant.jsx**
**Purpose:** Main voice AI interface

**Features:**
- Microphone button (press to talk)
- Audio waveform visualization
- Real-time transcription display
- AI response playback
- Message history

**Required Libraries:**
```bash
npm install wavesurfer.js
```

**Example:**
```jsx
import { useState, useRef, useEffect } from 'react';

const VoiceAssistant = ({ caseId }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [messages, setMessages] = useState([]);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const mediaRecorderRef = useRef(null);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);
    mediaRecorderRef.current = mediaRecorder;

    const audioChunks = [];
    mediaRecorder.ondataavailable = (event) => {
      audioChunks.push(event.data);
    };

    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = async () => {
        const base64Audio = reader.result.split(',')[1];
        
        // Send to transcription API
        const transcriptResponse = await axios.post(
          'http://localhost:8001/api/voice/transcribe',
          {
            session_id: sessionId,
            audio_data: base64Audio,
            format: 'webm'
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const transcript = transcriptResponse.data.text;
        setCurrentTranscript(transcript);

        // Process legal query
        const queryResponse = await axios.post(
          'http://localhost:8001/api/voice/query',
          {
            session_id: sessionId,
            query: transcript,
            case_id: caseId,
            include_case_context: true
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        // Add messages to history
        setMessages([
          ...messages,
          { role: 'user', text: transcript },
          { role: 'assistant', text: queryResponse.data.response }
        ]);
      };
    };

    mediaRecorder.start();
    setIsRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  return (
    <div className="voice-assistant">
      <div className="messages">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            {msg.text}
          </div>
        ))}
      </div>
      
      <button
        onMouseDown={startRecording}
        onMouseUp={stopRecording}
        className={isRecording ? 'recording' : ''}
      >
        {isRecording ? '🎤 Recording...' : '🎤 Hold to Speak'}
      </button>
    </div>
  );
};
```

---

#### B. **VoiceSessionHistory.jsx**
**Purpose:** View past voice AI conversations

**Features:**
- List of past sessions
- Session duration
- Message count
- Transcript viewer
- API: `GET /api/voice/sessions/user/{user_id}`

---

#### C. **TranscriptViewer.jsx**
**Purpose:** Display conversation transcript with analysis

**Features:**
- Full conversation history
- User/AI message differentiation
- Key topics highlighted
- Legal issues identified
- Download transcript button
- API: `GET /api/voice/sessions/{session_id}/transcript`

**Example:**
```jsx
const TranscriptViewer = ({ sessionId }) => {
  const [transcript, setTranscript] = useState(null);

  useEffect(() => {
    const fetchTranscript = async () => {
      const response = await axios.get(
        `http://localhost:8001/api/voice/sessions/${sessionId}/transcript`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTranscript(response.data);
    };
    fetchTranscript();
  }, [sessionId]);

  return (
    <div className="transcript-viewer">
      <h3>Session Transcript</h3>
      {transcript && (
        <>
          <div className="summary">{transcript.transcript.summary}</div>
          <div className="key-points">
            <h4>Key Topics:</h4>
            <ul>
              {JSON.parse(transcript.transcript.key_points).map((topic, i) => (
                <li key={i}>{topic}</li>
              ))}
            </ul>
          </div>
          <div className="messages">
            {transcript.messages.map(msg => (
              <div key={msg.id} className={`msg-${msg.role}`}>
                <strong>{msg.role === 'user' ? 'You' : 'AI Judge'}:</strong>
                <p>{msg.text}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
```

---

## 🎨 UI/UX Guidelines

### Virtual Courtroom Design:
- **Colors**: Professional blue/gray palette
- **Icons**: Gavel, video camera, microphone
- **Layout**: Split screen (video + chat/participants)
- **Status Indicators**: Green (active), Yellow (waiting), Red (ended)

### Voice AI Design:
- **Colors**: Modern purple/blue gradient
- **Icons**: Microphone, sound waves, AI brain
- **Layout**: Chat-like interface
- **Animation**: Pulsing mic button when recording

---

## 🔌 API Integration Summary

### Authentication Header:
```javascript
const config = {
  headers: {
    Authorization: `Bearer ${localStorage.getItem('access_token')}`
  }
};
```

### Virtual Courtroom APIs:
| Action | Method | Endpoint |
|--------|--------|----------|
| Create Session | POST | `/api/courtroom/sessions` |
| Join Session | POST | `/api/courtroom/sessions/{id}/join` |
| Start/Stop | POST | `/api/courtroom/sessions/{id}/control` |
| Get Sessions | GET | `/api/courtroom/sessions/case/{case_id}` |
| Get Recording | GET | `/api/courtroom/sessions/{id}/recording` |

### Voice AI APIs:
| Action | Method | Endpoint |
|--------|--------|----------|
| Create Session | POST | `/api/voice/sessions` |
| Transcribe | POST | `/api/voice/transcribe` |
| Query | POST | `/api/voice/query` |
| End Session | POST | `/api/voice/sessions/{id}/end` |
| Get Transcript | GET | `/api/voice/sessions/{id}/transcript` |

---

## 🧪 Testing Checklist

### Virtual Courtroom:
- [ ] Create session successfully
- [ ] Join session with correct token
- [ ] Video displays properly
- [ ] Audio works bidirectionally
- [ ] Chat messages appear
- [ ] Screen share functions
- [ ] Recording available after session
- [ ] Transcript generated

### Voice AI:
- [ ] Microphone permission granted
- [ ] Audio recorded properly
- [ ] Transcription accurate
- [ ] AI response relevant
- [ ] Audio playback works
- [ ] Message history persists
- [ ] Transcript downloadable

---

## 📦 Required npm Packages

```json
{
  "dependencies": {
    "@daily-co/daily-js": "^0.50.0",
    "@daily-co/daily-react": "^0.32.0",
    "axios": "^1.6.0",
    "wavesurfer.js": "^7.4.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0"
  }
}
```

---

## 🚀 Implementation Roadmap

### Week 1:
**Days 1-2**: Virtual Courtroom
- [ ] Session creator component
- [ ] Daily.co integration
- [ ] Session dashboard

**Days 3-4**: Voice AI
- [ ] Voice recording setup
- [ ] Transcription integration
- [ ] Message display

**Day 5**: Testing & Refinement
- [ ] End-to-end testing
- [ ] Bug fixes
- [ ] UI polish

### Week 2:
**Days 6-7**: Advanced Features
- [ ] Recording playback
- [ ] Transcript viewer
- [ ] Session history

**Days 8-9**: Integration
- [ ] Connect to case management
- [ ] Payment tier validation
- [ ] Error handling

**Day 10**: Final Testing & Deployment
- [ ] Full system test
- [ ] Documentation
- [ ] Deploy to production

---

## 💡 Pro Tips

### Performance:
1. Use React.memo for message components
2. Implement virtual scrolling for long transcripts
3. Lazy load recordings
4. Compress audio before upload

### UX:
1. Show loading states during API calls
2. Display error messages clearly
3. Add visual feedback for recording
4. Confirm before leaving active session

### Security:
1. Validate Enterprise tier before showing Phase 4 features
2. Sanitize user inputs
3. Handle token expiration gracefully
4. Don't store sensitive data in localStorage

---

## 🐛 Common Issues & Solutions

### Issue 1: "Session not found"
**Solution:** Ensure session_id from creation response is stored correctly

### Issue 2: Microphone not working
**Solution:** Check browser permissions and HTTPS requirement

### Issue 3: Video not loading
**Solution:** Verify Daily.co token is appended to room URL

### Issue 4: Transcription fails
**Solution:** Check audio format is webm/wav and size < 25MB

---

## 📝 Example Routing Structure

```jsx
// In App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';

<Routes>
  {/* Existing routes */}
  <Route path="/cases/:caseId" element={<CaseDetails />} />
  
  {/* Phase 4 routes */}
  <Route path="/cases/:caseId/courtroom" element={<VirtualCourtroom />} />
  <Route path="/cases/:caseId/courtroom/:sessionId" element={<VideoRoom />} />
  <Route path="/cases/:caseId/voice" element={<VoiceAssistant />} />
  <Route path="/voice/sessions/:sessionId" element={<TranscriptViewer />} />
</Routes>
```

---

## 🎯 Success Criteria

✅ **Phase 4 Frontend Complete When:**
- All 8 components functional
- Video calls working end-to-end
- Voice recording and transcription working
- AI responses displaying correctly
- Transcripts accessible
- All tests passing
- Responsive on mobile
- Documentation complete

---

## 📞 Support

**Backend API Documentation:** `http://localhost:8001/docs`  
**Backend Test Scripts:** `/workspace/ai-judge-mvp/test_phase4_complete.py`  
**Phase 4 Summary:** `/workspace/ai-judge-mvp/PHASE_4_SUMMARY.md`

---

**Next Step:** Start with `CourtRoomSessionCreator.jsx` and build incrementally! 🚀

---

Generated: November 20, 2025  
Estimated Time: 5-10 days for complete frontend implementation
