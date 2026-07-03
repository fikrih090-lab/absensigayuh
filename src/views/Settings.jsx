import React, { useState, useEffect } from 'react';
import { Clock, Sliders, Compass, Check } from 'lucide-react';
import { getSettings, saveSettings, addActivity } from '../data/mockData';

export default function Settings({ t, language }) {
  const [settings, setSettings] = useState({
    recognitionThreshold: 0.85,
    livenessThreshold: 0.90,
    workingHourStart: "08:30",
    workingHourEnd: "17:30",
    gracePeriod: 15,
    officeLatitude: -6.2088,
    officeLongitude: 106.8456,
    radiusDistance: 100,
    selectedCamera: "Built-in FaceTime HD Camera"
  });

  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const handleSliderChange = (key, val) => {
    setSettings(prev => ({
      ...prev,
      [key]: parseFloat(val)
    }));
  };

  const handleInputChange = (key, val) => {
    setSettings(prev => ({
      ...prev,
      [key]: val
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    saveSettings(settings);
    addActivity("AI Camera and working hours thresholds updated", "success");
    window.dispatchEvent(new Event('aura_log_update'));
    
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto pb-12 select-none relative">
      
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-6 right-6 bg-slate-900 border border-slate-800 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 z-50 animate-check-bounce">
          <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
            <Check className="w-3 h-3 stroke-[3]" />
          </div>
          <span>{language === 'en' ? 'Configurations saved successfully!' : 'Pengaturan berhasil disimpan!'}</span>
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">{t('settingsTitle')}</h2>
        <p className="text-xs text-slate-400 font-medium mt-1">{t('settingsSub')}</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* AI Model Settings */}
        <div className="bg-white border border-[#E5E7EB] rounded-premium shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Sliders className="w-4.5 h-4.5 text-indigo-500" />
            <span>{t('aiAlgorithms')}</span>
          </h3>
          <p className="text-[10px] text-slate-400 font-medium -mt-1 leading-normal">
            {t('aiAlgSub')}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Recognition Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-600">{t('matchThreshold')}</span>
                <span className="text-indigo-600 font-mono">{(settings.recognitionThreshold * 100).toFixed(0)}% Match</span>
              </div>
              <input
                type="range"
                min="0.50"
                max="0.99"
                step="0.01"
                value={settings.recognitionThreshold}
                onChange={(e) => handleSliderChange('recognitionThreshold', e.target.value)}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <span className="text-[9px] text-slate-400 block leading-normal">
                {t('matchRecommended')}
              </span>
            </div>

            {/* Liveness Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-600">{t('spoofThreshold')}</span>
                <span className="text-indigo-600 font-mono">{(settings.livenessThreshold * 100).toFixed(0)}% Certainty</span>
              </div>
              <input
                type="range"
                min="0.50"
                max="0.99"
                step="0.01"
                value={settings.livenessThreshold}
                onChange={(e) => handleSliderChange('livenessThreshold', e.target.value)}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <span className="text-[9px] text-slate-400 block leading-normal">
                {t('spoofRecommended')}
              </span>
            </div>

            {/* Camera Selection */}
            <div className="col-span-1 md:col-span-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('primaryTerminalCam')}</label>
              <select
                value={settings.selectedCamera}
                onChange={(e) => handleInputChange('selectedCamera', e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
              >
                <option value="Built-in FaceTime HD Camera">Built-in FaceTime HD Camera (Integrated)</option>
                <option value="Logitech Brio 4K Pro Sensor">Logitech Brio 4K Pro Sensor (USB-0)</option>
                <option value="AI Thermal Recognition System">AI Thermal Recognition System (Ethernet-2)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Working Hours Settings */}
        <div className="bg-white border border-[#E5E7EB] rounded-premium shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Clock className="w-4.5 h-4.5 text-indigo-500" />
            <span>{language === 'en' ? 'Shift Schedule & Thresholds' : 'Jadwal Kerja & Batas Waktu'}</span>
          </h3>
          
          <div className="grid grid-cols-3 gap-4 pt-2">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('shiftStart')}</label>
              <input
                type="time"
                value={settings.workingHourStart}
                onChange={(e) => handleInputChange('workingHourStart', e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('shiftEnd')}</label>
              <input
                type="time"
                value={settings.workingHourEnd}
                onChange={(e) => handleInputChange('workingHourEnd', e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('graceMinutes')}</label>
              <input
                type="number"
                value={settings.gracePeriod}
                onChange={(e) => handleInputChange('gracePeriod', parseInt(e.target.value) || 0)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Geofencing Settings */}
        <div className="bg-white border border-[#E5E7EB] rounded-premium shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Compass className="w-4.5 h-4.5 text-indigo-500" />
            <span>{language === 'en' ? 'GPS Geofencing coordinates' : 'Koordinat GPS Geofencing'}</span>
          </h3>

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('lat')}</label>
              <input
                type="number"
                step="0.000001"
                value={settings.officeLatitude}
                onChange={(e) => handleInputChange('officeLatitude', parseFloat(e.target.value) || 0)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('lon')}</label>
              <input
                type="number"
                step="0.000001"
                value={settings.officeLongitude}
                onChange={(e) => handleInputChange('officeLongitude', parseFloat(e.target.value) || 0)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('lockRadius')}</label>
              <input
                type="number"
                value={settings.radiusDistance}
                onChange={(e) => handleInputChange('radiusDistance', parseInt(e.target.value) || 0)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end gap-3">
          <button
            type="submit"
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-indigo-150"
          >
            {t('saveConfig')}
          </button>
        </div>

      </form>
    </div>
  );
}
