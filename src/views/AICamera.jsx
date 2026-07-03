import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  Check, 
  RefreshCw, 
  X, 
  MapPin, 
  Compass, 
  UserCheck, 
  Cpu 
} from 'lucide-react';
import { getEmployees, getAttendance, saveAttendance, addActivity } from '../data/mockData';

export default function AICamera({ setCurrentView, t, language }) {
  const [status, setStatus] = useState('scanning'); // scanning, recognized, saved
  const [hasWebcam, setHasWebcam] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [recognizedEmployee, setRecognizedEmployee] = useState(null);
  const [aiInfo, setAiInfo] = useState({ confidence: 0, liveness: 0, matchScore: 0 });
  const [webcamError, setWebcamError] = useState(null);
  
  // Real-time clock & GPS coordinates
  const [currentTime, setCurrentTime] = useState(new Date());
  const [gpsLocation, setGpsLocation] = useState({ lat: -6.2088, lon: 106.8456, accuracy: 2 });

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const scanTimerRef = useRef(null);
  const clockTimerRef = useRef(null);

  // Setup clock & mock GPS jitter
  useEffect(() => {
    clockTimerRef.current = setInterval(() => {
      setCurrentTime(new Date());
      setGpsLocation(prev => ({
        ...prev,
        lat: prev.lat + (Math.random() - 0.5) * 0.00001,
        lon: prev.lon + (Math.random() - 0.5) * 0.00001
      }));
    }, 1000);

    return () => {
      clearInterval(clockTimerRef.current);
    };
  }, []);

  // Handle webcam setup
  useEffect(() => {
    async function setupWebcam() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 1280 }, 
            height: { ideal: 720 },
            facingMode: "user"
          } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          streamRef.current = stream;
          setHasWebcam(true);
        }
      } catch (err) {
        console.warn("Webcam access denied or unavailable. Loading simulation mode.", err);
        setWebcamError(err.message);
        setHasWebcam(false);
      }
    }
    
    setupWebcam();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Scan simulation logic
  const startScanning = () => {
    setStatus('scanning');
    setScanProgress(0);
    setRecognizedEmployee(null);

    if (scanTimerRef.current) clearInterval(scanTimerRef.current);

    const scanDuration = 3200;
    const intervalTime = 100;
    let elapsed = 0;

    scanTimerRef.current = setInterval(() => {
      elapsed += intervalTime;
      const progress = Math.min((elapsed / scanDuration) * 100, 100);
      setScanProgress(progress);

      if (progress >= 100) {
        clearInterval(scanTimerRef.current);
        
        const employees = getEmployees().filter(emp => emp.status === 'Active' && emp.faceRegistered);
        if (employees.length > 0) {
          const selected = employees[Math.floor(Math.random() * employees.length)];
          setRecognizedEmployee(selected);
          
          const conf = parseFloat((98.8 + Math.random() * 1.1).toFixed(1)); 
          const live = parseFloat((99.1 + Math.random() * 0.8).toFixed(1)); 
          const match = parseFloat((0.96 + Math.random() * 0.03).toFixed(2)); 
          
          setAiInfo({ confidence: conf, liveness: live, matchScore: match });
          setStatus('recognized');
          
          addActivity(`Biometric verification match: ${selected.name} (${conf}%)`, "success");
          window.dispatchEvent(new Event('aura_log_update'));
        }
      }
    }, intervalTime);
  };

  useEffect(() => {
    startScanning();
    return () => {
      if (scanTimerRef.current) clearInterval(scanTimerRef.current);
    };
  }, []);

  // Save Attendance to database
  const handleSaveAttendance = () => {
    if (!recognizedEmployee) return;

    const records = getAttendance();
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    const todayStr = now.toISOString().split('T')[0];
    const existingLogIndex = records.findIndex(r => r.employeeId === recognizedEmployee.id && r.date === todayStr);

    let updatedRecords = [...records];
    let isCheckOut = false;

    if (existingLogIndex >= 0) {
      updatedRecords[existingLogIndex] = {
        ...updatedRecords[existingLogIndex],
        checkOut: timeStr
      };
      isCheckOut = true;
      addActivity(`Biometric check-out logged: ${recognizedEmployee.name} at ${timeStr}`, "success");
    } else {
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const checkInMinutes = hours * 60 + minutes;
      const thresholdMinutes = 8 * 60 + 30; // 08:30
      const attStatus = checkInMinutes > thresholdMinutes ? 'Late' : 'Present';

      const newLog = {
        id: `LOG-${Date.now()}`,
        employeeId: recognizedEmployee.id,
        name: recognizedEmployee.name,
        department: recognizedEmployee.department,
        date: todayStr,
        checkIn: timeStr,
        checkOut: null,
        status: attStatus,
        confidence: aiInfo.confidence,
        liveness: aiInfo.liveness,
        matchScore: aiInfo.matchScore
      };
      updatedRecords = [newLog, ...updatedRecords];
      addActivity(`Biometric check-in logged: ${recognizedEmployee.name} (${attStatus})`, "success");
    }

    saveAttendance(updatedRecords);
    setStatus('saved');
    window.dispatchEvent(new Event('aura_log_update'));
  };

  const handleSimulateSelect = (empId) => {
    const list = getEmployees();
    const selected = list.find(e => e.id === empId);
    if (selected) {
      setRecognizedEmployee(selected);
      const conf = parseFloat((99.1 + Math.random() * 0.8).toFixed(1));
      const live = parseFloat((99.4 + Math.random() * 0.5).toFixed(1));
      const match = parseFloat((0.97 + Math.random() * 0.02).toFixed(2));
      
      setAiInfo({ confidence: conf, liveness: live, matchScore: match });
      setStatus('recognized');
      if (scanTimerRef.current) clearInterval(scanTimerRef.current);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] max-w-7xl mx-auto p-4 select-none animate-fade-in relative justify-between">
      
      {/* Dark Futurist Top HUD Panel */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-600 animate-spin-slow" />
            <span className="tracking-tight">{t('cameraTitle')}</span>
          </h2>
          <p className="text-[10px] text-slate-400 font-medium font-mono uppercase tracking-wider">{t('cameraSub')}</p>
        </div>
        
        {/* Device Scanner Selector (Simulated dropdown) */}
        <div className="flex items-center gap-2.5">
          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{t('simulateFace')}</label>
          <select 
            onChange={(e) => handleSimulateSelect(e.target.value)}
            defaultValue=""
            className="bg-white border border-slate-200 text-xs font-semibold px-2 py-1 rounded-xl outline-none focus:border-indigo-300"
          >
            <option value="" disabled>{t('manualScan')}</option>
            {getEmployees().filter(e => e.status === 'Active').map(e => (
              <option key={e.id} value={e.id}>{e.name} ({e.department})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Futuristic Spatial Console Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 my-6 flex-1 items-stretch">
        
        {/* Apple Vision Pro-inspired Dark Glass Camera Feed Container */}
        <div className="lg:col-span-8 flex flex-col justify-center relative overflow-hidden bg-black rounded-premium border border-slate-800 shadow-2xl">
          
          {/* Webcam display frame */}
          <div className="w-full h-full min-h-[440px] relative overflow-hidden flex items-center justify-center">
            {hasWebcam ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
              />
            ) : (
              /* High-tech matrix dot layout with rotating face lines */
              <div className="absolute inset-0 flex items-center justify-center bg-[#070913] grid-dots opacity-90 flex-col">
                <svg className="w-52 h-52 text-indigo-500/20 animate-pulse-ring" fill="none" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="0.5" strokeDasharray="5 5" />
                  <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="0.3" />
                  
                  <path 
                    d="M 50,15 C 33,15 22,27 22,48 C 22,65 33,82 50,82 C 67,82 78,65 78,48 C 78,27 67,15 50,15 Z" 
                    stroke="currentColor" 
                    strokeWidth="1"
                    strokeDasharray="4 2"
                  />
                  <path d="M 33,40 L 50,45 L 67,40 M 35,55 L 50,60 L 65,55 M 50,15 L 50,82" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
                  <circle cx="50" cy="45" r="2.5" fill="#10B981" />
                  <circle cx="40" cy="42" r="1.5" fill="#10B981" />
                  <circle cx="60" cy="42" r="1.5" fill="#10B981" />
                </svg>
                <div className="text-center mt-6 z-10">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest block font-mono">{language === 'en' ? 'Biometric Video Feed' : 'Aliran Video Biometrik'}</span>
                  <span className="text-[9px] text-slate-600 mt-1 block">Webcam initialization fallback active</span>
                </div>
              </div>
            )}

            {/* Bounding Box HUD corners */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 pointer-events-none z-10">
              <div className="absolute top-0 left-0 w-10 h-10 corner-tl"></div>
              <div className="absolute top-0 right-0 w-10 h-10 corner-tr"></div>
              <div className="absolute bottom-0 left-0 w-10 h-10 corner-bl"></div>
              <div className="absolute bottom-0 right-0 w-10 h-10 corner-br"></div>
              
              {/* Laser scanning sweep */}
              {status === 'scanning' && (
                <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#10B981] to-transparent shadow-lg shadow-[#10B981]/50 animate-laser pointer-events-none"></div>
              )}
            </div>

            {/* Apple Vision Pro-style Floating Dark Glass Overlay */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none z-20">
              <div className="bg-slate-950/75 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-white flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    status === 'scanning' ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${
                    status === 'scanning' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}></span>
                </span>
                <span className="text-[10px] font-bold tracking-widest font-mono uppercase">
                  {status === 'scanning' ? `${t('scanningFeed')} ${Math.round(scanProgress)}%` : t('targetVerified')}
                </span>
              </div>

              <div className="bg-slate-950/75 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10 text-white font-mono text-[9px] font-bold">
                FPS: 60.0 // DEPTH: ACTIVE
              </div>
            </div>

            {/* Bouncy success overlay */}
            {status === 'recognized' && (
              <div className="absolute inset-0 bg-[#065F46]/10 backdrop-blur-[1px] flex items-center justify-center animate-fade-in z-20 pointer-events-none">
                <div className="w-20 h-20 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-2xl border-4 border-white/90 animate-check-bounce">
                  <Check className="w-10 h-10 stroke-[3]" />
                </div>
              </div>
            )}

            {/* Attendance successfully logged window */}
            {status === 'saved' && (
              <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md flex items-center justify-center flex-col gap-4 animate-fade-in text-center p-6 z-30">
                <div className="w-16 h-16 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg border-4 border-white animate-check-bounce">
                  <UserCheck className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white tracking-tight">{t('attendanceLogged')}</h4>
                  <p className="text-xs text-slate-400 mt-1.5 leading-normal max-w-sm">
                    {t('coordinatesSaved')}
                  </p>
                </div>
                <button
                  onClick={startScanning}
                  className="mt-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-5 py-2.5 border border-white/10 rounded-xl transition-all"
                >
                  {t('scanNext')}
                </button>
              </div>
            )}

          </div>
        </div>

        {/* Right Column: Spatial HUD Panel */}
        <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
          
          <div className="bg-slate-950/90 backdrop-blur-md border border-white/10 rounded-premium p-6 text-white flex-1 flex flex-col justify-between shadow-2xl">
            
            {status === 'scanning' ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-14 h-14 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl flex items-center justify-center animate-pulse">
                  <Camera className="w-7 h-7 text-indigo-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-widest font-mono text-indigo-300">{t('waitingFace')}</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed max-w-xs mt-2">
                    {t('positionFace')}
                  </p>
                </div>
                <div className="w-full bg-white/5 border border-white/5 p-4 rounded-2xl space-y-3 font-mono text-[9px] text-slate-400 text-left">
                  <div className="flex justify-between">
                    <span>{t('sensorReady')}</span>
                    <span className="text-emerald-400 font-bold">{t('ready')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('shieldLocked')}</span>
                    <span className="text-emerald-400 font-bold">{t('locked')}</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 animate-pulse" style={{ width: '70%' }}></div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6 flex-1 flex flex-col justify-between">
                
                {/* Employee Card Details */}
                {recognizedEmployee && (
                  <div className="space-y-4">
                    <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest font-mono block">
                      {language === 'en' ? 'Correlation profile locked' : 'Profil terverifikasi dikunci'}
                    </span>
                    
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
                      <img 
                        src={recognizedEmployee.photo} 
                        alt={recognizedEmployee.name} 
                        className="w-16 h-16 rounded-xl object-cover border border-white/10 shadow-md"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-white leading-tight">{recognizedEmployee.name}</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">{recognizedEmployee.role}</p>
                        
                        <div className="flex items-center gap-2 mt-2">
                          <span className="px-2 py-0.5 bg-white/10 text-[9px] font-bold font-mono rounded">
                            {recognizedEmployee.id}
                          </span>
                          <span className="px-2 py-0.5 bg-indigo-500/20 text-[9px] font-bold text-indigo-300 rounded">
                            {recognizedEmployee.department}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* AI inference scores */}
                <div className="space-y-3.5">
                  <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest font-mono block">
                    {language === 'en' ? 'AI Sensor Telemetry' : 'Telemetri Sensor AI'}
                  </span>
                  
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white/5 border border-white/10 p-3 rounded-xl text-center">
                      <span className="text-[8px] font-bold text-slate-400 block uppercase">Confidence</span>
                      <p className="text-sm font-extrabold text-white mt-1">{aiInfo.confidence}%</p>
                      <span className="text-[8px] font-bold text-emerald-400 block mt-0.5">HIGH</span>
                    </div>

                    <div className="bg-white/5 border border-white/10 p-3 rounded-xl text-center">
                      <span className="text-[8px] font-bold text-slate-400 block uppercase">Liveness</span>
                      <p className="text-sm font-extrabold text-white mt-1">{aiInfo.liveness}%</p>
                      <span className="text-[8px] font-bold text-emerald-400 block mt-0.5">LIVE</span>
                    </div>

                    <div className="bg-white/5 border border-white/10 p-3 rounded-xl text-center">
                      <span className="text-[8px] font-bold text-slate-400 block uppercase">Match Score</span>
                      <p className="text-sm font-extrabold text-white mt-1">{aiInfo.matchScore}</p>
                      <span className="text-[8px] font-bold text-emerald-400 block mt-0.5">MATCH</span>
                    </div>
                  </div>
                </div>

                {/* Main controls */}
                <div className="space-y-3 pt-4 border-t border-white/5">
                  {status === 'recognized' && (
                    <button
                      onClick={handleSaveAttendance}
                      className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>{t('saveAttendance')}</span>
                    </button>
                  )}
                  
                  <div className="flex gap-3">
                    <button
                      onClick={startScanning}
                      className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{t('retry')}</span>
                    </button>
                    
                    <button
                      onClick={() => setCurrentView('dashboard')}
                      className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{t('cancel')}</span>
                    </button>
                  </div>
                </div>

              </div>
            )}

          </div>
        </div>

      </div>

      {/* Geofencing Geodata HUD console */}
      <div className="bg-slate-950 border border-white/10 rounded-premium px-6 py-4 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-white">
        
        {/* Office details */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-indigo-400 flex items-center justify-center">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold">{t('officeLobby')}</p>
            <p className="text-[10px] text-slate-500 font-medium font-mono mt-0.5">
              LAT: {gpsLocation.lat.toFixed(6)} // LON: {gpsLocation.lon.toFixed(6)}
            </p>
          </div>
        </div>

        {/* Satellite GPS details */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-emerald-400 flex items-center justify-center">
            <Compass className="w-4 h-4 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
              <p className="text-xs font-bold">{t('gpsActive')}</p>
            </div>
            <p className="text-[10px] text-slate-500 font-medium font-mono mt-0.5">{t('gpsPrecision')} ~{gpsLocation.accuracy.toFixed(1)}m</p>
          </div>
        </div>

        {/* Real-time system clocks */}
        <div className="text-left md:text-right border-t md:border-t-0 pt-3 md:pt-0 border-white/5">
          <p className="text-xs font-bold font-mono tracking-tight text-slate-300">
            {currentTime.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}
          </p>
          <p className="text-xs font-semibold font-mono text-indigo-400 mt-0.5">
            {currentTime.toLocaleTimeString()}
          </p>
        </div>
      </div>
    </div>
  );
}
