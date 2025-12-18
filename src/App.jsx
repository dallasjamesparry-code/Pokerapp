import React, { useState, useEffect, useRef } from 'react';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState('login');
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [activeEvent, setActiveEvent] = useState(null);

  useEffect(() => {
    try {
      const savedUsers = localStorage.getItem('dbPokerUsers');
      const savedEvents = localStorage.getItem('dbPokerEvents');
      const savedCurrentUser = localStorage.getItem('dbPokerCurrentUser');
      
      if (savedUsers) setUsers(JSON.parse(savedUsers));
      if (savedEvents) setEvents(JSON.parse(savedEvents));
      if (savedCurrentUser) {
        const user = JSON.parse(savedCurrentUser);
        setCurrentUser(user);
        setView('eventSelect');
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('dbPokerUsers', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('dbPokerEvents', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('dbPokerCurrentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('dbPokerCurrentUser');
    }
  }, [currentUser]);

  const logout = () => {
    setCurrentUser(null);
    setView('login');
    setActiveEvent(null);
  };

  const updateEvent = (updatedEvent) => {
    setActiveEvent(updatedEvent);
    setEvents(events.map(e => e.id === updatedEvent.id ? updatedEvent : e));
  };

  if (view === 'login') {
    return <LoginView users={users} setUsers={setUsers} setCurrentUser={setCurrentUser} setView={setView} />;
  }
  
  if (view === 'eventSelect') {
    return <EventSelectView currentUser={currentUser} events={events} setEvents={setEvents} setView={setView} setActiveEvent={setActiveEvent} logout={logout} />;
  }
  
  if (view === 'createEvent') {
    return <CreateEventView currentUser={currentUser} events={events} setEvents={setEvents} setView={setView} />;
  }
  
  if ((view === 'playerSetup' || view === 'tableSetup' || view === 'prizeStructure' || view === 'payoutReconciliation' || view === 'playerResults' || view === 'uploadPhoto' || view === 'eventReport' || view === 'tournamentClock') && activeEvent) {
    return <EventManagementView event={activeEvent} updateEvent={updateEvent} setView={setView} currentView={view} currentUser={currentUser} />;
  }

  return <div>Loading...</div>;
}

function LoginView({ users, setUsers, setCurrentUser, setView }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      setCurrentUser(user);
      setView('eventSelect');
    } else {
      setError('Invalid username or password');
    }
  };

  const handleRegister = () => {
    if (!username || username.trim() === '') {
      setError('Username is required');
      return;
    }
    
    if (!password || password.trim() === '') {
      setError('Password is required');
      return;
    }
    
    if (users.find(u => u.username === username.trim())) {
      setError('Username already exists');
      return;
    }
    
    const newUser = {
      id: Date.now(),
      username: username.trim(),
      password: password.trim(),
      fullName: fullName.trim() || username.trim(),
      createdAt: new Date().toISOString()
    };
    
    setUsers([...users, newUser]);
    setCurrentUser(newUser);
    setView('eventSelect');
  };

  return (
    <div style={{minHeight: '100vh', background: 'linear-gradient(to bottom right, #06b6d4, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'}}>
      <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', padding: '32px', width: '100%', maxWidth: '448px'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px'}}>
          <div style={{backgroundColor: '#06b6d4', padding: '12px', borderRadius: '8px', marginRight: '12px'}}>
            <span style={{fontSize: '32px'}}>🏆</span>
          </div>
          <h1 style={{fontSize: '30px', fontWeight: 'bold', color: '#1f2937'}}>DB Poker</h1>
        </div>
        
        <div style={{display: 'flex', marginBottom: '24px', backgroundColor: '#f3f4f6', borderRadius: '8px', padding: '4px'}}>
          <button
            onClick={() => { setIsRegister(false); setError(''); }}
            style={{flex: 1, padding: '8px', borderRadius: '6px', fontWeight: 500, border: 'none', cursor: 'pointer', backgroundColor: !isRegister ? '#06b6d4' : 'transparent', color: !isRegister ? 'white' : '#4b5563', transition: 'all 0.2s'}}>
            Login
          </button>
          <button
            onClick={() => { setIsRegister(true); setError(''); }}
            style={{flex: 1, padding: '8px', borderRadius: '6px', fontWeight: 500, border: 'none', cursor: 'pointer', backgroundColor: isRegister ? '#06b6d4' : 'transparent', color: isRegister ? 'white' : '#4b5563', transition: 'all 0.2s'}}>
            Register
          </button>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
          {isRegister && (
            <div>
              <label style={{display: 'block', color: '#374151', marginBottom: '8px', fontWeight: 500}}>Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleRegister()}
                placeholder="John Doe"
                style={{width: '100%', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '16px', outline: 'none'}}
              />
            </div>
          )}
          
          <div>
            <label style={{display: 'block', color: '#374151', marginBottom: '8px', fontWeight: 500}}>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (isRegister ? handleRegister() : handleLogin())}
              placeholder="username"
              style={{width: '100%', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '16px', outline: 'none'}}
            />
          </div>
          
          <div>
            <label style={{display: 'block', color: '#374151', marginBottom: '8px', fontWeight: 500}}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (isRegister ? handleRegister() : handleLogin())}
              placeholder="password"
              style={{width: '100%', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '16px', outline: 'none'}}
            />
          </div>

          {error && (
            <div style={{color: '#dc2626', fontSize: '14px', backgroundColor: '#fef2f2', padding: '12px', borderRadius: '4px', border: '1px solid #fecaca'}}>{error}</div>
          )}

          <button
            onClick={isRegister ? handleRegister : handleLogin}
            style={{width: '100%', backgroundColor: '#06b6d4', color: 'white', fontWeight: 'bold', padding: '12px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '16px'}}>
            {isRegister ? 'Create Account' : 'Login'}
          </button>
        </div>
      </div>
    </div>
  );
}

function EventSelectView({ currentUser, events, setEvents, setView, setActiveEvent, logout }) {
  const userEvents = events.filter(e => e.createdBy === currentUser.id);

  return (
    <div style={{minHeight: '100vh', backgroundColor: '#f3f4f6'}}>
      <div style={{backgroundColor: '#06b6d4', color: 'white', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)'}}>
        <div style={{maxWidth: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{display: 'flex', alignItems: 'center'}}>
            <span style={{fontSize: '32px', marginRight: '12px'}}>🏆</span>
            <h1 style={{fontSize: '24px', fontWeight: 'bold'}}>DB Poker</h1>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
            <span>Welcome, {currentUser.fullName || currentUser.username}</span>
            <button
              onClick={logout}
              style={{display: 'flex', alignItems: 'center', padding: '8px 16px', backgroundColor: '#0891b2', borderRadius: '4px', border: 'none', color: 'white', cursor: 'pointer'}}>
              🚪 Logout
            </button>
          </div>
        </div>
      </div>

      <div style={{maxWidth: '1280px', margin: '0 auto', padding: '32px'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px'}}>
          <h2 style={{fontSize: '30px', fontWeight: 'bold', color: '#1f2937'}}>Select Event</h2>
          <button
            onClick={() => setView('createEvent')}
            style={{display: 'flex', alignItems: 'center', padding: '12px 24px', backgroundColor: '#a3e635', color: '#1f2937', borderRadius: '8px', fontWeight: 'bold', border: 'none', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)'}}>
            ➕ Create New Event
          </button>
        </div>

        {userEvents.length === 0 ? (
          <div style={{textAlign: 'center', padding: '64px 0', backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e5e7eb'}}>
            <div style={{fontSize: '64px', marginBottom: '16px'}}>📅</div>
            <p style={{color: '#6b7280', fontSize: '18px'}}>No events yet. Create your first event!</p>
          </div>
        ) : (
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px'}}>
            {userEvents.map(event => (
              <div
                key={event.id}
                onClick={() => { setActiveEvent(event); setView('playerSetup'); }}
                style={{backgroundColor: 'white', borderRadius: '8px', padding: '24px', cursor: 'pointer', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', transition: 'box-shadow 0.2s'}}
                onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.1)'}
                onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)'}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px'}}>
                  <h3 style={{fontSize: '20px', fontWeight: 'bold', color: '#1f2937'}}>{event.name}</h3>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm('Delete this event?')) {
                        setEvents(events.filter(ev => ev.id !== event.id));
                      }
                    }}
                    style={{color: '#ef4444', border: 'none', background: 'none', fontSize: '20px', cursor: 'pointer'}}>
                    ✕
                  </button>
                </div>
                
                <div style={{display: 'flex', flexDirection: 'column', gap: '8px', color: '#4b5563'}}>
                  <div style={{display: 'flex', alignItems: 'center'}}>
                    <span style={{marginRight: '8px'}}>📅</span>
                    <span>{new Date(event.dateTime).toLocaleString()}</span>
                  </div>
                  <div style={{display: 'flex', alignItems: 'center'}}>
                    <span style={{marginRight: '8px'}}>💵</span>
                    <span>Buy-in: ${event.buyIn}</span>
                  </div>
                  <div style={{display: 'flex', alignItems: 'center'}}>
                    <span style={{marginRight: '8px'}}>👥</span>
                    <span>{event.players.length} players</span>
                  </div>
                </div>
                
                <div style={{marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                  <span style={{padding: '4px 12px', borderRadius: '9999px', fontSize: '14px', fontWeight: 500, backgroundColor: event.registrationOpen ? '#a3e635' : '#e5e7eb', color: event.registrationOpen ? '#1f2937' : '#6b7280'}}>
                    {event.registrationOpen ? 'Registration Open' : 'Registration Closed'}
                  </span>
                  <span style={{fontSize: '20px'}}>→</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CreateEventView({ currentUser, events, setEvents, setView }) {
  const [name, setName] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [buyIn, setBuyIn] = useState(50);
  const [startingStack, setStartingStack] = useState(10000);
  const [registrationCloseTime, setRegistrationCloseTime] = useState('');
  const [blindStructure, setBlindStructure] = useState([
    { level: 1, smallBlind: 25, bigBlind: 50, ante: 0, duration: 20 },
    { level: 2, smallBlind: 50, bigBlind: 100, ante: 0, duration: 20 },
    { level: 3, smallBlind: 75, bigBlind: 150, ante: 25, duration: 20 },
    { level: 4, smallBlind: 100, bigBlind: 200, ante: 25, duration: 20 },
    { level: 5, smallBlind: 150, bigBlind: 300, ante: 50, duration: 20 },
    { level: 6, smallBlind: 200, bigBlind: 400, ante: 50, duration: 20 },
  ]);

  const createEvent = () => {
    if (!name.trim()) {
      alert('Please enter an event name');
      return;
    }
    if (!dateTime) {
      alert('Please select event date and time');
      return;
    }

    const newEvent = {
      id: Date.now(),
      name,
      dateTime,
      buyIn,
      startingStack,
      registrationCloseTime,
      createdBy: currentUser.id,
      createdAt: new Date().toISOString(),
      registrationOpen: true,
      blindStructure,
      players: [],
      tables: [],
      prizeStructure: {
        venueContribution: 0,
        reEntryPrice: buyIn,
        addOnPrice: buyIn * 0.5,
        prizes: [
          { place: 1, percentage: 50, amount: 0 },
          { place: 2, percentage: 30, amount: 0 },
          { place: 3, percentage: 20, amount: 0 }
        ]
      },
      payout: {
        buyInPaidPlayers: 0,
        buyInFreeEntryPlayers: 0,
        reEntryPaidPlayers: 0,
        addOnPaidPlayers: 0,
        adminFee: 0,
        cashCollected: 0,
        eftposCollected: 0
      },
      currentLevel: 0,
      timerSeconds: blindStructure[0].duration * 60,
      isPaused: true,
      status: 'setup'
    };

    setEvents([...events, newEvent]);
    setView('eventSelect');
  };

  return (
    <div style={{minHeight: '100vh', backgroundColor: '#f3f4f6'}}>
      <div style={{backgroundColor: '#06b6d4', color: 'white', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)'}}>
        <div style={{maxWidth: '1024px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{display: 'flex', alignItems: 'center'}}>
            <span style={{fontSize: '32px', marginRight: '12px'}}>🏆</span>
            <h1 style={{fontSize: '24px', fontWeight: 'bold'}}>DB Poker - Create Event</h1>
          </div>
          <button
            onClick={() => setView('eventSelect')}
            style={{color: 'white', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px'}}>
            ← Back to Events
          </button>
        </div>
      </div>

      <div style={{maxWidth: '1024px', margin: '0 auto', padding: '32px'}}>
        <div style={{backgroundColor: 'white', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px'}}>
          <h2 style={{fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '16px'}}>Event Details</h2>
          
          <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
            <div>
              <label style={{display: 'block', color: '#374151', marginBottom: '8px', fontWeight: 500}}>Event Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Friday Night Poker"
                style={{width: '100%', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '16px', outline: 'none'}}
              />
            </div>

            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px'}}>
              <div>
                <label style={{display: 'block', color: '#374151', marginBottom: '8px', fontWeight: 500}}>Event Date & Time</label>
                <input
                  type="datetime-local"
                  value={dateTime}
                  onChange={(e) => setDateTime(e.target.value)}
                  style={{width: '100%', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '16px', outline: 'none'}}
                />
              </div>

              <div>
                <label style={{display: 'block', color: '#374151', marginBottom: '8px', fontWeight: 500}}>Registration Closes</label>
                <input
                  type="time"
                  value={registrationCloseTime}
                  onChange={(e) => setRegistrationCloseTime(e.target.value)}
                  style={{width: '100%', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '16px', outline: 'none'}}
                />
              </div>
            </div>

            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px'}}>
              <div>
                <label style={{display: 'block', color: '#374151', marginBottom: '8px', fontWeight: 500}}>Buy-in ($)</label>
                <input
                  type="number"
                  value={buyIn}
                  onChange={(e) => setBuyIn(parseInt(e.target.value) || 0)}
                  style={{width: '100%', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '16px', outline: 'none'}}
                />
              </div>

              <div>
                <label style={{display: 'block', color: '#374151', marginBottom: '8px', fontWeight: 500}}>Starting Stack</label>
                <input
                  type="number"
                  value={startingStack}
                  onChange={(e) => setStartingStack(parseInt(e.target.value) || 0)}
                  style={{width: '100%', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '16px', outline: 'none'}}
                />
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={createEvent}
          style={{width: '100%', backgroundColor: '#a3e635', color: '#1f2937', fontWeight: 'bold', padding: '16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '18px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)'}}>
          Create Event
        </button>
      </div>
    </div>
  );
}

function EventManagementView({ event, updateEvent, setView, currentView, currentUser }) {
  return (
    <div style={{display: 'flex', height: '100vh'}}>
      <div style={{width: '256px', backgroundColor: '#1f2937', color: 'white', display: 'flex', flexDirection: 'column'}}>
        <div style={{padding: '16px', backgroundColor: '#06b6d4'}}>
          <div style={{display: 'flex', alignItems: 'center', marginBottom: '8px'}}>
            <span style={{fontSize: '24px', marginRight: '8px'}}>🏆</span>
            <span style={{fontWeight: 'bold'}}>DB Poker</span>
          </div>
          <div style={{fontSize: '14px', color: '#cffafe'}}>User: {currentUser.fullName || currentUser.username}</div>
        </div>

        <button
          onClick={() => setView('eventSelect')}
          style={{padding: '16px', textAlign: 'left', background: 'none', border: 'none', borderBottom: '1px solid #374151', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
          ← Select Event
        </button>

        <nav style={{flex: 1, overflowY: 'auto'}}>
          <button
            onClick={() => setView('tableSetup')}
            style={{width: '100%', padding: '16px', textAlign: 'left', background: currentView === 'tableSetup' ? '#374151' : 'none', border: 'none', borderBottom: '1px solid #374151', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
            🎲 Table Setup
          </button>
          <button
            onClick={() => setView('playerSetup')}
            style={{width: '100%', padding: '16px', textAlign: 'left', background: currentView === 'playerSetup' ? '#374151' : 'none', border: 'none', borderBottom: '1px solid #374151', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
            👥 Player Setup
          </button>
          <button
            onClick={() => setView('prizeStructure')}
            style={{width: '100%', padding: '16px', textAlign: 'left', background: currentView === 'prizeStructure' ? '#374151' : 'none', border: 'none', borderBottom: '1px solid #374151', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
            💰 Prize Structure
          </button>
          <button
            onClick={() => setView('payoutReconciliation')}
            style={{width: '100%', padding: '16px', textAlign: 'left', background: currentView === 'payoutReconciliation' ? '#374151' : 'none', border: 'none', borderBottom: '1px solid #374151', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
            💵 Payout Reconciliation
          </button>
          <button
            onClick={() => setView('playerResults')}
            style={{width: '100%', padding: '16px', textAlign: 'left', background: currentView === 'playerResults' ? '#374151' : 'none', border: 'none', borderBottom: '1px solid #374151', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
            🏅 Player Results
          </button>
          <button
            onClick={() => setView('uploadPhoto')}
            style={{width: '100%', padding: '16px', textAlign: 'left', background: currentView === 'uploadPhoto' ? '#374151' : 'none', border: 'none', borderBottom: '1px solid #374151', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
            📷 Upload Photo
          </button>
          <button
            onClick={() => setView('eventReport')}
            style={{width: '100%', padding: '16px', textAlign: 'left', background: currentView === 'eventReport' ? '#374151' : 'none', border: 'none', borderBottom: '1px solid #374151', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
            📋 Event Report
          </button>
          <button
            onClick={() => setView('tournamentClock')}
            style={{width: '100%', padding: '16px', textAlign: 'left', background: currentView === 'tournamentClock' ? '#374151' : 'none', border: 'none', borderBottom: '1px solid #374151', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
            ⏰ Tournament Clock
          </button>
        </nav>

        <div style={{padding: '16px', borderTop: '1px solid #374151'}}>
          <button
            onClick={() => {
              updateEvent({ ...event, registrationOpen: !event.registrationOpen });
            }}
            style={{width: '100%', padding: '12px', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer', backgroundColor: event.registrationOpen ? '#a3e635' : '#ef4444', color: event.registrationOpen ? '#1f2937' : 'white'}}>
            {event.registrationOpen ? 'Registration Open' : 'Registration Closed'}
            <div style={{fontSize: '12px', marginTop: '4px'}}>(click to {event.registrationOpen ? 'close' : 'open'})</div>
          </button>
        </div>
      </div>

      <div style={{flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>
        <div style={{backgroundColor: '#06b6d4', color: 'white', padding: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)'}}>
          <h1 style={{fontSize: '20px', fontWeight: 'bold'}}>
            {event.name} ({new Date(event.dateTime).toLocaleDateString()} {new Date(event.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} ${event.buyIn})
          </h1>
          {event.registrationCloseTime && (
            <p style={{fontSize: '14px', color: '#cffafe'}}>
              Registration closes {event.registrationCloseTime}
            </p>
          )}
        </div>

        <div style={{flex: 1, overflowY: 'auto'}}>
          {currentView === 'tableSetup' && <TableSetupView event={event} updateEvent={updateEvent} />}
          {currentView === 'playerSetup' && <PlayerSetupView event={event} updateEvent={updateEvent} />}
          {currentView === 'prizeStructure' && <PrizeStructureView event={event} updateEvent={updateEvent} />}
          {currentView === 'payoutReconciliation' && <PayoutReconciliationView event={event} updateEvent={updateEvent} />}
          {currentView === 'playerResults' && <PlayerResultsView event={event} updateEvent={updateEvent} />}
          {currentView === 'uploadPhoto' && <UploadPhotoView event={event} updateEvent={updateEvent} />}
          {currentView === 'eventReport' && <EventReportView event={event} updateEvent={updateEvent} />}
          {currentView === 'tournamentClock' && <TournamentClockView event={event} updateEvent={updateEvent} />}
        </div>
      </div>
    </div>
  );
}

function TableSetupView({ event, updateEvent }) {
  const addTable = () => {
    const newTable = {
      id: Date.now(),
      number: event.tables.length + 1,
      seats: 8,
      playersAssigned: 0
    };
    updateEvent({
      ...event,
      tables: [...event.tables, newTable]
    });
  };

  const removeTable = (tableId) => {
    const updated = event.tables.filter(t => t.id !== tableId);
    updated.forEach((t, idx) => t.number = idx + 1);
    updateEvent({
      ...event,
      tables: updated
    });
  };

  const updateTableSeats = (tableId, seats) => {
    updateEvent({
      ...event,
      tables: event.tables.map(t => t.id === tableId ? {...t, seats: parseInt(seats) || 0} : t)
    });
  };

  return (
    <div style={{padding: '24px'}}>
      <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '16px', marginBottom: '16px'}}>
        <h2 style={{fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '16px'}}>Table Setup</h2>
        
        <button
          onClick={addTable}
          style={{display: 'flex', alignItems: 'center', padding: '8px 16px', backgroundColor: '#a3e635', color: '#1f2937', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer', marginBottom: '16px'}}>
          ➕ Add a Table
        </button>
        
        <button
          style={{display: 'flex', alignItems: 'center', padding: '8px 16px', backgroundColor: '#a3e635', color: '#1f2937', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
          💾 Save
        </button>
      </div>

      <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden'}}>
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead style={{backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb'}}>
            <tr>
              <th style={{padding: '12px', textAlign: 'left', color: '#374151', fontWeight: 'bold'}}>Table Number/Name</th>
              <th style={{padding: '12px', textAlign: 'left', color: '#374151', fontWeight: 'bold'}}>Seats</th>
              <th style={{padding: '12px', textAlign: 'left', color: '#374151', fontWeight: 'bold'}}>Players Assigned</th>
              <th style={{padding: '12px', textAlign: 'left', color: '#374151', fontWeight: 'bold'}}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {event.tables.map((table, idx) => (
              <tr key={table.id} style={{borderBottom: '1px solid #e5e7eb', backgroundColor: idx % 2 === 0 ? 'white' : '#fafafa'}}>
                <td style={{padding: '12px'}}>
                  <input
                    type="text"
                    value={table.number}
                    readOnly
                    style={{width: '100px', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}
                  />
                </td>
                <td style={{padding: '12px'}}>
                  <input
                    type="number"
                    value={table.seats}
                    onChange={(e) => updateTableSeats(table.id, e.target.value)}
                    style={{width: '80px', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}
                  />
                </td>
                <td style={{padding: '12px'}}>{table.playersAssigned}</td>
                <td style={{padding: '12px'}}>
                  <button
                    onClick={() => removeTable(table.id)}
                    style={{padding: '4px 12px', backgroundColor: '#ef4444', color: 'white', borderRadius: '4px', border: 'none', cursor: 'pointer'}}>
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {event.tables.length === 0 && (
          <div style={{padding: '32px', textAlign: 'center', color: '#6b7280'}}>
            No tables added yet. Click "Add a Table" to get started.
          </div>
        )}
      </div>
    </div>
  );
}

function PlayerSetupView({ event, updateEvent }) {
  const [showAdd, setShowAdd] = useState(false);
  const [filterTerm, setFilterTerm] = useState('');
  const [newPlayer, setNewPlayer] = useState({
    cardNumber: '',
    fullName: '',
    addOns: 0,
    reEntries: 0
  });

  const addPlayer = () => {
    if (!newPlayer.fullName.trim()) {
      alert('Please enter player name');
      return;
    }

    const player = {
      id: Date.now(),
      cardNumber: newPlayer.cardNumber || `CARD-${Date.now()}`,
      fullName: newPlayer.fullName,
      addOns: newPlayer.addOns,
      reEntries: newPlayer.reEntries,
      table: null,
      seat: null,
      chips: event.startingStack,
      status: 'active',
      addedAt: new Date().toISOString()
    };

    updateEvent({
      ...event,
      players: [...event.players, player]
    });

    setNewPlayer({ cardNumber: '', fullName: '', addOns: 0, reEntries: 0 });
    setShowAdd(false);
  };

  const removePlayer = (playerId) => {
    if (window.confirm('Remove this player?')) {
      updateEvent({
        ...event,
        players: event.players.filter(p => p.id !== playerId)
      });
    }
  };

  const filteredPlayers = event.players.filter(p => 
    p.fullName.toLowerCase().includes(filterTerm.toLowerCase())
  );

  return (
    <div style={{padding: '24px'}}>
      <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '16px', marginBottom: '16px'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
          <h2 style={{fontSize: '24px', fontWeight: 'bold', color: '#1f2937'}}>
            Player Setup - {event.players.length} PLAYERS ADDED
          </h2>
          <div style={{display: 'flex', gap: '8px'}}>
            <button style={{display: 'flex', alignItems: 'center', padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '4px', background: 'white', cursor: 'pointer'}}>
              🖨️ Print Receipts
            </button>
            <button style={{display: 'flex', alignItems: 'center', padding: '8px 16px', backgroundColor: '#e5e7eb', borderRadius: '4px', border: 'none', cursor: 'pointer'}}>
              💾 Save
            </button>
          </div>
        </div>

        <div style={{display: 'flex', gap: '16px', marginBottom: '16px'}}>
          <input
            type="text"
            placeholder="Filter by name"
            value={filterTerm}
            onChange={(e) => setFilterTerm(e.target.value)}
            style={{flex: 1, padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', outline: 'none'}}
          />
          <button
            onClick={() => setFilterTerm('')}
            style={{padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '4px', background: 'white', cursor: 'pointer'}}>
            Clear
          </button>
          <button
            onClick={() => setShowAdd(!showAdd)}
            style={{display: 'flex', alignItems: 'center', padding: '8px 16px', backgroundColor: '#06b6d4', color: 'white', borderRadius: '4px', border: 'none', cursor: 'pointer'}}>
            ➕ Add a Player
          </button>
        </div>

        {showAdd && (
          <div style={{backgroundColor: '#f9fafb', padding: '16px', borderRadius: '8px', marginBottom: '16px', border: '1px solid #e5e7eb'}}>
            <h3 style={{fontWeight: 'bold', marginBottom: '12px'}}>Add New Player</h3>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px'}}>
              <input
                type="text"
                placeholder="Card Number (optional)"
                value={newPlayer.cardNumber}
                onChange={(e) => setNewPlayer({...newPlayer, cardNumber: e.target.value})}
                style={{padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}
              />
              <input
                type="text"
                placeholder="Full Name"
                value={newPlayer.fullName}
                onChange={(e) => setNewPlayer({...newPlayer, fullName: e.target.value})}
                style={{padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}
              />
              <input
                type="number"
                placeholder="Add-Ons"
                value={newPlayer.addOns}
                onChange={(e) => setNewPlayer({...newPlayer, addOns: parseInt(e.target.value) || 0})}
                style={{padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}
              />
              <input
                type="number"
                placeholder="Re-Entries"
                value={newPlayer.reEntries}
                onChange={(e) => setNewPlayer({...newPlayer, reEntries: parseInt(e.target.value) || 0})}
                style={{padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}
              />
            </div>
            <div style={{display: 'flex', gap: '8px', marginTop: '12px'}}>
              <button
                onClick={addPlayer}
                style={{padding: '8px 16px', backgroundColor: '#a3e635', color: '#1f2937', fontWeight: 'bold', borderRadius: '4px', border: 'none', cursor: 'pointer'}}>
                Add Player
              </button>
              <button
                onClick={() => setShowAdd(false)}
                style={{padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '4px', background: 'white', cursor: 'pointer'}}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden'}}>
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead style={{backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb'}}>
            <tr>
              <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Card Number</th>
              <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Full Name</th>
              <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Add-Ons</th>
              <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Re-Entries</th>
              <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Table</th>
              <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Seat</th>
              <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Added</th>
              <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPlayers.map((player, idx) => (
              <tr key={player.id} style={{borderBottom: '1px solid #e5e7eb', backgroundColor: idx % 2 === 0 ? 'white' : '#fafafa'}}>
                <td style={{padding: '12px'}}>{player.cardNumber}</td>
                <td style={{padding: '12px', fontWeight: 500}}>{player.fullName}</td>
                <td style={{padding: '12px'}}>{player.addOns}</td>
                <td style={{padding: '12px'}}>{player.reEntries}</td>
                <td style={{padding: '12px'}}>{player.table || '-'}</td>
                <td style={{padding: '12px'}}>{player.seat || '-'}</td>
                <td style={{padding: '12px', fontSize: '14px', color: '#6b7280'}}>
                  {new Date(player.addedAt).toLocaleTimeString()}
                </td>
                <td style={{padding: '12px'}}>
                  <button
                    onClick={() => removePlayer(player.id)}
                    style={{color: '#ef4444', border: 'none', background: 'none', cursor: 'pointer', fontSize: '16px'}}>
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredPlayers.length === 0 && (
          <div style={{padding: '32px', textAlign: 'center', color: '#6b7280'}}>
            No players added yet. Click "Add a Player" to get started.
          </div>
        )}
      </div>
    </div>
  );
}

function PrizeStructureView({ event, updateEvent }) {
  const [usePercentage, setUsePercentage] = useState(true);
  
  if (!event.prizeStructure) {
    event.prizeStructure = {
      venueContribution: 0,
      reEntryPrice: event.buyIn,
      addOnPrice: event.buyIn * 0.5,
      prizes: [
        { place: 1, percentage: 50, amount: 0 },
        { place: 2, percentage: 30, amount: 0 },
        { place: 3, percentage: 20, amount: 0 }
      ]
    };
  }

  const totalReEntries = event.players.reduce((sum, p) => sum + p.reEntries, 0);
  const totalAddOns = event.players.reduce((sum, p) => sum + p.addOns, 0);
  
  const prizePool = (event.players.length * event.buyIn) + 
                    (totalReEntries * event.prizeStructure.reEntryPrice) + 
                    (totalAddOns * event.prizeStructure.addOnPrice) + 
                    event.prizeStructure.venueContribution;

  const addPrize = () => {
    const newPrize = {
      place: event.prizeStructure.prizes.length + 1,
      percentage: 0,
      amount: 0
    };
    updateEvent({
      ...event,
      prizeStructure: {
        ...event.prizeStructure,
        prizes: [...event.prizeStructure.prizes, newPrize]
      }
    });
  };

  const removePrize = (index) => {
    const updated = event.prizeStructure.prizes.filter((_, i) => i !== index);
    updated.forEach((p, i) => p.place = i + 1);
    updateEvent({
      ...event,
      prizeStructure: {
        ...event.prizeStructure,
        prizes: updated
      }
    });
  };

  const updatePrize = (index, field, value) => {
    const updated = [...event.prizeStructure.prizes];
    updated[index][field] = parseFloat(value) || 0;
    updateEvent({
      ...event,
      prizeStructure: {
        ...event.prizeStructure,
        prizes: updated
      }
    });
  };

  const recalculate = () => {
    if (usePercentage) {
      const updated = event.prizeStructure.prizes.map(p => ({
        ...p,
        amount: (prizePool * p.percentage) / 100
      }));
      updateEvent({
        ...event,
        prizeStructure: {
          ...event.prizeStructure,
          prizes: updated
        }
      });
    }
  };

  const totalPercentage = event.prizeStructure.prizes.reduce((sum, p) => sum + p.percentage, 0);
  const totalAmount = event.prizeStructure.prizes.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div style={{padding: '24px'}}>
      <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '24px', marginBottom: '24px'}}>
        <h2 style={{fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '16px'}}>Prize Pool Structure</h2>
        
        <div style={{display: 'flex', gap: '8px', marginBottom: '24px'}}>
          <button style={{padding: '8px 16px', backgroundColor: '#84cc16', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
            🖨️ Print Receipt
          </button>
          <button 
            onClick={() => {
              event.prizeStructure.prizes = [
                { place: 1, percentage: 50, amount: 0 },
                { place: 2, percentage: 30, amount: 0 },
                { place: 3, percentage: 20, amount: 0 }
              ];
              updateEvent({...event});
            }}
            style={{padding: '8px 16px', backgroundColor: '#84cc16', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
            🔄 Re-set to Saved Amounts
          </button>
          <button 
            onClick={recalculate}
            style={{padding: '8px 16px', backgroundColor: '#84cc16', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
            🧮 Re-calculate Prize Structure
          </button>
          <button style={{padding: '8px 16px', backgroundColor: '#e5e7eb', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
            💾 Save
          </button>
        </div>

        <div style={{backgroundColor: '#f9fafb', padding: '16px', borderRadius: '8px', marginBottom: '24px'}}>
          <h3 style={{fontWeight: 'bold', marginBottom: '16px'}}>PRIZE POOL</h3>
          
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px'}}>
            <div>
              <label style={{display: 'block', marginBottom: '8px'}}>Prize Contribution per Player (BuyIn Fee = ${event.buyIn}):</label>
              <input
                type="number"
                value={event.buyIn}
                readOnly
                style={{width: '100px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', backgroundColor: '#f3f4f6'}}
              />
            </div>
            <div>
              <span>Players: {event.players.length} Re-Entries Entered: {totalReEntries} Add-Ons Entered: {totalAddOns}</span>
            </div>
          </div>

          <div style={{marginBottom: '16px'}}>
            <label style={{display: 'block', marginBottom: '8px'}}>Venue/Sponsor Contribution ($):</label>
            <input
              type="number"
              value={event.prizeStructure.venueContribution}
              onChange={(e) => updateEvent({
                ...event,
                prizeStructure: {...event.prizeStructure, venueContribution: parseFloat(e.target.value) || 0}
              })}
              style={{width: '100px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
            />
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px'}}>
            <div>
              <label style={{display: 'block', marginBottom: '8px'}}>Re-Entries (not entered) (Max per player: 2):</label>
              <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
                <input type="number" value="0" readOnly style={{width: '60px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', backgroundColor: '#f3f4f6'}} />
                <span>@</span>
                <span>$</span>
                <input
                  type="number"
                  value={event.prizeStructure.reEntryPrice}
                  onChange={(e) => updateEvent({
                    ...event,
                    prizeStructure: {...event.prizeStructure, reEntryPrice: parseFloat(e.target.value) || 0}
                  })}
                  style={{width: '80px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                />
              </div>
            </div>
            <div>
              <label style={{display: 'block', marginBottom: '8px'}}>Add-Ons (not entered) (Max per player: 1):</label>
              <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
                <input type="number" value="0" readOnly style={{width: '60px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', backgroundColor: '#f3f4f6'}} />
                <span>@</span>
                <span>$</span>
                <input
                  type="number"
                  value={event.prizeStructure.addOnPrice}
                  onChange={(e) => updateEvent({
                    ...event,
                    prizeStructure: {...event.prizeStructure, addOnPrice: parseFloat(e.target.value) || 0}
                  })}
                  style={{width: '80px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                />
              </div>
            </div>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px'}}>
            <div>
              <span style={{fontWeight: 'bold'}}>Prize Pool Amount: ${prizePool.toFixed(2)}</span>
            </div>
            <div>
              <span>Calculated Pool (to nearest $): ${Math.round(prizePool)}</span>
            </div>
          </div>

          <div>
            <label style={{marginBottom: '8px', display: 'block'}}>Adjust by Amount or Percentage:</label>
            <div style={{display: 'flex', gap: '16px'}}>
              <label style={{display: 'flex', alignItems: 'center', cursor: 'pointer'}}>
                <input
                  type="radio"
                  checked={usePercentage}
                  onChange={() => setUsePercentage(true)}
                  style={{marginRight: '8px'}}
                />
                Percentage
              </label>
              <label style={{display: 'flex', alignItems: 'center', cursor: 'pointer'}}>
                <input
                  type="radio"
                  checked={!usePercentage}
                  onChange={() => setUsePercentage(false)}
                  style={{marginRight: '8px'}}
                />
                Amount
              </label>
            </div>
          </div>
        </div>

        <div style={{marginBottom: '16px'}}>
          <button
            onClick={addPrize}
            style={{padding: '8px 16px', backgroundColor: '#06b6d4', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
            ➕ Add Prize Place
          </button>
        </div>

        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead style={{backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb'}}>
            <tr>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Place</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Percentage</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Amount ($)</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Actual %</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {event.prizeStructure.prizes.map((prize, idx) => (
              <tr key={idx} style={{borderBottom: '1px solid #e5e7eb'}}>
                <td style={{padding: '12px', fontWeight: 'bold'}}>{prize.place}</td>
                <td style={{padding: '12px'}}>
                  <input
                    type="number"
                    value={prize.percentage}
                    onChange={(e) => updatePrize(idx, 'percentage', e.target.value)}
                    style={{width: '80px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                  />
                </td>
                <td style={{padding: '12px'}}>
                  <input
                    type="number"
                    value={prize.amount.toFixed(2)}
                    onChange={(e) => updatePrize(idx, 'amount', e.target.value)}
                    style={{width: '100px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                  />
                </td>
                <td style={{padding: '12px'}}>
                  {prizePool > 0 ? ((prize.amount / prizePool) * 100).toFixed(1) : 0}%
                </td>
                <td style={{padding: '12px'}}>
                  {event.prizeStructure.prizes.length > 1 && (
                    <button
                      onClick={() => removePrize(idx)}
                      style={{padding: '4px 12px', backgroundColor: '#ef4444', color: 'white', borderRadius: '4px', border: 'none', cursor: 'pointer'}}>
                      ✕
                    </button>
                  )}
                </td>
              </tr>
            ))}
            <tr style={{borderTop: '2px solid #374151', fontWeight: 'bold', backgroundColor: '#f9fafb'}}>
              <td style={{padding: '12px'}}>Total</td>
              <td style={{padding: '12px'}}>{totalPercentage.toFixed(1)}%</td>
              <td style={{padding: '12px'}}>${totalAmount.toFixed(2)}</td>
              <td style={{padding: '12px'}}>
                {prizePool > 0 ? ((totalAmount / prizePool) * 100).toFixed(1) : 0}%
              </td>
              <td></td>
            </tr>
          </tbody>
        </table>

        {event.players.length === 0 && (
          <div style={{marginTop: '24px', padding: '16px', backgroundColor: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '4px', color: '#92400e'}}>
            You need to have at least one player entered into the event before you can make changes to the Prize Structure
          </div>
        )}
      </div>
    </div>
  );
}

function PayoutReconciliationView({ event, updateEvent }) {
  if (!event.payout) {
    event.payout = {
      buyInPaidPlayers: 0,
      buyInFreeEntryPlayers: 0,
      reEntryPaidPlayers: 0,
      addOnPaidPlayers: 0,
      adminFee: 0,
      cashCollected: 0,
      eftposCollected: 0
    };
  }

  const totalReEntries = event.players.reduce((sum, p) => sum + p.reEntries, 0);
  const totalAddOns = event.players.reduce((sum, p) => sum + p.addOns, 0);
  
  const buyInPrizePoolPaid = event.payout.buyInPaidPlayers * event.buyIn;
  const buyInPrizePoolFree = event.payout.buyInFreeEntryPlayers * event.buyIn;
  const reEntryPrizePool = event.payout.reEntryPaidPlayers * event.buyIn;
  const addOnPrizePool = event.payout.addOnPaidPlayers * (event.buyIn * 0.5);
  
  const totalPrizePool = buyInPrizePoolPaid + reEntryPrizePool + addOnPrizePool;
  const totalAdminFee = event.payout.adminFee;
  const cashCollected = event.payout.cashCollected;
  const eftposCollected = event.payout.eftposCollected;

  return (
    <div style={{padding: '24px'}}>
      <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '24px'}}>
        <h2 style={{fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '24px'}}>Event Payout Reconciliation</h2>
        
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead style={{backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb'}}>
            <tr>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}></th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Total Amount</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Paid Players</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Paid Players Contribution</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Free Entry Players</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Free Entry Players Contribution</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{borderBottom: '1px solid #e5e7eb'}}>
              <td style={{padding: '12px', fontWeight: 'bold'}}>Buy In Prize Pool</td>
              <td style={{padding: '12px'}}>${(buyInPrizePoolPaid + buyInPrizePoolFree).toFixed(2)}</td>
              <td style={{padding: '12px'}}>
                <input
                  type="number"
                  value={event.payout.buyInPaidPlayers}
                  onChange={(e) => updateEvent({
                    ...event,
                    payout: {...event.payout, buyInPaidPlayers: parseInt(e.target.value) || 0}
                  })}
                  style={{width: '80px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                />
              </td>
              <td style={{padding: '12px'}}>${buyInPrizePoolPaid.toFixed(2)}</td>
              <td style={{padding: '12px'}}>
                <input
                  type="number"
                  value={event.payout.buyInFreeEntryPlayers}
                  onChange={(e) => updateEvent({
                    ...event,
                    payout: {...event.payout, buyInFreeEntryPlayers: parseInt(e.target.value) || 0}
                  })}
                  style={{width: '80px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                />
              </td>
              <td style={{padding: '12px'}}>${buyInPrizePoolFree.toFixed(2)}</td>
            </tr>
            
            <tr style={{borderBottom: '1px solid #e5e7eb'}}>
              <td style={{padding: '12px', fontWeight: 'bold'}}>Re-Entry Prize Pool</td>
              <td style={{padding: '12px'}}>${reEntryPrizePool.toFixed(2)}</td>
              <td style={{padding: '12px'}}>
                <input
                  type="number"
                  value={event.payout.reEntryPaidPlayers}
                  onChange={(e) => updateEvent({
                    ...event,
                    payout: {...event.payout, reEntryPaidPlayers: parseInt(e.target.value) || 0}
                  })}
                  style={{width: '80px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                />
              </td>
              <td style={{padding: '12px'}}>${reEntryPrizePool.toFixed(2)}</td>
              <td style={{padding: '12px'}}>0</td>
              <td style={{padding: '12px'}}>$0</td>
            </tr>
            
            <tr style={{borderBottom: '1px solid #e5e7eb'}}>
              <td style={{padding: '12px', fontWeight: 'bold'}}>Add-On Prize Pool</td>
              <td style={{padding: '12px'}}>${addOnPrizePool.toFixed(2)}</td>
              <td style={{padding: '12px'}}>
                <input
                  type="number"
                  value={event.payout.addOnPaidPlayers}
                  onChange={(e) => updateEvent({
                    ...event,
                    payout: {...event.payout, addOnPaidPlayers: parseInt(e.target.value) || 0}
                  })}
                  style={{width: '80px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                />
              </td>
              <td style={{padding: '12px'}}>${addOnPrizePool.toFixed(2)}</td>
              <td style={{padding: '12px'}}>0</td>
              <td style={{padding: '12px'}}>$0</td>
            </tr>
            
            <tr style={{borderBottom: '2px solid #374151', fontWeight: 'bold', backgroundColor: '#f9fafb'}}>
              <td style={{padding: '12px'}}>Total Prize Pool</td>
              <td style={{padding: '12px'}}>${totalPrizePool.toFixed(2)}</td>
              <td style={{padding: '12px'}}></td>
              <td style={{padding: '12px'}}></td>
              <td style={{padding: '12px'}}></td>
              <td style={{padding: '12px'}}></td>
            </tr>
            
            <tr style={{borderBottom: '1px solid #e5e7eb'}}>
              <td style={{padding: '12px', fontWeight: 'bold'}}>Total Admin Fee</td>
              <td style={{padding: '12px'}}>
                <input
                  type="number"
                  value={event.payout.adminFee}
                  onChange={(e) => updateEvent({
                    ...event,
                    payout: {...event.payout, adminFee: parseFloat(e.target.value) || 0}
                  })}
                  style={{width: '100px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                />
              </td>
              <td style={{padding: '12px'}}></td>
              <td style={{padding: '12px'}}></td>
              <td style={{padding: '12px'}}></td>
              <td style={{padding: '12px'}}></td>
            </tr>
            
            <tr style={{borderBottom: '2px solid #374151', backgroundColor: '#f9fafb'}}>
              <td style={{padding: '12px', fontWeight: 'bold'}}>Cash Collected</td>
              <td style={{padding: '12px'}}>
                <input
                  type="number"
                  value={event.payout.cashCollected}
                  onChange={(e) => updateEvent({
                    ...event,
                    payout: {...event.payout, cashCollected: parseFloat(e.target.value) || 0}
                  })}
                  style={{width: '100px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                />
              </td>
              <td style={{padding: '12px'}}></td>
              <td style={{padding: '12px'}}></td>
              <td style={{padding: '12px'}}></td>
              <td style={{padding: '12px'}}></td>
            </tr>
            
            <tr style={{backgroundColor: '#f9fafb'}}>
              <td style={{padding: '12px', fontWeight: 'bold'}}>EFTPOS Collected</td>
              <td style={{padding: '12px'}}>
                <input
                  type="number"
                  value={event.payout.eftposCollected}
                  onChange={(e) => updateEvent({
                    ...event,
                    payout: {...event.payout, eftposCollected: parseFloat(e.target.value) || 0}
                  })}
                  style={{width: '100px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                />
              </td>
              <td style={{padding: '12px'}}></td>
              <td style={{padding: '12px'}}></td>
              <td style={{padding: '12px'}}></td>
              <td style={{padding: '12px'}}></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PlayerResultsView({ event, updateEvent }) {
  const [filterTerm, setFilterTerm] = useState('');

  const filteredPlayers = event.players.filter(p => 
    p.fullName.toLowerCase().includes(filterTerm.toLowerCase())
  );

  return (
    <div style={{padding: '24px'}}>
      <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '24px'}}>
        <h2 style={{fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '16px'}}>Player Results</h2>
        
        {event.registrationOpen && (
          <div style={{padding: '16px', backgroundColor: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '4px', color: '#92400e', marginBottom: '16px'}}>
            RESULTS CANNOT BE UPDATED AS REGISTRATIONS ARE OPEN
          </div>
        )}

        <div style={{marginBottom: '16px'}}>
          <input
            type="text"
            placeholder="Filter by name"
            value={filterTerm}
            onChange={(e) => setFilterTerm(e.target.value)}
            style={{padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', outline: 'none', width: '300px'}}
          />
        </div>

        <div style={{overflowX: 'auto'}}>
          <table style={{width: '100%', borderCollapse: 'collapse'}}>
            <thead style={{backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb'}}>
              <tr>
                <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Card Number</th>
                <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>First Name</th>
                <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Last Name</th>
                <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Table</th>
                <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Added</th>
                <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Place</th>
                <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Prize Money</th>
                <th style={{padding: '12px', textAlign: 'left', color: '#06b6d4', fontWeight: 'bold'}}>Flag</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlayers.map((player, idx) => {
                const nameParts = player.fullName.split(' ');
                const firstName = nameParts[0] || '';
                const lastName = nameParts.slice(1).join(' ') || '';
                
                return (
                  <tr key={player.id} style={{borderBottom: '1px solid #e5e7eb', backgroundColor: idx % 2 === 0 ? 'white' : '#fafafa'}}>
                    <td style={{padding: '12px'}}>{player.cardNumber}</td>
                    <td style={{padding: '12px'}}>{firstName}</td>
                    <td style={{padding: '12px'}}>{lastName}</td>
                    <td style={{padding: '12px'}}>{player.table || '-'}</td>
                    <td style={{padding: '12px', fontSize: '14px'}}>
                      {new Date(player.addedAt).toLocaleTimeString()}
                    </td>
                    <td style={{padding: '12px'}}>
                      {!event.registrationOpen && (
                        <input
                          type="number"
                          value={player.place || ''}
                          onChange={(e) => {
                            const updatedPlayers = event.players.map(p => 
                              p.id === player.id ? {...p, place: parseInt(e.target.value) || null} : p
                            );
                            updateEvent({...event, players: updatedPlayers});
                          }}
                          style={{width: '60px', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                        />
                      )}
                    </td>
                    <td style={{padding: '12px'}}>
                      {!event.registrationOpen && (
                        <input
                          type="number"
                          value={player.prizeMoney || ''}
                          onChange={(e) => {
                            const updatedPlayers = event.players.map(p => 
                              p.id === player.id ? {...p, prizeMoney: parseFloat(e.target.value) || null} : p
                            );
                            updateEvent({...event, players: updatedPlayers});
                          }}
                          style={{width: '80px', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                        />
                      )}
                    </td>
                    <td style={{padding: '12px'}}>
                      <input
                        type="text"
                        value={player.flag || ''}
                        onChange={(e) => {
                          const updatedPlayers = event.players.map(p => 
                            p.id === player.id ? {...p, flag: e.target.value} : p
                          );
                          updateEvent({...event, players: updatedPlayers});
                        }}
                        style={{width: '80px', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px'}}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {filteredPlayers.length === 0 && (
            <div style={{padding: '32px', textAlign: 'center', color: '#6b7280'}}>
              No players found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function UploadPhotoView({ event, updateEvent }) {
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef(null);

  if (!event.photo) {
    event.photo = {
      url: null,
      comment: ''
    };
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        updateEvent({
          ...event,
          photo: {
            ...event.photo,
            url: event.target.result
          }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredPlayers = event.players.filter(p => 
    p.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{padding: '24px'}}>
      <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '24px', marginBottom: '24px'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
          <h2 style={{fontSize: '24px', fontWeight: 'bold', color: '#1f2937'}}>Upload Photo & Tag Players</h2>
          <div style={{display: 'flex', gap: '8px'}}>
            <button style={{padding: '8px 16px', backgroundColor: '#e5e7eb', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
              💾 Save
            </button>
            <button style={{padding: '8px 16px', backgroundColor: '#84cc16', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
              📄 Event Report
            </button>
          </div>
        </div>

        <h3 style={{fontWeight: 'bold', marginBottom: '16px'}}>Upload Photo</h3>
        
        <p style={{color: '#6b7280', marginBottom: '16px'}}>Accepted image types: jpg, jpeg, png. 10MB file size limit</p>
        
        <div style={{border: '2px dashed #06b6d4', borderRadius: '8px', padding: '48px', textAlign: 'center', marginBottom: '24px', backgroundColor: '#f9fafb'}}>
          {event.photo.url ? (
            <div>
              <img src={event.photo.url} alt="Tournament" style={{maxWidth: '100%', maxHeight: '400px', marginBottom: '16px'}} />
              <button
                onClick={() => fileInputRef.current?.click()}
                style={{padding: '8px 16px', backgroundColor: '#06b6d4', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
                Change Photo
              </button>
            </div>
          ) : (
            <div>
              <div style={{fontSize: '64px', marginBottom: '16px'}}>📷</div>
              <p style={{color: '#6b7280', marginBottom: '16px'}}>To add a photo, simply browse for a photo.</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                style={{padding: '8px 24px', backgroundColor: '#06b6d4', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
                Browse
              </button>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png"
            onChange={handleFileUpload}
            style={{display: 'none'}}
          />
        </div>

        <h3 style={{fontWeight: 'bold', marginBottom: '8px'}}>Photo Comment</h3>
        <textarea
          value={event.photo.comment}
          onChange={(e) => updateEvent({
            ...event,
            photo: {...event.photo, comment: e.target.value}
          })}
          placeholder="Enter comment..."
          style={{width: '100%', minHeight: '100px', padding: '12px', border: '1px solid #d1d5db', borderRadius: '8px', outline: 'none', resize: 'vertical', fontFamily: 'inherit'}}
        />
      </div>

      <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '24px'}}>
        <div style={{display: 'flex', justifyContent: 'flex-end', marginBottom: '16px'}}>
          <input
            type="text"
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', outline: 'none', width: '300px'}}
          />
        </div>

        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead style={{backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb'}}>
            <tr>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>▲</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Card Number</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>First Name</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Last Name</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Table</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Added</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Place</th>
            </tr>
          </thead>
          <tbody>
            {filteredPlayers.map((player, idx) => {
              const nameParts = player.fullName.split(' ');
              const firstName = nameParts[0] || '';
              const lastName = nameParts.slice(1).join(' ') || '';
              
              return (
                <tr key={player.id} style={{borderBottom: '1px solid #e5e7eb', backgroundColor: idx % 2 === 0 ? 'white' : '#fafafa'}}>
                  <td style={{padding: '12px'}}>
                    <input
                      type="checkbox"
                      checked={player.taggedInPhoto || false}
                      onChange={(e) => {
                        const updatedPlayers = event.players.map(p => 
                          p.id === player.id ? {...p, taggedInPhoto: e.target.checked} : p
                        );
                        updateEvent({...event, players: updatedPlayers});
                      }}
                    />
                  </td>
                  <td style={{padding: '12px'}}>{player.cardNumber}</td>
                  <td style={{padding: '12px'}}>{firstName}</td>
                  <td style={{padding: '12px'}}>{lastName}</td>
                  <td style={{padding: '12px'}}>{player.table || '-'}</td>
                  <td style={{padding: '12px', fontSize: '14px'}}>
                    {new Date(player.addedAt).toLocaleTimeString()}
                  </td>
                  <td style={{padding: '12px'}}>{player.place || '-'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredPlayers.length === 0 && (
          <div style={{padding: '32px', textAlign: 'center', color: '#6b7280'}}>
            No data available in table
          </div>
        )}

        <div style={{display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px'}}>
          <button style={{padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '4px', background: 'white', cursor: 'pointer'}}>
            Previous
          </button>
          <button style={{padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '4px', background: 'white', cursor: 'pointer'}}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

function EventReportView({ event, updateEvent }) {
  if (!event.eventReport) {
    event.eventReport = {
      overallReport: '',
      venueRewardCards: '',
      misc: '',
      notes: '',
      staff: [],
      checklist: {
        eventReportFilledOut: false,
        staffWorkingDetailsRecorded: false,
        allPointsAndPlacingsAllocated: false,
        eventPhotoUploaded: false,
        venueStaffBriefed: false,
        collectAVEquipment: false,
        primaryTDNominated: false
      }
    };
  }

  const addStaff = () => {
    const newStaff = {
      id: Date.now(),
      name: '',
      type: '',
      primaryTD: false,
      hours: 0,
      adjustment: 0,
      adjustmentType: ''
    };
    updateEvent({
      ...event,
      eventReport: {
        ...event.eventReport,
        staff: [...event.eventReport.staff, newStaff]
      }
    });
  };

  const removeStaff = (staffId) => {
    updateEvent({
      ...event,
      eventReport: {
        ...event.eventReport,
        staff: event.eventReport.staff.filter(s => s.id !== staffId)
      }
    });
  };

  const updateStaff = (staffId, field, value) => {
    updateEvent({
      ...event,
      eventReport: {
        ...event.eventReport,
        staff: event.eventReport.staff.map(s => 
          s.id === staffId ? {...s, [field]: value} : s
        )
      }
    });
  };

  const updateChecklist = (field, value) => {
    updateEvent({
      ...event,
      eventReport: {
        ...event.eventReport,
        checklist: {
          ...event.eventReport.checklist,
          [field]: value
        }
      }
    });
  };

  return (
    <div style={{padding: '24px'}}>
      <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '24px', marginBottom: '24px'}}>
        <h2 style={{fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '24px'}}>EVENT REPORT</h2>
        
        <div style={{display: 'grid', gridTemplateColumns: '200px 1fr', gap: '16px', marginBottom: '16px', alignItems: 'start'}}>
          <label style={{paddingTop: '8px'}}>Overall Report *</label>
          <select
            value={event.eventReport.overallReport}
            onChange={(e) => updateEvent({
              ...event,
              eventReport: {...event.eventReport, overallReport: e.target.value}
            })}
            style={{padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}>
            <option value=""></option>
            <option value="Excellent">Excellent</option>
            <option value="Good">Good</option>
            <option value="Average">Average</option>
            <option value="Poor">Poor</option>
          </select>
        </div>

        <div style={{display: 'grid', gridTemplateColumns: '200px 1fr', gap: '16px', marginBottom: '16px', alignItems: 'start'}}>
          <label style={{paddingTop: '8px'}}>Venue Reward Cards Collected *</label>
          <input
            type="text"
            placeholder="eg 10"
            value={event.eventReport.venueRewardCards}
            onChange={(e) => updateEvent({
              ...event,
              eventReport: {...event.eventReport, venueRewardCards: e.target.value}
            })}
            style={{padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}
          />
        </div>

        <div style={{display: 'grid', gridTemplateColumns: '200px 1fr', gap: '16px', marginBottom: '16px', alignItems: 'start'}}>
          <label style={{paddingTop: '8px'}}>Misc</label>
          <input
            type="text"
            value={event.eventReport.misc}
            onChange={(e) => updateEvent({
              ...event,
              eventReport: {...event.eventReport, misc: e.target.value}
            })}
            style={{padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}
          />
        </div>

        <div style={{display: 'grid', gridTemplateColumns: '200px 1fr', gap: '16px', marginBottom: '24px', alignItems: 'start'}}>
          <label style={{paddingTop: '8px'}}>Notes *</label>
          <textarea
            value={event.eventReport.notes}
            onChange={(e) => updateEvent({
              ...event,
              eventReport: {...event.eventReport, notes: e.target.value}
            })}
            style={{padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none', minHeight: '100px', resize: 'vertical', fontFamily: 'inherit'}}
          />
        </div>

        <button style={{padding: '8px 24px', backgroundColor: '#84cc16', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
          💾 Save
        </button>
      </div>

      <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '24px', marginBottom: '24px'}}>
        <h2 style={{fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '16px'}}>EVENT STAFF</h2>
        
        <button
          onClick={addStaff}
          style={{padding: '8px 16px', backgroundColor: '#06b6d4', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer', marginBottom: '16px'}}>
          Add staff
        </button>

        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead style={{backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb'}}>
            <tr>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Staff</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Type</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Primary TD</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Hours</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Adjustment</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Adjustment Type</th>
              <th style={{padding: '12px', textAlign: 'left', fontWeight: 'bold'}}>Action</th>
            </tr>
          </thead>
          <tbody>
            {event.eventReport.staff.map((staff, idx) => (
              <tr key={staff.id} style={{borderBottom: '1px solid #e5e7eb'}}>
                <td style={{padding: '12px'}}>
                  <input
                    type="text"
                    value={staff.name}
                    onChange={(e) => updateStaff(staff.id, 'name', e.target.value)}
                    style={{width: '100%', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}
                  />
                </td>
                <td style={{padding: '12px'}}>
                  <select
                    value={staff.type}
                    onChange={(e) => updateStaff(staff.id, 'type', e.target.value)}
                    style={{width: '100%', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}>
                    <option value=""></option>
                    <option value="TD">TD</option>
                    <option value="Assistant">Assistant</option>
                    <option value="Dealer">Dealer</option>
                  </select>
                </td>
                <td style={{padding: '12px', textAlign: 'center'}}>
                  <input
                    type="checkbox"
                    checked={staff.primaryTD}
                    onChange={(e) => updateStaff(staff.id, 'primaryTD', e.target.checked)}
                  />
                </td>
                <td style={{padding: '12px'}}>
                  <input
                    type="number"
                    value={staff.hours}
                    onChange={(e) => updateStaff(staff.id, 'hours', parseFloat(e.target.value) || 0)}
                    style={{width: '80px', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}
                  />
                </td>
                <td style={{padding: '12px'}}>
                  <input
                    type="number"
                    value={staff.adjustment}
                    onChange={(e) => updateStaff(staff.id, 'adjustment', parseFloat(e.target.value) || 0)}
                    style={{width: '80px', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}
                  />
                </td>
                <td style={{padding: '12px'}}>
                  <input
                    type="text"
                    value={staff.adjustmentType}
                    onChange={(e) => updateStaff(staff.id, 'adjustmentType', e.target.value)}
                    style={{width: '100%', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}
                  />
                </td>
                <td style={{padding: '12px'}}>
                  <button
                    onClick={() => removeStaff(staff.id)}
                    style={{padding: '4px 12px', backgroundColor: '#ef4444', color: 'white', borderRadius: '4px', border: 'none', cursor: 'pointer'}}>
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {event.eventReport.staff.length === 0 && (
          <div style={{padding: '32px', textAlign: 'center', color: '#6b7280', border: '1px solid #e5e7eb', borderTop: 'none'}}>
            No staff added yet
          </div>
        )}
      </div>

      <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '24px'}}>
        <h2 style={{fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '16px'}}>EVENT CHECKLIST</h2>
        
        <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
          <label style={{display: 'flex', alignItems: 'center', cursor: 'pointer'}}>
            <input
              type="checkbox"
              checked={event.eventReport.checklist.eventReportFilledOut}
              onChange={(e) => updateChecklist('eventReportFilledOut', e.target.checked)}
              style={{marginRight: '12px', width: '18px', height: '18px', cursor: 'pointer'}}
            />
            <span>Event report filled out *</span>
          </label>

          <label style={{display: 'flex', alignItems: 'center', cursor: 'pointer'}}>
            <input
              type="checkbox"
              checked={event.eventReport.checklist.staffWorkingDetailsRecorded}
              onChange={(e) => updateChecklist('staffWorkingDetailsRecorded', e.target.checked)}
              style={{marginRight: '12px', width: '18px', height: '18px', cursor: 'pointer'}}
            />
            <span>Staff working details recorded *</span>
          </label>

          <label style={{display: 'flex', alignItems: 'center', cursor: 'pointer'}}>
            <input
              type="checkbox"
              checked={event.eventReport.checklist.allPointsAndPlacingsAllocated}
              onChange={(e) => updateChecklist('allPointsAndPlacingsAllocated', e.target.checked)}
              style={{marginRight: '12px', width: '18px', height: '18px', cursor: 'pointer'}}
            />
            <span>All points and placings have been allocated *</span>
          </label>

          <label style={{display: 'flex', alignItems: 'center', cursor: 'pointer'}}>
            <input
              type="checkbox"
              checked={event.eventReport.checklist.eventPhotoUploaded}
              onChange={(e) => updateChecklist('eventPhotoUploaded', e.target.checked)}
              style={{marginRight: '12px', width: '18px', height: '18px', cursor: 'pointer'}}
            />
            <span>Event photo uploaded</span>
          </label>

          <label style={{display: 'flex', alignItems: 'center', cursor: 'pointer'}}>
            <input
              type="checkbox"
              checked={event.eventReport.checklist.venueStaffBriefed}
              onChange={(e) => updateChecklist('venueStaffBriefed', e.target.checked)}
              style={{marginRight: '12px', width: '18px', height: '18px', cursor: 'pointer'}}
            />
            <span>Venue staff briefed at the end of the event *</span>
          </label>

          <label style={{display: 'flex', alignItems: 'center', cursor: 'pointer'}}>
            <input
              type="checkbox"
              checked={event.eventReport.checklist.collectAVEquipment}
              onChange={(e) => updateChecklist('collectAVEquipment', e.target.checked)}
              style={{marginRight: '12px', width: '18px', height: '18px', cursor: 'pointer'}}
            />
            <span>Collect AV equipment *</span>
          </label>

          <label style={{display: 'flex', alignItems: 'center', cursor: 'pointer'}}>
            <input
              type="checkbox"
              checked={event.eventReport.checklist.primaryTDNominated}
              onChange={(e) => updateChecklist('primaryTDNominated', e.target.checked)}
              style={{marginRight: '12px', width: '18px', height: '18px', cursor: 'pointer'}}
            />
            <span>Primary TD nominated *</span>
          </label>
        </div>

        <p style={{marginTop: '16px', color: '#6b7280', fontSize: '14px'}}>
          ** Please fill in the event report fields above and the click Save **
        </p>

        <button
          style={{marginTop: '16px', padding: '12px 24px', backgroundColor: '#ef4444', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
          📋 Close Event
        </button>
      </div>
    </div>
  );
}

function TournamentClockView({ event, updateEvent }) {
  const timerRef = useRef(null);
  const [showPopup, setShowPopup] = useState(false);

  const openPopupTimer = () => {
    try {
      console.log('Opening popup timer...');
      
      const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${event.name} - Tournament Clock</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: Arial, sans-serif;
      background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
      color: white;
      height: 100vh;
      overflow: hidden;
    }
    .header {
      background: #a3e635;
      color: black;
      padding: 40px;
      text-align: center;
      font-size: 60px;
      font-weight: bold;
      letter-spacing: 2px;
    }
    .main {
      padding: 60px;
      text-align: center;
    }
    .timer {
      font-size: 200px;
      font-weight: bold;
      margin: 40px 0;
      font-family: monospace;
    }
    .level {
      font-size: 80px;
      margin: 40px 0;
    }
    .buyin {
      font-size: 60px;
      margin: 20px 0;
    }
    .blinds {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 40px;
      margin: 60px auto;
      max-width: 1200px;
    }
    .blind-box {
      background: rgba(163, 230, 53, 0.2);
      padding: 40px;
      border-radius: 20px;
    }
    .blind-label {
      font-size: 24px;
      color: #a3e635;
      margin-bottom: 20px;
    }
    .blind-value {
      font-size: 60px;
      font-weight: bold;
    }
    .footer {
      background: #a3e635;
      color: black;
      padding: 40px;
      text-align: center;
      font-size: 50px;
      font-weight: bold;
      position: fixed;
      bottom: 0;
      width: 100%;
    }
  </style>
</head>
<body>
  <div class="header">${event.name.toUpperCase()}</div>
  <div class="main">
    <div class="timer" id="timer">20:00</div>
    <div class="level">LEVEL ${event.blindStructure[event.currentLevel].level}</div>
    <div class="buyin">$${event.buyIn} BUY-IN</div>
    <div class="blinds">
      <div class="blind-box">
        <div class="blind-label">SMALL BLIND</div>
        <div class="blind-value">${event.blindStructure[event.currentLevel].smallBlind.toLocaleString()}</div>
      </div>
      <div class="blind-box">
        <div class="blind-label">BIG BLIND</div>
        <div class="blind-value">${event.blindStructure[event.currentLevel].bigBlind.toLocaleString()}</div>
      </div>
      <div class="blind-box">
        <div class="blind-label">ANTE</div>
        <div class="blind-value">${event.blindStructure[event.currentLevel].ante}</div>
      </div>
    </div>
  </div>
  <div class="footer">REGISTRATION OPEN UNTIL: ${event.registrationCloseTime || 'TBD'}</div>
  <script>
    let seconds = ${event.timerSeconds};
    function updateTimer() {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      document.getElementById('timer').textContent = mins + ':' + secs.toString().padStart(2, '0');
      if (seconds > 0) seconds--;
    }
    updateTimer();
    setInterval(updateTimer, 1000);
  </script>
</body>
</html>`;
      
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      
      const timerWindow = window.open(url, '_blank', 'width=1920,height=1080');
      
      if (!timerWindow) {
        alert('Popup blocked! Please allow popups for this site.');
        return;
      }
      
      // Clean up the URL after a short delay
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      
      console.log('Popup opened successfully');
    } catch (error) {
      console.error('Error opening popup:', error);
      alert('Error opening popup: ' + error.message);
    }
  };

  useEffect(() => {
    if (!event.isPaused && event.status === 'active') {
      timerRef.current = setInterval(() => {
        updateEvent(prev => {
          const newSeconds = prev.timerSeconds - 1;
          
          if (newSeconds <= 0) {
            const nextLevel = prev.currentLevel + 1;
            if (nextLevel < prev.blindStructure.length) {
              return {
                ...prev,
                currentLevel: nextLevel,
                timerSeconds: prev.blindStructure[nextLevel].duration * 60
              };
            } else {
              return {
                ...prev,
                isPaused: true,
                timerSeconds: 0
              };
            }
          }
          
          return {
            ...prev,
            timerSeconds: newSeconds
          };
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [event.isPaused, event.status, updateEvent]);

  const toggleTimer = () => {
    updateEvent({
      ...event,
      isPaused: !event.isPaused,
      status: event.status === 'setup' ? 'active' : event.status
    });
  };

  const resetTimer = () => {
    if (window.confirm('Reset timer to current level?')) {
      updateEvent({
        ...event,
        timerSeconds: event.blindStructure[event.currentLevel].duration * 60,
        isPaused: true
      });
    }
  };

  const nextLevel = () => {
    const next = event.currentLevel + 1;
    if (next < event.blindStructure.length) {
      updateEvent({
        ...event,
        currentLevel: next,
        timerSeconds: event.blindStructure[next].duration * 60,
        isPaused: true
      });
    }
  };

  const previousLevel = () => {
    const prev = event.currentLevel - 1;
    if (prev >= 0) {
      updateEvent({
        ...event,
        currentLevel: prev,
        timerSeconds: event.blindStructure[prev].duration * 60,
        isPaused: true
      });
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTimeDisplay = (minutes) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  };

  const currentBlinds = event.blindStructure[event.currentLevel];
  const nextBlinds = event.blindStructure[event.currentLevel + 1];

  return (
    <div style={{padding: '24px', display: 'flex', gap: '24px'}}>
      {/* Left Panel - Round Structure */}
      <div style={{flex: '1', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '24px'}}>
        <div style={{backgroundColor: '#374151', color: 'white', padding: '16px', marginBottom: '16px', borderRadius: '4px'}}>
          <p style={{margin: 0, fontSize: '14px'}}>To update Event information,</p>
          <p style={{margin: 0, fontSize: '14px'}}>please return to other TED</p>
          <p style={{margin: 0, fontSize: '14px'}}>Online tab</p>
        </div>

        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
          <h2 style={{fontSize: '20px', fontWeight: 'bold', color: '#1f2937', margin: 0}}>ROUND STRUCTURE</h2>
          <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
            <label style={{fontSize: '14px'}}>Game Type:</label>
            <select style={{padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', outline: 'none'}}>
              <option>ALS 20 Min Freezout</option>
            </select>
          </div>
        </div>

        <div style={{overflowY: 'auto', maxHeight: '500px'}}>
          <table style={{width: '100%', borderCollapse: 'collapse', fontSize: '14px'}}>
            <thead style={{backgroundColor: '#f9fafb', position: 'sticky', top: 0}}>
              <tr>
                <th style={{padding: '8px', textAlign: 'center', border: '1px solid #e5e7eb', fontWeight: 'bold'}}>Round</th>
                <th style={{padding: '8px', textAlign: 'center', border: '1px solid #e5e7eb', fontWeight: 'bold'}}>Length</th>
                <th style={{padding: '8px', textAlign: 'center', border: '1px solid #e5e7eb', fontWeight: 'bold'}}>Small Blind</th>
                <th style={{padding: '8px', textAlign: 'center', border: '1px solid #e5e7eb', fontWeight: 'bold'}}>Big Blind</th>
                <th style={{padding: '8px', textAlign: 'center', border: '1px solid #e5e7eb', fontWeight: 'bold'}}>Ante</th>
                <th style={{padding: '8px', textAlign: 'center', border: '1px solid #e5e7eb', fontWeight: 'bold'}}>Break Length</th>
              </tr>
            </thead>
            <tbody>
              {event.blindStructure.map((round, idx) => (
                <tr key={idx} style={{backgroundColor: idx === event.currentLevel ? '#dbeafe' : 'white'}}>
                  <td style={{padding: '8px', textAlign: 'center', border: '1px solid #e5e7eb'}}>{round.level}</td>
                  <td style={{padding: '8px', textAlign: 'center', border: '1px solid #e5e7eb'}}>{formatTimeDisplay(round.duration)}</td>
                  <td style={{padding: '8px', textAlign: 'right', border: '1px solid #e5e7eb'}}>{round.smallBlind.toLocaleString()}</td>
                  <td style={{padding: '8px', textAlign: 'right', border: '1px solid #e5e7eb'}}>{round.bigBlind.toLocaleString()}</td>
                  <td style={{padding: '8px', textAlign: 'right', border: '1px solid #e5e7eb'}}>{round.ante}</td>
                  <td style={{padding: '8px', textAlign: 'center', border: '1px solid #e5e7eb'}}>00:00</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right Panel - Control Panel */}
      <div style={{width: '400px', display: 'flex', flexDirection: 'column', gap: '16px'}}>
        <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '16px'}}>
          <h3 style={{fontSize: '16px', fontWeight: 'bold', marginBottom: '12px'}}>TOURNAMENT CLOCK CONTROL PANEL</h3>
          
          <div style={{marginBottom: '12px'}}>
            <label style={{display: 'block', fontSize: '14px', marginBottom: '4px'}}>Event Display Name</label>
            <input type="text" value={event.name} readOnly style={{width: '100%', padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px', backgroundColor: '#f9fafb'}} />
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px'}}>
            <div>
              <label style={{display: 'block', fontSize: '14px', marginBottom: '4px'}}>Start Time:</label>
              <input type="text" value={new Date(event.dateTime).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})} readOnly style={{width: '100%', padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px', backgroundColor: '#f9fafb'}} />
            </div>
            <div>
              <label style={{display: 'block', fontSize: '14px', marginBottom: '4px'}}>Sat 20 Dec</label>
            </div>
          </div>

          <div style={{marginBottom: '12px'}}>
            <label style={{display: 'block', fontSize: '14px', marginBottom: '4px'}}>Late Registration Time:</label>
            <input type="datetime-local" defaultValue={event.registrationCloseTime} style={{width: '100%', padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px'}} />
          </div>

          <div style={{marginBottom: '12px'}}>
            <label style={{display: 'block', fontSize: '14px', marginBottom: '4px'}}>Alternate Clock Message:</label>
            <input type="text" placeholder="Message" style={{width: '100%', padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px'}} />
          </div>

          <button
            onClick={openPopupTimer}
            style={{width: '100%', padding: '8px', backgroundColor: '#06b6d4', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer', marginBottom: '12px'}}>
            ⏱️ Popup Timer
          </button>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px'}}>
            <button
              onClick={toggleTimer}
              style={{padding: '8px', backgroundColor: '#84cc16', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
              ⏯️ Start Countdown
            </button>
            <button
              onClick={toggleTimer}
              style={{padding: '8px', backgroundColor: '#84cc16', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
              ▶️ Start Clock
            </button>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px'}}>
            <button
              onClick={previousLevel}
              disabled={event.currentLevel === 0}
              style={{padding: '8px', backgroundColor: '#06b6d4', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer', opacity: event.currentLevel === 0 ? 0.5 : 1}}>
              ⏮️ Previous Round
            </button>
            <button
              onClick={nextLevel}
              disabled={event.currentLevel >= event.blindStructure.length - 1}
              style={{padding: '8px', backgroundColor: '#06b6d4', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer', opacity: event.currentLevel >= event.blindStructure.length - 1 ? 0.5 : 1}}>
              ⏭️ Skip Round
            </button>
          </div>

          <div style={{marginBottom: '12px'}}>
            <label style={{display: 'block', fontSize: '14px', marginBottom: '4px'}}>Round Length (minutes):</label>
            <div style={{display: 'flex', gap: '8px'}}>
              <input type="text" placeholder="e.g. 15" style={{flex: 1, padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px'}} />
              <span style={{fontSize: '12px', color: '#6b7280', alignSelf: 'center'}}>enter new round length to update</span>
            </div>
          </div>

          <div style={{marginBottom: '12px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px'}}>
              <span style={{fontSize: '14px', fontWeight: 'bold'}}>PLAYERS REMAINING: not used</span>
            </div>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px'}}>
              <button style={{padding: '8px', backgroundColor: '#84cc16', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
                ➖ Remove Player
              </button>
              <button style={{padding: '8px', backgroundColor: '#84cc16', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
                ➕ Add Player
              </button>
            </div>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px'}}>
            <button style={{padding: '8px', backgroundColor: '#06b6d4', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
              ↩️ Cancel
            </button>
            <button style={{padding: '8px', backgroundColor: '#06b6d4', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
              🔄 Refresh
            </button>
          </div>

          <div style={{marginBottom: '12px'}}>
            <label style={{display: 'block', fontSize: '14px', marginBottom: '4px'}}>PLAYER COUNT DISPLAY: ℹ️</label>
            <p style={{fontSize: '12px', color: '#6b7280', margin: 0}}>(leave blank or 0 to use number of registered players)</p>
          </div>

          <div style={{marginBottom: '12px'}}>
            <label style={{display: 'block', fontSize: '14px', marginBottom: '4px'}}>ADJUST CHIP COUNT: ℹ️</label>
            <div style={{display: 'flex', gap: '8px'}}>
              <input type="text" placeholder="Adjustment Amount" style={{flex: 1, padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px'}} />
              <button style={{padding: '6px 16px', backgroundColor: '#ef4444', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>−</button>
              <button style={{padding: '6px 16px', backgroundColor: '#84cc16', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>+</button>
            </div>
          </div>
        </div>

        {/* Random Draw Section */}
        <div style={{backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '16px'}}>
          <h3 style={{fontSize: '16px', fontWeight: 'bold', marginBottom: '12px'}}>RANDOM DRAW</h3>
          
          <div style={{display: 'flex', gap: '8px', marginBottom: '12px'}}>
            <input type="text" placeholder="Draw Name" style={{flex: 1, padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px'}} />
            <select style={{padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px'}}>
              <option>Random Draw</option>
            </select>
          </div>

          <div style={{marginBottom: '12px'}}>
            <label style={{display: 'flex', alignItems: 'center', fontSize: '14px', marginBottom: '4px'}}>
              <input type="checkbox" style={{marginRight: '8px'}} />
              Private Draw
            </label>
            <label style={{display: 'flex', alignItems: 'center', fontSize: '14px'}}>
              <input type="checkbox" style={{marginRight: '8px'}} />
              Exclude Winners
            </label>
          </div>

          <button style={{width: '100%', padding: '8px', backgroundColor: '#06b6d4', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer', marginBottom: '8px'}}>
            Hide Draw
          </button>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px'}}>
            <button style={{padding: '8px', backgroundColor: '#84cc16', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
              Run Draw
            </button>
            <button style={{padding: '8px', backgroundColor: '#06b6d4', color: 'white', borderRadius: '4px', fontWeight: 'bold', border: 'none', cursor: 'pointer'}}>
              Winner List
            </button>
          </div>

          <div style={{marginBottom: '8px'}}>
            <label style={{display: 'block', fontSize: '14px', marginBottom: '4px'}}>Clock Heading Color:</label>
            <select style={{width: '100%', padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px'}}>
              <option>Select color</option>
            </select>
          </div>

          <div style={{marginBottom: '8px'}}>
            <label style={{display: 'block', fontSize: '14px', marginBottom: '4px'}}>Clock Logo:</label>
            <select style={{width: '100%', padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px'}}>
              <option>APL</option>
            </select>
          </div>

          <div style={{marginBottom: '12px'}}>
            <label style={{display: 'block', fontSize: '14px', marginBottom: '4px'}}>QR Link:</label>
            <select style={{width: '100%', padding: '6px', border: '1px solid #d1d5db', borderRadius: '4px'}}>
              <option>Select QR Link</option>
            </select>
          </div>

          <div style={{backgroundColor: '#f9fafb', padding: '12px', borderRadius: '4px', border: '1px solid #e5e7eb'}}>
            <h4 style={{fontSize: '14px', fontWeight: 'bold', marginBottom: '8px'}}>Clock Details:</h4>
            <div style={{fontSize: '13px', color: '#374151'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '4px'}}>
                <span>Round:</span>
                <span>{currentBlinds.level}</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '4px'}}>
                <span>Time Left:</span>
                <span>{formatTimeDisplay(Math.floor(event.timerSeconds / 60))}</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '4px'}}>
                <span>Current Blinds:</span>
                <span>{currentBlinds.smallBlind.toLocaleString()}/{currentBlinds.bigBlind.toLocaleString()}</span>
              </div>
              {nextBlinds && (
                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '4px'}}>
                  <span>Next Blinds:</span>
                  <span>{nextBlinds.smallBlind.toLocaleString()} / {nextBlinds.bigBlind.toLocaleString()}</span>
                </div>
              )}
              <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '4px'}}>
                <span>Ante:</span>
                <span>{currentBlinds.ante}</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                <span>Next Break:</span>
                <span>02:00:00</span>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}