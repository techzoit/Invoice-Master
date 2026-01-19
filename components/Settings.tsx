
import React, { useState } from 'react';
import { CompanySettings } from '../types';
import { GoogleGenAI } from "@google/genai";

interface SettingsProps {
  initialSettings: CompanySettings;
  onSave: (settings: CompanySettings) => void;
}

const Settings: React.FC<SettingsProps> = ({ initialSettings, onSave }) => {
  const [settings, setSettings] = useState<CompanySettings>(initialSettings);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(settings);
  };

  const handleGenerateLogo = async () => {
    if (!aiPrompt) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { text: `Create a professional minimalist business logo for a company named "${settings.name}". Style: ${aiPrompt}. White background, clean vector style.` }
          ]
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          }
        }
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64 = part.inlineData.data;
          setSettings(prev => ({ ...prev, logo: `data:image/png;base64,${base64}` }));
          break;
        }
      }
    } catch (err) {
      console.error("Failed to generate logo", err);
      alert("Error generating logo. Please check your prompt or API key.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-20">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Company Settings</h2>
        <p className="text-slate-500">Update your business details that appear on all invoices.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-8">
        <div className="space-y-4">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Company Brand</label>
          <div className="flex flex-col md:flex-row gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="w-32 h-32 bg-white rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center text-slate-300 relative group">
              {settings.logo ? (
                <img src={settings.logo} alt="Logo" className="w-full h-full object-contain" />
              ) : (
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              )}
              {isGenerating && (
                <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
            </div>
            <div className="flex-1 space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Logo URL</label>
                <input 
                  type="text" 
                  value={settings.logo}
                  onChange={e => setSettings({ ...settings, logo: e.target.value })}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-xs"
                  placeholder="https://example.com/logo.png"
                />
              </div>
              <div className="relative">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Generate Logo with AI</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={aiPrompt}
                    onChange={e => setAiPrompt(e.target.value)}
                    placeholder="e.g. Minimalist, tech, blue gradient"
                    className="flex-1 p-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-xs"
                  />
                  <button 
                    type="button"
                    disabled={isGenerating || !aiPrompt}
                    onClick={handleGenerateLogo}
                    className="px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    {isGenerating ? 'Generating...' : '✨ Generate'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-widest">Company Name</label>
            <input 
              type="text" 
              required
              value={settings.name}
              onChange={e => setSettings({ ...settings, name: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-widest">Address</label>
            <textarea 
              required
              rows={3}
              value={settings.address}
              onChange={e => setSettings({ ...settings, address: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none text-sm"
            ></textarea>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-widest">Default Currency</label>
            <select 
              value={settings.defaultCurrency}
              onChange={e => setSettings({ ...settings, defaultCurrency: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="BDT">BDT (৳)</option>
              <option value="JPY">JPY (¥)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-widest">Tax / VAT ID</label>
            <input 
              type="text" 
              value={settings.taxId}
              onChange={e => setSettings({ ...settings, taxId: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-widest">Phone</label>
            <input 
              type="text" 
              value={settings.phone}
              onChange={e => setSettings({ ...settings, phone: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-widest">Email</label>
            <input 
              type="email" 
              required
              value={settings.email}
              onChange={e => setSettings({ ...settings, email: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        <button 
          type="submit"
          className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:bg-slate-800 transition transform active:scale-[0.98] mt-4"
        >
          Save Company Profile
        </button>
      </form>
    </div>
  );
};

export default Settings;
