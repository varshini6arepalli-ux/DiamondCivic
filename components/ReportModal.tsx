import React, { useState, useRef } from 'react';
import { Coordinates, IssueCategory, Severity } from '../types';
import { DiamondButton } from './DiamondButton';
import { analyzeIssueWithGemini } from '../services/geminiService';
import { X, Camera, MapPin, Sparkles, Loader2, Mic, Trash2, StopCircle, Image as ImageIcon, Wand2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ReportModalProps {
  location: Coordinates;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({ location, onClose, onSubmit }) => {
  const { t } = useLanguage();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IssueCategory>(IssueCategory.OTHER);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [severity, setSeverity] = useState<Severity>(Severity.LOW);
  const [aiSuggested, setAiSuggested] = useState(false);
  
  // Media State
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleAIAnalyze = async () => {
    if (!description || description.length < 5) return;
    setIsAnalyzing(true);
    setAiSuggested(false);
    
    try {
      const result = await analyzeIssueWithGemini(description);
      setCategory(result.category);
      setSeverity(result.severity);
      
      // Auto-set title if empty
      if (!title) {
        setTitle(result.summary);
      }
      
      setAiSuggested(true);
      setTimeout(() => setAiSuggested(false), 4000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDescriptionBlur = () => {
    // Automatically analyze if description is substantial and user hasn't manually selected a specific category yet (or it's still default)
    if (description.length > 10 && !isAnalyzing && category === IssueCategory.OTHER) {
      handleAIAnalyze();
    }
  };

  // Image Handling
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewImage(url);
    }
  };

  const removeImage = () => {
    setPreviewImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Audio Handling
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

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        stream.getTracks().forEach(track => track.stop()); // Stop mic
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const removeAudio = () => {
    setAudioUrl(null);
    setIsRecording(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title,
      description,
      category,
      severity,
      location,
      timestamp: Date.now(),
      status: 'Pending',
      imageUrl: previewImage || undefined,
      audioUrl: audioUrl || undefined
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg bg-white rounded-xl shadow-2xl text-gray-900 overflow-hidden max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50 sticky top-0 z-10">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" /> {t('newReport')}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors bg-white p-1 rounded-full hover:bg-gray-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="relative">
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('issueTitle')}</label>
            <input 
              type="text" 
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
              placeholder={t('titlePlaceholder')}
            />
          </div>

          <div className="relative group">
             <div className="flex justify-between items-end mb-1">
                <label className="block text-xs font-semibold uppercase text-gray-500">{t('description')}</label>
                {aiSuggested && (
                  <span className="text-xs font-medium text-emerald-600 flex items-center gap-1 animate-pulse">
                    <Sparkles className="w-3 h-3" /> AI Auto-filled
                  </span>
                )}
             </div>
            <textarea 
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={handleDescriptionBlur}
              className="w-full bg-white border border-gray-300 rounded-lg p-3 h-24 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none resize-none transition-all"
              placeholder={t('descPlaceholder')}
            />
            <button
              type="button"
              onClick={handleAIAnalyze}
              disabled={!description || isAnalyzing}
              className="absolute bottom-3 right-3 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-full border border-blue-200 flex items-center gap-1.5 transition-colors font-medium shadow-sm"
              title="Click to analyze with AI"
            >
              {isAnalyzing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
              {isAnalyzing ? "Analyzing..." : t('aiAnalyze')}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className={`transition-all duration-300 ${aiSuggested ? 'ring-2 ring-emerald-400 rounded-lg' : ''}`}>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('category')}</label>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
                className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
              >
                {Object.values(IssueCategory).map(c => (
                  <option key={c} value={c}>{t(c)}</option>
                ))}
              </select>
            </div>
            <div className={`transition-all duration-300 ${aiSuggested ? 'ring-2 ring-emerald-400 rounded-lg' : ''}`}>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('severity')}</label>
              <div className={`p-2.5 border rounded-lg text-sm flex items-center justify-between ${
                severity === Severity.HIGH ? 'bg-red-50 border-red-200 text-red-800' :
                severity === Severity.MEDIUM ? 'bg-amber-50 border-amber-200 text-amber-800' :
                'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}>
                <span>{t(severity)}</span>
                {aiSuggested && <Sparkles className="w-3 h-3" />}
              </div>
            </div>
          </div>

          {/* Media Section */}
          <div className="grid grid-cols-2 gap-4">
            {/* Photo Upload */}
            <div>
               <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('addPhoto')}</label>
               <input 
                 type="file" 
                 ref={fileInputRef} 
                 className="hidden" 
                 accept="image/*"
                 onChange={handleImageUpload} 
               />
               
               {previewImage ? (
                 <div className="relative rounded-lg overflow-hidden border border-gray-200 h-28 group bg-gray-100">
                   <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                   <button 
                     type="button" 
                     onClick={removeImage}
                     className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-80 hover:opacity-100 transition-opacity"
                     title={t('removePhoto')}
                   >
                     <X className="w-3 h-3" />
                   </button>
                 </div>
               ) : (
                 <div 
                   onClick={() => fileInputRef.current?.click()}
                   className="border-2 border-dashed border-gray-300 rounded-lg h-28 flex flex-col items-center justify-center text-gray-500 hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50 transition-all cursor-pointer bg-gray-50"
                 >
                    <ImageIcon className="w-6 h-6 mb-1 opacity-50" />
                    <span className="text-[10px] font-medium text-center px-2">{t('clickToUpload')}</span>
                 </div>
               )}
            </div>

            {/* Audio Recorder */}
            <div>
               <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('addVoiceNote')}</label>
               <div className="border border-gray-200 rounded-lg h-28 bg-gray-50 flex flex-col items-center justify-center p-2 relative overflow-hidden">
                 
                 {audioUrl ? (
                   <div className="w-full flex flex-col items-center">
                     <audio controls src={audioUrl} className="w-full h-8 mb-2" />
                     <button 
                       type="button" 
                       onClick={removeAudio}
                       className="text-xs text-red-600 hover:text-red-700 flex items-center gap-1"
                     >
                       <Trash2 className="w-3 h-3" /> {t('removeAudio')}
                     </button>
                   </div>
                 ) : isRecording ? (
                   <div className="flex flex-col items-center animate-pulse">
                     <span className="text-red-600 font-bold text-xs mb-2">{t('recording')}</span>
                     <button 
                       type="button" 
                       onClick={stopRecording}
                       className="bg-red-100 text-red-600 p-3 rounded-full hover:bg-red-200 transition-colors shadow-sm"
                     >
                       <StopCircle className="w-6 h-6" />
                     </button>
                   </div>
                 ) : (
                   <div className="flex flex-col items-center">
                     <button 
                       type="button" 
                       onClick={startRecording}
                       className="bg-blue-100 text-blue-600 p-3 rounded-full hover:bg-blue-200 transition-colors mb-2 shadow-sm"
                     >
                       <Mic className="w-6 h-6" />
                     </button>
                     <span className="text-[10px] text-gray-500">{t('tapToRecord')}</span>
                   </div>
                 )}
               </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <DiamondButton type="button" variant="secondary" onClick={onClose}>{t('cancel')}</DiamondButton>
            <DiamondButton type="submit">{t('submitReport')}</DiamondButton>
          </div>
        </form>
      </div>
    </div>
  );
};